import express from 'express';
import cors from 'cors';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  db,
  evaluateBadges,
  getRankForXp,
  hashPassword,
  isFacultyRole,
  seedIfEmpty,
  verifyPassword,
} from './db.js';
import { BADGES } from './seedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

seedIfEmpty();

const app = express();
app.use(cors());
app.use(express.json());

function formatUserSummary(row) {
  const rank = getRankForXp(row.xp);
  const lessonsDone = db.prepare('SELECT COUNT(*) AS count FROM lesson_progress WHERE user_id = ?').get(row.id).count;
  const badgeCount = db.prepare('SELECT COUNT(*) AS count FROM user_badges WHERE user_id = ?').get(row.id).count;
  const attempts = db.prepare('SELECT score, total FROM quiz_attempts WHERE user_id = ?').all(row.id);
  const totalQ = attempts.reduce((acc, a) => acc + a.total, 0);
  const totalCorrect = attempts.reduce((acc, a) => acc + a.score, 0);
  const accuracy = totalQ > 0 ? Math.round((totalCorrect / totalQ) * 100) : 0;

  return {
    id: row.id,
    rollNo: row.roll_no,
    name: row.name,
    role: isFacultyRole(row.role) ? 'faculty' : 'student',
    avatarColor: row.avatar_color,
    isActive: row.is_active !== 0,
    xp: row.xp,
    streakDays: row.streak_days,
    rank,
    lessonsDone,
    badgeCount,
    quizCount: attempts.length,
    accuracy,
  };
}

function buildUserProfile(user) {
  const completedLessons = db
    .prepare('SELECT lesson_id FROM lesson_progress WHERE user_id = ?')
    .all(user.id)
    .map((r) => r.lesson_id);

  const completedLabs = db
    .prepare('SELECT lab_key FROM lab_progress WHERE user_id = ?')
    .all(user.id)
    .map((r) => r.lab_key);

  const earnedBadges = db
    .prepare('SELECT badge_id, awarded_at FROM user_badges WHERE user_id = ?')
    .all(user.id);

  const quizAttempts = db
    .prepare('SELECT * FROM quiz_attempts WHERE user_id = ? ORDER BY created_at DESC LIMIT 20')
    .all(user.id);

  return {
    ...formatUserSummary(user),
    completedLessons,
    completedLabs,
    earnedBadges,
    allBadges: BADGES,
    quizAttempts,
  };
}

function getSessionToken(req) {
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return '';
}

function requireAuth(req, res, next) {
  const token = getSessionToken(req);
  if (!token) {
    return res.status(401).json({ error: 'Authentication required. Please sign in.' });
  }
  const session = db
    .prepare("SELECT * FROM sessions WHERE token = ? AND datetime(expires_at) > datetime('now')")
    .get(token);
  if (!session) {
    return res.status(401).json({ error: 'Session expired. Please sign in again.' });
  }
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(session.user_id);
  if (!user || user.is_active === 0) {
    return res.status(403).json({ error: 'Account is inactive or unavailable.' });
  }
  req.user = user;
  req.sessionToken = token;
  next();
}

function requireFaculty(req, res, next) {
  requireAuth(req, res, () => {
    if (!isFacultyRole(req.user.role)) {
      return res.status(403).json({ error: 'Faculty/Admin privileges required.' });
    }
    next();
  });
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'COPA Quest LMS API' });
});

// ---------------- Dual Authentication Routes ----------------

