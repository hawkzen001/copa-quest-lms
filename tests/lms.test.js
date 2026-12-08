import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { db, evaluateBadges, getRankForXp, hashPassword, isFacultyRole, seedIfEmpty, verifyPassword } from '../server/db.js';
import { BADGES, MODULES, QUESTIONS } from '../server/seedData.js';

seedIfEmpty();

test('password hashing and dual role helpers work securely', () => {
  const hash = hashPassword('faculty123');
  assert.equal(verifyPassword('faculty123', hash), true);
  assert.equal(verifyPassword('wrongpass', hash), false);
  assert.equal(isFacultyRole('instructor'), true);
  assert.equal(isFacultyRole('faculty'), true);
  assert.equal(isFacultyRole('student'), false);

  const facultyRow = db.prepare("SELECT role, password_hash FROM users WHERE roll_no = 'FACULTY-01'").get();
  assert.ok(facultyRow);
  assert.equal(isFacultyRole(facultyRow.role), true);
  assert.equal(verifyPassword('faculty123', facultyRow.password_hash), true);
});

test('all 7 DGT COPA modules, 21 lessons, and 43+ questions are seeded', () => {
  assert.equal(MODULES.length, 7);
  const totalLessons = MODULES.reduce((acc, m) => acc + m.lessons.length, 0);
  assert.equal(totalLessons, 21);
  assert.ok(QUESTIONS.length >= 43);

  const dbMods = db.prepare('SELECT COUNT(*) AS c FROM modules').get().c;
  const dbLessons = db.prepare('SELECT COUNT(*) AS c FROM lessons').get().c;
  const dbQuestions = db.prepare('SELECT COUNT(*) AS c FROM questions').get().c;
  assert.equal(dbMods, 7);
  assert.equal(dbLessons, 21);
  assert.ok(dbQuestions >= 43);
});

test('all Module 1 lessons include study visuals pointing to existing image files', () => {
  const mod1 = MODULES.find((m) => m.id === 'mod-1');
  assert.ok(mod1);
  assert.equal(mod1.lessons.length, 4);
  for (const lesson of mod1.lessons) {
    assert.ok(Array.isArray(lesson.visuals) && lesson.visuals.length >= 1, `${lesson.id} missing visuals`);
    for (const vis of lesson.visuals) {
      const diskPath = path.join(process.cwd(), 'public', vis.src.replace(/^\//, ''));
      assert.ok(fs.existsSync(diskPath), `Missing image asset: ${diskPath}`);
    }
  }
});

test('every question has 4 non-empty options and valid correctIndex', () => {
  for (const q of QUESTIONS) {
    assert.equal(q.options.length, 4, `Question ${q.id} should have 4 options`);
    assert.ok(q.correctIndex >= 0 && q.correctIndex <= 3, `Question ${q.id} invalid correctIndex`);
    assert.ok(q.explanation.length > 10, `Question ${q.id} missing explanation`);
  }
});

test('rank progression maps XP thresholds accurately', () => {
  assert.equal(getRankForXp(0).level, 1);
  assert.equal(getRankForXp(0).title, 'Byte Novice');
  assert.equal(getRankForXp(150).level, 2);
  assert.equal(getRankForXp(600).level, 4);
  assert.equal(getRankForXp(1300).level, 6);
  assert.equal(getRankForXp(1300).title, 'COPA Master');
});

test('badge evaluation awards First Boot & Quiz Spark on isolated temp user and cleans up', () => {
  const tempId = `test-user-${Date.now()}`;
  db.prepare("INSERT INTO users (id, roll_no, name, role, xp) VALUES (?, ?, ?, 'student', 0)").run(
    tempId,
    `TEST-${Date.now()}`,
    'Test Trainee'
  );
  try {
    db.prepare('INSERT INTO lesson_progress (user_id, lesson_id) VALUES (?, ?)').run(tempId, 'les-1-1');
    db.prepare(
      'INSERT INTO quiz_attempts (user_id, module_id, score, total, xp_earned, max_combo, duration_seconds) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).run(tempId, 'mod-1', 5, 6, 120, 4, 60);

    const newlyAwarded = evaluateBadges(tempId);
    const ids = new Set(newlyAwarded.map((b) => b.id));
    assert.ok(ids.has('badge-first-boot'));
    assert.ok(ids.has('badge-quiz-spark'));
    assert.ok(ids.has('badge-sharpshooter'));
    assert.ok(ids.has('badge-combo-king'));

    const updated = db.prepare('SELECT xp FROM users WHERE id = ?').get(tempId);
    const expectedBonus = BADGES.filter((b) => ids.has(b.id)).reduce((s, b) => s + b.xpBonus, 0);
    assert.equal(updated.xp, expectedBonus);
  } finally {
    db.prepare('DELETE FROM users WHERE id = ?').run(tempId);
  }
});
