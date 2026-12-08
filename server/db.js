import { DatabaseSync } from 'node:sqlite';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BADGES, MODULES, QUESTIONS, SEED_USERS } from './seedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

export const db = new DatabaseSync(path.join(dataDir, 'copa-lms.db'));

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    roll_no TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('student', 'instructor', 'faculty')),
    avatar_color TEXT NOT NULL DEFAULT '#4f46e5',
    password_hash TEXT,
    is_active INTEGER NOT NULL DEFAULT 1,
    xp INTEGER NOT NULL DEFAULT 0,
    streak_days INTEGER NOT NULL DEFAULT 1,
    last_active_date TEXT NOT NULL DEFAULT (date('now')),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    expires_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS modules (
    id TEXT PRIMARY KEY,
    order_index INTEGER NOT NULL,
    code TEXT NOT NULL,
    title TEXT NOT NULL,
    subtitle TEXT NOT NULL,
    nsqf_hours INTEGER NOT NULL,
    color TEXT NOT NULL,
    icon TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS lessons (
    id TEXT PRIMARY KEY,
    module_id TEXT NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
    order_index INTEGER NOT NULL,
    title TEXT NOT NULL,
    duration_minutes INTEGER NOT NULL,
    xp_reward INTEGER NOT NULL,
    summary TEXT NOT NULL,
    sections_json TEXT NOT NULL,
    visuals_json TEXT,
    code_sample_json TEXT,
    lab_checklist_json TEXT NOT NULL,
    created_by TEXT NOT NULL DEFAULT 'system'
  );

  CREATE TABLE IF NOT EXISTS questions (
    id TEXT PRIMARY KEY,
    module_id TEXT NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
    difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
    prompt TEXT NOT NULL,
    options_json TEXT NOT NULL,
    correct_index INTEGER NOT NULL,
    explanation TEXT NOT NULL,
    created_by TEXT DEFAULT 'system'
  );

  CREATE TABLE IF NOT EXISTS lesson_progress (
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    lesson_id TEXT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
    completed_at TEXT NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (user_id, lesson_id)
  );

  CREATE TABLE IF NOT EXISTS lab_progress (
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    lab_key TEXT NOT NULL,
    completed_at TEXT NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (user_id, lab_key)
  );

  CREATE TABLE IF NOT EXISTS quiz_attempts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    module_id TEXT NOT NULL,
    score INTEGER NOT NULL,
    total INTEGER NOT NULL,
    xp_earned INTEGER NOT NULL,
    max_combo INTEGER NOT NULL DEFAULT 0,
    duration_seconds INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS user_badges (
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    badge_id TEXT NOT NULL,
    awarded_at TEXT NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (user_id, badge_id)
  );
`);

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  const derived = crypto.scryptSync(String(password), salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function isFacultyRole(role) {
  return role === 'instructor' || role === 'faculty';
}

export function seedIfEmpty() {
  // Safely migrate existing databases lacking newer columns
  const lessonCols = db.prepare("PRAGMA table_info('lessons')").all();
  if (!lessonCols.some((c) => c.name === 'visuals_json')) {
    db.exec('ALTER TABLE lessons ADD COLUMN visuals_json TEXT');
  }
  if (!lessonCols.some((c) => c.name === 'created_by')) {
    db.exec("ALTER TABLE lessons ADD COLUMN created_by TEXT NOT NULL DEFAULT 'system'");
  }

  const userCols = db.prepare("PRAGMA table_info('users')").all();
  if (!userCols.some((c) => c.name === 'password_hash')) {
    db.exec('ALTER TABLE users ADD COLUMN password_hash TEXT');
  }
  if (!userCols.some((c) => c.name === 'is_active')) {
    db.exec('ALTER TABLE users ADD COLUMN is_active INTEGER NOT NULL DEFAULT 1');
  }

  // Upsert official curriculum modules & lessons without disturbing student progress
  const upsertMod = db.prepare(`
    INSERT INTO modules (id, order_index, code, title, subtitle, nsqf_hours, color, icon)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      order_index = excluded.order_index,
      code = excluded.code,
      title = excluded.title,
      subtitle = excluded.subtitle,
      nsqf_hours = excluded.nsqf_hours,
      color = excluded.color,
      icon = excluded.icon
  `);
  const upsertLesson = db.prepare(`
    INSERT INTO lessons (id, module_id, order_index, title, duration_minutes, xp_reward, summary, sections_json, visuals_json, code_sample_json, lab_checklist_json)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      module_id = excluded.module_id,
      order_index = excluded.order_index,
      title = excluded.title,
      duration_minutes = excluded.duration_minutes,
      xp_reward = excluded.xp_reward,
      summary = excluded.summary,
      sections_json = excluded.sections_json,
      visuals_json = excluded.visuals_json,
      code_sample_json = excluded.code_sample_json,
      lab_checklist_json = excluded.lab_checklist_json
  `);
  for (const m of MODULES) {
    upsertMod.run(m.id, m.orderIndex, m.code, m.title, m.subtitle, m.nsqfHours, m.color, m.icon);
    for (const l of m.lessons) {
      upsertLesson.run(
        l.id,
        m.id,
        l.orderIndex,
        l.title,
        l.durationMinutes,
        l.xpReward,
        l.summary,
        JSON.stringify(l.sections),
        l.visuals ? JSON.stringify(l.visuals) : null,
        l.codeSample ? JSON.stringify(l.codeSample) : null,
        JSON.stringify(l.labChecklist)
      );
    }
  }

  // Insert any newly added system questions without overwriting instructor customizations
  const insertQ = db.prepare(`
    INSERT OR IGNORE INTO questions (id, module_id, difficulty, prompt, options_json, correct_index, explanation, created_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'system')
  `);
  for (const q of QUESTIONS) {
    insertQ.run(q.id, q.moduleId, q.difficulty, q.prompt, JSON.stringify(q.options), q.correctIndex, q.explanation);
  }

  const userCount = db.prepare('SELECT COUNT(*) AS count FROM users').get().count;
  if (userCount === 0) {
    const insertUser = db.prepare(`
      INSERT INTO users (id, roll_no, name, role, avatar_color, password_hash, is_active, xp, streak_days)
      VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)
    `);
    const insertLP = db.prepare('INSERT OR IGNORE INTO lesson_progress (user_id, lesson_id) VALUES (?, ?)');
    const insertLab = db.prepare('INSERT OR IGNORE INTO lab_progress (user_id, lab_key) VALUES (?, ?)');
    const insertBadge = db.prepare('INSERT OR IGNORE INTO user_badges (user_id, badge_id) VALUES (?, ?)');
    const insertQA = db.prepare(`
      INSERT INTO quiz_attempts (user_id, module_id, score, total, xp_earned, max_combo, duration_seconds)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    for (const u of SEED_USERS) {
      const defaultPass = isFacultyRole(u.role) ? 'faculty123' : 'student123';
      insertUser.run(u.id, u.rollNo, u.name, u.role, u.avatarColor, hashPassword(defaultPass), u.xp, u.streakDays);
      for (const lid of u.completedLessons) insertLP.run(u.id, lid);
      for (const lk of u.completedLabs) insertLab.run(u.id, lk);
      for (const bid of u.badges) insertBadge.run(u.id, bid);
      for (const qa of u.quizAttempts) {
        insertQA.run(u.id, qa.moduleId, qa.score, qa.total, qa.xpEarned, qa.maxCombo, 140);
      }
    }
  }

  // Ensure FACULTY-01 account exists & backfill password hashes on upgraded DBs
  const hasFaculty01 = db.prepare('SELECT id FROM users WHERE roll_no = ?').get('FACULTY-01');
  if (!hasFaculty01) {
    db.prepare(`
      INSERT INTO users (id, roll_no, name, role, avatar_color, password_hash, is_active, xp, streak_days)
      VALUES (?, 'FACULTY-01', 'Prof. Rajesh Kumar (Faculty)', 'instructor', '#0f172a', ?, 1, 1250, 14)
    `).run('fac-1', hashPassword('faculty123'));
  }

  const usersWithoutPass = db.prepare('SELECT id, role FROM users WHERE password_hash IS NULL').all();
  const setPass = db.prepare('UPDATE users SET password_hash = ? WHERE id = ?');
  for (const u of usersWithoutPass) {
    setPass.run(hashPassword(isFacultyRole(u.role) ? 'faculty123' : 'student123'), u.id);
  }
}