app.post('/api/auth/login', (req, res) => {
  const { portal, identifier, password } = req.body || {};
  const cleanId = String(identifier || '').trim().toUpperCase();
  const rawPass = String(password || '');

  if (!cleanId || !rawPass) {
    return res.status(400).json({ error: 'ID / Roll Number and password are required.' });
  }
  if (portal !== 'student' && portal !== 'faculty') {
    return res.status(400).json({ error: 'Portal must be either student or faculty.' });
  }

  const user = db.prepare('SELECT * FROM users WHERE UPPER(roll_no) = ?').get(cleanId);
  if (!user || !verifyPassword(rawPass, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid credentials. Check your ID and password.' });
  }

  const userIsFaculty = isFacultyRole(user.role);
  if (portal === 'student' && userIsFaculty) {
    return res.status(403).json({ error: 'Faculty accounts must sign in through the Faculty Portal.' });
  }
  if (portal === 'faculty' && !userIsFaculty) {
    return res.status(403).json({ error: 'Student accounts cannot access the Faculty Admin Panel.' });
  }
  if (user.is_active === 0) {
    return res.status(403).json({ error: 'Your account has been disabled by Faculty. Contact your instructor.' });
  }

  const token = crypto.randomBytes(32).toString('hex');
  db.prepare(
    "INSERT INTO sessions (token, user_id, role, expires_at) VALUES (?, ?, ?, datetime('now', '+7 days'))"
  ).run(token, user.id, userIsFaculty ? 'faculty' : 'student');

  res.json({ token, user: buildUserProfile(user) });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json(buildUserProfile(req.user));
});

app.post('/api/auth/logout', (req, res) => {
  const token = getSessionToken(req);
  if (token) {
    db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
  }
  res.json({ ok: true });
});

app.post('/api/auth/change-password', requireAuth, (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!verifyPassword(String(currentPassword || ''), req.user.password_hash)) {
    return res.status(400).json({ error: 'Current password is incorrect.' });
  }
  if (String(newPassword || '').length < 6) {
    return res.status(400).json({ error: 'New password must be at least 6 characters.' });
  }
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hashPassword(newPassword), req.user.id);
  res.json({ ok: true });
});

// ---------------- Student & Learning Routes ----------------

app.get('/api/modules', requireAuth, (_req, res) => {
  const modules = db.prepare('SELECT * FROM modules ORDER BY order_index ASC').all();
  const lessons = db.prepare('SELECT * FROM lessons ORDER BY order_index ASC').all();
  const questionCounts = db
    .prepare('SELECT module_id, COUNT(*) AS count FROM questions GROUP BY module_id')
    .all();

  const countMap = Object.fromEntries(questionCounts.map((r) => [r.module_id, r.count]));

  const payload = modules.map((m) => ({
    id: m.id,
    orderIndex: m.order_index,
    code: m.code,
    title: m.title,
    subtitle: m.subtitle,
    nsqfHours: m.nsqf_hours,
    color: m.color,
    icon: m.icon,
    questionCount: countMap[m.id] || 0,
    lessons: lessons
      .filter((l) => l.module_id === m.id)
      .map((l) => ({
        id: l.id,
        moduleId: l.module_id,
        orderIndex: l.order_index,
        title: l.title,
        durationMinutes: l.duration_minutes,
        xpReward: l.xp_reward,
        summary: l.summary,
        visuals: l.visuals_json ? JSON.parse(l.visuals_json) : [],
        sections: JSON.parse(l.sections_json),
        codeSample: l.code_sample_json ? JSON.parse(l.code_sample_json) : null,
        labChecklist: JSON.parse(l.lab_checklist_json),
        createdBy: l.created_by || 'system',
      })),
  }));

  res.json(payload);
});

app.post('/api/progress/lesson', requireAuth, (req, res) => {
  const userId = req.user.id;
  const { lessonId } = req.body || {};
  const lesson = db.prepare('SELECT * FROM lessons WHERE id = ?').get(lessonId);
  if (!lesson) {
    return res.status(404).json({ error: 'Lesson not found.' });
  }

  const already = db
    .prepare('SELECT 1 FROM lesson_progress WHERE user_id = ? AND lesson_id = ?')
    .get(userId, lessonId);

  let xpAwarded = 0;
  if (!already) {
    db.prepare('INSERT INTO lesson_progress (user_id, lesson_id) VALUES (?, ?)').run(userId, lessonId);
    xpAwarded = lesson.xp_reward;
    db.prepare("UPDATE users SET xp = xp + ?, last_active_date = date('now') WHERE id = ?").run(xpAwarded, userId);
  }

  const newBadges = evaluateBadges(userId);
  const updatedUser = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);

  res.json({
    alreadyCompleted: Boolean(already),
    xpAwarded,
    newBadges,
    user: buildUserProfile(updatedUser),
  });
});

