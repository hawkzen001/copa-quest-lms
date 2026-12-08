import { Award, BookOpen, Flame, Play, Sparkles, Target, Trophy } from 'lucide-react';
import type { ModuleItem, UserProfile } from '../types';
import { ModuleIcon } from './Icons';

interface Props {
  profile: UserProfile;
  modules: ModuleItem[];
  onOpenModule: (moduleId: string, lessonId?: string) => void;
  onStartQuiz: (moduleId: string) => void;
}

export function ModuleDashboard({ profile, modules, onOpenModule, onStartQuiz }: Props) {
  const totalLessons = modules.reduce((acc, m) => acc + m.lessons.length, 0);
  const completedSet = new Set(profile.completedLessons);
  const overallPct = totalLessons > 0 ? Math.round((completedSet.size / totalLessons) * 100) : 0;

  const span = Math.max(1, profile.rank.nextXp - profile.rank.minXp);
  const rankPct = Math.min(100, Math.max(0, Math.round(((profile.xp - profile.rank.minXp) / span) * 100)));

  return (
    <div>
      <section className="hero-banner" aria-labelledby="hero-heading">
        <div>
          <span className="module-code">
            Level {profile.rank.level} · {profile.rank.title}
          </span>
          <h1 id="hero-heading" style={{ fontSize: '1.65rem', marginBottom: '0.45rem' }}>
            Welcome back, {profile.name}
          </h1>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
            Master all 7 DGT / NCVT COPA modules through practical labs, command guides, and combo-powered quizzes.
          </p>
          <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onStartQuiz('mock-ncvt')}
            >
              <Sparkles size={17} aria-hidden="true" />
              Start NCVT Mock Exam
            </button>
            {modules[0] && (
              <button
                type="button"
                className="btn"
                onClick={() => onOpenModule(modules[0].id)}
              >
                <BookOpen size={17} aria-hidden="true" />
                Resume Curriculum
              </button>
            )}
          </div>
        </div>

        <div className="card" style={{ background: 'var(--surface)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.45rem', fontWeight: 700 }}>
            <span>Rank Progress</span>
            <span>{profile.xp} / {profile.rank.nextXp} XP</span>
          </div>
          <div
            className="progress-track"
            role="progressbar"
            aria-label="XP progress to next rank"
            aria-valuenow={rankPct}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div className="progress-fill" style={{ inlineSize: `${rankPct}%` }} />
          </div>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: '0.65rem', marginBottom: 0 }}>
            Overall Syllabus Completion: <strong>{completedSet.size} / {totalLessons} lessons ({overallPct}%)</strong>
          </p>
        </div>
      </section>

      <section className="kpi-grid" aria-label="Student progress metrics">
        <div className="kpi-card">
          <div className="kpi-icon"><Trophy size={20} aria-hidden="true" /></div>
          <div>
            <div className="kpi-value">{profile.xp} XP</div>
            <div className="kpi-label">Total Experience</div>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon" style={{ background: 'var(--warn-soft)', color: 'var(--warn)' }}>
            <Flame size={20} aria-hidden="true" />
          </div>
          <div>
            <div className="kpi-value">{profile.streakDays} Days</div>
            <div className="kpi-label">Learning Streak</div>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon" style={{ background: 'var(--success-soft)', color: 'var(--success)' }}>
            <Target size={20} aria-hidden="true" />
          </div>
          <div>
            <div className="kpi-value">{profile.accuracy}%</div>
            <div className="kpi-label">Quiz Accuracy</div>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon">
            <Award size={20} aria-hidden="true" />
          </div>
          <div>
            <div className="kpi-value">{profile.earnedBadges.length} / {profile.allBadges.length}</div>
            <div className="kpi-label">Badges Unlocked</div>
          </div>
        </div>
      </section>

      <section aria-labelledby="modules-heading">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
          <h2 id="modules-heading" style={{ fontSize: '1.25rem', margin: 0 }}>
            ITI COPA Trade Modules (CTS Syllabus)
          </h2>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
            1,200 Hours · 7 Modules · Practical Labs + MCQs
          </span>
        </div>

        <div className="modules-grid">
          {modules.map((mod) => {
            const doneCount = mod.lessons.filter((l) => completedSet.has(l.id)).length;
            const modPct = mod.lessons.length > 0 ? Math.round((doneCount / mod.lessons.length) * 100) : 0;

            return (
              <article key={mod.id} className="module-card">
                <div>
                  <div className="module-top">
                    <div>
                      <span className="module-code">{mod.code} · {mod.nsqfHours} hrs</span>
                      <h3 style={{ fontSize: '1.08rem', marginBottom: '0.35rem' }}>{mod.title}</h3>
                    </div>
                    <div className="kpi-icon">
                      <ModuleIcon name={mod.icon} size={20} />
                    </div>
                  </div>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '0.9rem' }}>
                    {mod.subtitle}
                  </p>

                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                    <span>{doneCount} / {mod.lessons.length} Lessons</span>
                    <span>{mod.questionCount} Quiz Qs</span>
                  </div>
                  <div
                    className="progress-track"
                    role="progressbar"
                    aria-label={`${mod.title} completion`}
                    aria-valuenow={modPct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div className="progress-fill" style={{ inlineSize: `${modPct}%` }} />
                  </div>
                </div>

                <div className="module-actions">
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => onOpenModule(mod.id)}
                  >
                    <BookOpen size={15} aria-hidden="true" />
                    {doneCount === mod.lessons.length ? 'Review Lessons' : 'Study Module'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => onStartQuiz(mod.id)}
                  >
                    <Play size={15} aria-hidden="true" />
                    Module Quiz
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