export function getRankForXp(xp) {
  const ranks = [
    { level: 1, title: 'Byte Novice', minXp: 0, nextXp: 150 },
    { level: 2, title: 'Circuit Apprentice', minXp: 150, nextXp: 350 },
    { level: 3, title: 'Office Automator', minXp: 350, nextXp: 600 },
    { level: 4, title: 'Network Navigator', minXp: 600, nextXp: 900 },
    { level: 5, title: 'SQL & Script Crafter', minXp: 900, nextXp: 1300 },
    { level: 6, title: 'COPA Master', minXp: 1300, nextXp: 2000 }
  ];
  let current = ranks[0];
  for (const r of ranks) {
    if (xp >= r.minXp) current = r;
  }
  return current;
}

export function evaluateBadges(userId) {
  const user = db.prepare('SELECT id, xp FROM users WHERE id = ?').get(userId);
  if (!user) return [];

  const lessonsDone = db.prepare('SELECT COUNT(*) AS count FROM lesson_progress WHERE user_id = ?').get(userId).count;
  const attempts = db.prepare('SELECT score, total, max_combo FROM quiz_attempts WHERE user_id = ?').all(userId);
  const existing = new Set(
    db.prepare('SELECT badge_id FROM user_badges WHERE user_id = ?').all(userId).map((r) => r.badge_id)
  );

  const earnedNow = [];
  const check = (badgeId, condition) => {
    if (condition && !existing.has(badgeId)) {
      const badge = BADGES.find((b) => b.id === badgeId);
      db.prepare('INSERT OR IGNORE INTO user_badges (user_id, badge_id) VALUES (?, ?)').run(userId, badgeId);
      if (badge) {
        db.prepare('UPDATE users SET xp = xp + ? WHERE id = ?').run(badge.xpBonus, userId);
        earnedNow.push(badge);
      }
    }
  };

  const has80Pct = attempts.some((a) => a.total > 0 && a.score / a.total >= 0.8);
  const has4Combo = attempts.some((a) => a.max_combo >= 4);

  check('badge-first-boot', lessonsDone >= 1);
  check('badge-quiz-spark', attempts.length >= 1);
  check('badge-sharpshooter', has80Pct);
  check('badge-combo-king', has4Combo);
  check('badge-halfway', lessonsDone >= 10);
  check('badge-sql-wizard', user.xp >= 500);
  check('badge-copa-master', user.xp >= 1200 && lessonsDone >= 15);

  return earnedNow;
}