app.post('/api/progress/lab', requireAuth, (req, res) => {
  const userId = req.user.id;
  const { labKey } = req.body || {};
  if (!labKey) {
    return res.status(400).json({ error: 'labKey is required.' });
  }

  const exists = db
    .prepare('SELECT 1 FROM lab_progress WHERE user_id = ? AND lab_key = ?')
    .get(userId, labKey);

  let xpAwarded = 0;
  let completed = true;
  if (exists) {
    db.prepare('DELETE FROM lab_progress WHERE user_id = ? AND lab_key = ?').run(userId, labKey);
    completed = false;
  } else {
    db.prepare('INSERT INTO lab_progress (user_id, lab_key) VALUES (?, ?)').run(userId, labKey);
    xpAwarded = 10;
    db.prepare('UPDATE users SET xp = xp + ? WHERE id = ?').run(xpAwarded, userId);
  }

  const newBadges = evaluateBadges(userId);
  const updatedUser = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);

  res.json({
    completed,
    xpAwarded,
    newBadges,
    user: buildUserProfile(updatedUser),
  });
});

app.get('/api/quizzes/:moduleId', requireAuth, (req, res) => {
  const { moduleId } = req.params;
  const rows =
    moduleId === 'mock-ncvt'
      ? db.prepare('SELECT * FROM questions ORDER BY RANDOM() LIMIT 14').all()
      : db.prepare('SELECT * FROM questions WHERE module_id = ?').all(moduleId);

  const questions = rows.map((q) => ({
    id: q.id,
    moduleId: q.module_id,
    difficulty: q.difficulty,
    prompt: q.prompt,
    options: JSON.parse(q.options_json),
    createdBy: q.created_by,
  }));

  res.json({ moduleId, questions });
});

app.post('/api/quizzes/check-answer', requireAuth, (req, res) => {
  const { questionId, selectedIndex } = req.body || {};
  const q = db.prepare('SELECT * FROM questions WHERE id = ?').get(questionId);
  if (!q) return res.status(404).json({ error: 'Question not found.' });

  const isCorrect = Number(selectedIndex) === q.correct_index;
  res.json({
    questionId: q.id,
    isCorrect,
    correctIndex: q.correct_index,
    explanation: q.explanation,
  });
});

app.post('/api/quizzes/hint', requireAuth, (req, res) => {
  const { questionId } = req.body || {};
  const q = db.prepare('SELECT * FROM questions WHERE id = ?').get(questionId);
  if (!q) return res.status(404).json({ error: 'Question not found.' });

  const options = JSON.parse(q.options_json);
  const wrongIndices = options.map((_, idx) => idx).filter((idx) => idx !== q.correct_index);

  for (let i = wrongIndices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [wrongIndices[i], wrongIndices[j]] = [wrongIndices[j], wrongIndices[i]];
  }
  res.json({ eliminatedIndices: wrongIndices.slice(0, 2) });
});

app.post('/api/quizzes/submit', requireAuth, (req, res) => {
  const userId = req.user.id;
  const { moduleId, answers, durationSeconds } = req.body || {};
  if (!Array.isArray(answers) || answers.length === 0) {
    return res.status(400).json({ error: 'Answers array is required.' });
  }

  let score = 0;
  let combo = 0;
  let maxCombo = 0;
  let xpEarned = 0;

  const findQ = db.prepare('SELECT correct_index, difficulty FROM questions WHERE id = ?');

  for (const ans of answers) {
    const q = findQ.get(ans.questionId);
    if (!q) continue;
    const isCorrect = Number(ans.selectedIndex) === q.correct_index;
    if (isCorrect) {
      score += 1;
      combo += 1;
      if (combo > maxCombo) maxCombo = combo;
      const base = q.difficulty === 'hard' ? 25 : q.difficulty === 'medium' ? 20 : 15;
      const multiplier = combo >= 4 ? 2 : combo >= 2 ? 1.5 : 1;
      xpEarned += Math.round(base * multiplier);
    } else {
      combo = 0;
    }
  }

  xpEarned += score === answers.length && answers.length >= 4 ? 30 : 10;

  db.prepare(`
    INSERT INTO quiz_attempts (user_id, module_id, score, total, xp_earned, max_combo, duration_seconds)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(userId, moduleId || 'mock-ncvt', score, answers.length, xpEarned, maxCombo, Number(durationSeconds) || 0);

  db.prepare("UPDATE users SET xp = xp + ?, last_active_date = date('now') WHERE id = ?").run(xpEarned, userId);

  const newBadges = evaluateBadges(userId);
  const updatedUser = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);

  res.json({
    score,
    total: answers.length,
    maxCombo,
    xpEarned,
    newBadges,
    user: buildUserProfile(updatedUser),
  });
});

app.get('/api/leaderboard', requireAuth, (_req, res) => {
  const students = db
    .prepare("SELECT * FROM users WHERE role = 'student' AND is_active = 1 ORDER BY xp DESC, streak_days DESC, name ASC")
    .all();
  res.json(
    students.map((s, idx) => ({
      position: idx + 1,
      ...formatUserSummary(s),
    }))
  );
});

// ---------------- Faculty / Admin Panel Routes ----------------

app.get('/api/admin/overview', requireFaculty, (_req, res) => {
  const students = db.prepare("SELECT * FROM users WHERE role = 'student' ORDER BY xp DESC, name ASC").all();
  const totalLessons = db.prepare('SELECT COUNT(*) AS count FROM lessons').get().count;
  const totalQuestions = db.prepare('SELECT COUNT(*) AS count FROM questions').get().count;
  const totalAttempts = db.prepare('SELECT COUNT(*) AS count FROM quiz_attempts').get().count;
  const avgBatchAccuracy = db
    .prepare('SELECT ROUND(AVG(CAST(score AS FLOAT) / total) * 100) AS avg_acc FROM quiz_attempts')
    .get().avg_acc;

  const moduleStats = db
    .prepare(`
      SELECT m.id, m.code, m.title,
        COUNT(DISTINCT l.id) AS lesson_count,
        (SELECT COUNT(*) FROM questions q WHERE q.module_id = m.id) AS question_count,
        (SELECT COUNT(*) FROM quiz_attempts qa WHERE qa.module_id = m.id) AS attempt_count,
        (SELECT ROUND(AVG(CAST(qa.score AS FLOAT) / qa.total) * 100) FROM quiz_attempts qa WHERE qa.module_id = m.id) AS avg_score
      FROM modules m
      LEFT JOIN lessons l ON l.module_id = m.id
      GROUP BY m.id
      ORDER BY m.order_index ASC
    `)
    .all();

  res.json({
    summary: {
      studentCount: students.length,
      activeStudents: students.filter((s) => s.is_active !== 0).length,
      totalLessons,
      totalQuestions,
      totalAttempts,
      avgBatchAccuracy: avgBatchAccuracy ?? 0,
    },
    students: students.map(formatUserSummary),
    moduleStats,
  });
});

app.post('/api/admin/students', requireFaculty, (req, res) => {
  const { rollNo, name, password, avatarColor } = req.body || {};
  const cleanRoll = String(rollNo || '').trim().toUpperCase();
  const cleanName = String(name || '').trim();
  const cleanPass = String(password || 'student123');

  if (!cleanRoll || !cleanName) {
    return res.status(400).json({ error: 'Roll number and student name are required.' });
  }
  if (cleanPass.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }
  const existing = db.prepare('SELECT id FROM users WHERE UPPER(roll_no) = ?').get(cleanRoll);
  if (existing) {
    return res.status(409).json({ error: `Roll number ${cleanRoll} is already enrolled.` });
  }

  const id = `stu-${Date.now().toString(36)}`;
  const palette = ['#4f46e5', '#0d9488', '#d97706', '#e11d48', '#7c3aed', '#0284c7'];
  const color = avatarColor || palette[Math.floor(Math.random() * palette.length)];

  db.prepare(`
    INSERT INTO users (id, roll_no, name, role, avatar_color, password_hash, is_active, xp, streak_days)
    VALUES (?, ?, ?, 'student', ?, ?, 1, 0, 1)
  `).run(id, cleanRoll, cleanName, color, hashPassword(cleanPass));

  const created = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  res.status(201).json(formatUserSummary(created));
});

app.patch('/api/admin/students/:id', requireFaculty, (req, res) => {
  const user = db.prepare("SELECT * FROM users WHERE id = ? AND role = 'student'").get(req.params.id);
  if (!user) return res.status(404).json({ error: 'Student not found.' });

  const { name, isActive, newPassword } = req.body || {};
  if (typeof name === 'string' && name.trim()) {
    db.prepare('UPDATE users SET name = ? WHERE id = ?').run(name.trim(), user.id);
  }
  if (typeof isActive === 'boolean') {
    db.prepare('UPDATE users SET is_active = ? WHERE id = ?').run(isActive ? 1 : 0, user.id);
    if (!isActive) {
      db.prepare('DELETE FROM sessions WHERE user_id = ?').run(user.id);
    }
  }
  if (typeof newPassword === 'string' && newPassword.length > 0) {
    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hashPassword(newPassword), user.id);
  }

  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
  res.json(formatUserSummary(updated));
});

app.post('/api/admin/students/:id/reset-progress', requireFaculty, (req, res) => {
  const user = db.prepare("SELECT * FROM users WHERE id = ? AND role = 'student'").get(req.params.id);
  if (!user) return res.status(404).json({ error: 'Student not found.' });

  db.prepare('DELETE FROM lesson_progress WHERE user_id = ?').run(user.id);
  db.prepare('DELETE FROM lab_progress WHERE user_id = ?').run(user.id);
  db.prepare('DELETE FROM quiz_attempts WHERE user_id = ?').run(user.id);
  db.prepare('DELETE FROM user_badges WHERE user_id = ?').run(user.id);
  db.prepare('UPDATE users SET xp = 0, streak_days = 1 WHERE id = ?').run(user.id);

  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
  res.json(formatUserSummary(updated));
});

app.delete('/api/admin/students/:id', requireFaculty, (req, res) => {
  const info = db.prepare("DELETE FROM users WHERE id = ? AND role = 'student'").run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: 'Student not found.' });
  res.json({ ok: true });
});

app.get('/api/admin/questions', requireFaculty, (req, res) => {
  const { moduleId } = req.query;
  const rows = moduleId
    ? db.prepare('SELECT * FROM questions WHERE module_id = ? ORDER BY rowid DESC').all(String(moduleId))
    : db.prepare('SELECT * FROM questions ORDER BY module_id ASC, rowid DESC').all();

  res.json(
    rows.map((q) => ({
      id: q.id,
      moduleId: q.module_id,
      difficulty: q.difficulty,
      prompt: q.prompt,
      options: JSON.parse(q.options_json),
      correctIndex: q.correct_index,
      explanation: q.explanation,
      createdBy: q.created_by,
    }))
  );
});

app.post('/api/admin/questions', requireFaculty, (req, res) => {
  const { moduleId, difficulty, prompt, options, correctIndex, explanation } = req.body || {};
  if (!moduleId || !prompt || !Array.isArray(options) || options.length !== 4) {
    return res.status(400).json({ error: 'Module, prompt, and 4 options are required.' });
  }
  const cleanOptions = options.map((o) => String(o || '').trim());
  if (cleanOptions.some((o) => !o)) {
    return res.status(400).json({ error: 'All 4 options must be non-empty.' });
  }
  const idx = Number(correctIndex);
  if (idx < 0 || idx > 3) {
    return res.status(400).json({ error: 'correctIndex must be between 0 and 3.' });
  }

  const id = `q-custom-${Date.now().toString(36)}`;
  const safeDiff = ['easy', 'medium', 'hard'].includes(difficulty) ? difficulty : 'medium';

  db.prepare(`
    INSERT INTO questions (id, module_id, difficulty, prompt, options_json, correct_index, explanation, created_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'instructor')
  `).run(
    id,
    moduleId,
    safeDiff,
    String(prompt).trim(),
    JSON.stringify(cleanOptions),
    idx,
    String(explanation || 'Reviewed by COPA faculty.').trim()
  );

  res.status(201).json({ id, ok: true });
});

app.delete('/api/admin/questions/:id', requireFaculty, (req, res) => {
  const info = db.prepare('DELETE FROM questions WHERE id = ?').run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: 'Question not found.' });
  res.json({ ok: true });
});

app.post('/api/admin/lessons', requireFaculty, (req, res) => {
  const {
    moduleId,
    title,
    durationMinutes,
    xpReward,
    summary,
    heading,
    body,
    bullets,
    tip,
    codeTitle,
    codeLanguage,
    codeSnippet,
    labChecklist,
  } = req.body || {};

  const mod = db.prepare('SELECT id FROM modules WHERE id = ?').get(moduleId);
  if (!mod || !String(title || '').trim() || !String(summary || '').trim()) {
    return res.status(400).json({ error: 'Valid module, lesson title, and summary are required.' });
  }

  const maxOrder = db
    .prepare('SELECT COALESCE(MAX(order_index), 0) AS max_order FROM lessons WHERE module_id = ?')
    .get(moduleId).max_order;

  const cleanBullets = Array.isArray(bullets)
    ? bullets.map((b) => String(b).trim()).filter(Boolean)
    : String(bullets || '')
        .split('\n')
        .map((b) => b.trim())
        .filter(Boolean);

  const cleanLabs = Array.isArray(labChecklist)
    ? labChecklist.map((b) => String(b).trim()).filter(Boolean)
    : String(labChecklist || '')
        .split('\n')
        .map((b) => b.trim())
        .filter(Boolean);

  const sections = [
    {
      heading: String(heading || 'Concept Breakdown').trim(),
      body: String(body || summary).trim(),
      bullets: cleanBullets.length > 0 ? cleanBullets : [String(summary).trim()],
      ...(String(tip || '').trim() ? { tip: String(tip).trim() } : {}),
    },
  ];

  const codeSample = String(codeSnippet || '').trim()
    ? {
        language: String(codeLanguage || 'text').trim(),
        title: String(codeTitle || 'Practical Example').trim(),
        code: String(codeSnippet).trim(),
      }
    : null;

  const id = `les-custom-${Date.now().toString(36)}`;
  db.prepare(`
    INSERT INTO lessons (id, module_id, order_index, title, duration_minutes, xp_reward, summary, sections_json, visuals_json, code_sample_json, lab_checklist_json, created_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?, 'faculty')
  `).run(
    id,
    moduleId,
    maxOrder + 1,
    String(title).trim(),
    Math.max(5, Number(durationMinutes) || 25),
    Math.max(10, Number(xpReward) || 40),
    String(summary).trim(),
    JSON.stringify(sections),
    codeSample ? JSON.stringify(codeSample) : null,
    JSON.stringify(cleanLabs.length > 0 ? cleanLabs : ['Review the lesson concepts and practice in lab.'])
  );

  res.status(201).json({ id, ok: true });
});

app.delete('/api/admin/lessons/:id', requireFaculty, (req, res) => {
  const lesson = db.prepare('SELECT created_by FROM lessons WHERE id = ?').get(req.params.id);
  if (!lesson) return res.status(404).json({ error: 'Lesson not found.' });
  if (lesson.created_by === 'system') {
    return res.status(400).json({ error: 'Core DGT syllabus lessons cannot be deleted.' });
  }
  db.prepare('DELETE FROM lessons WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// Serve production Vite build when available
const distDir = path.join(__dirname, '..', 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir, { dotfiles: 'allow' }));
  app.get('/{*splat}', (_req, res) => {
    res.sendFile('index.html', { root: distDir, dotfiles: 'allow' });
  });
}

const PORT = Number(process.env.PORT) || 3001;
app.listen(PORT, () => {
  console.log(`COPA Quest LMS API listening on http://localhost:${PORT}`);
});
