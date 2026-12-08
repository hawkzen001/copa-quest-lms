import { Award, BookOpen, Eye, EyeOff, GraduationCap, KeyRound, ShieldCheck, Sparkles, UserCheck } from 'lucide-react';
import { useRef, useState } from 'react';
import { api, setStoredToken } from '../api';
import type { UserProfile } from '../types';

interface Props {
  onLoginSuccess: (user: UserProfile) => void;
}

export function AuthPortal({ onLoginSuccess }: Props) {
  const [portal, setPortal] = useState<'student' | 'faculty'>('student');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const idInputRef = useRef<HTMLInputElement>(null);
  const studentTabRef = useRef<HTMLButtonElement>(null);
  const facultyTabRef = useRef<HTMLButtonElement>(null);

  const switchPortal = (next: 'student' | 'faculty') => {
    setPortal(next);
    setError('');
    setIdentifier('');
    setPassword('');
  };

  const handleTabKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const next = portal === 'student' ? 'faculty' : 'student';
      switchPortal(next);
      (next === 'student' ? studentTabRef : facultyTabRef).current?.focus();
    }
  };

  const fillDemo = (target: 'student' | 'faculty') => {
    setPortal(target);
    setError('');
    if (target === 'student') {
      setIdentifier('COPA-2026-01');
      setPassword('student123');
    } else {
      setIdentifier('FACULTY-01');
      setPassword('faculty123');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.login({ portal, identifier, password });
      setStoredToken(res.token);
      onLoginSuccess(res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.');
      idInputRef.current?.focus();
    } finally {
      setSubmitting(false);
    }
  };

  const isFaculty = portal === 'faculty';

  return (
    <div className="auth-shell">
      <main className="auth-grid">
        <section className="auth-hero" aria-labelledby="auth-brand-heading">
          <div>
            <div className="brand" style={{ marginBottom: '1.25rem' }}>
              <div className="brand-mark" aria-hidden="true">CQ</div>
              <div>
                <span className="brand-title">COPA Quest LMS</span>
                <span className="brand-sub">DGT / NCVT Craftsmen Training Scheme</span>
              </div>
            </div>

            <h1 id="auth-brand-heading" style={{ fontSize: '1.85rem', lineHeight: 1.2, marginBottom: '0.75rem' }}>
              Gamified Learning &amp; Faculty Control for ITI COPA
            </h1>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
              Separate authenticated portals for <strong>Students</strong> (lessons, visual labs, XP streaks, badges, and NCVT mock quizzes) and <strong>Faculty</strong> (batch analytics, student access control, curriculum studio, and question bank).
            </p>

            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.65rem' }}>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <BookOpen size={18} style={{ color: 'var(--brand)', flexShrink: 0 }} aria-hidden="true" />
                <span>All 7 DGT Modules with visual breakdowns &amp; practical lab checklists</span>
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <Sparkles size={18} style={{ color: 'var(--warn)', flexShrink: 0 }} aria-hidden="true" />
                <span>Combo-powered quizzes, 50/50 lifelines, ranks &amp; class leaderboard</span>
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <ShieldCheck size={18} style={{ color: 'var(--success)', flexShrink: 0 }} aria-hidden="true" />
                <span>Role-based Faculty Admin Panel with CSV gradebook export</span>
              </li>
            </ul>
          </div>

          <div className="card" style={{ background: 'var(--surface)', padding: '0.95rem 1.1rem' }}>
            <strong style={{ display: 'block', fontSize: '0.88rem', marginBottom: '0.45rem' }}>
              Quick Classroom Demo Credentials
            </strong>
            <div style={{ display: 'grid', gap: '0.45rem', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <span><strong>Student:</strong> <code>COPA-2026-01</code> / <code>student123</code></span>
                <button type="button" className="btn btn-sm" onClick={() => fillDemo('student')}>
                  Fill Student
                </button>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <span><strong>Faculty:</strong> <code>FACULTY-01</code> / <code>faculty123</code></span>
                <button type="button" className="btn btn-sm" onClick={() => fillDemo('faculty')}>
                  Fill Faculty
                </button>
              </div>
            </div>
          </div>
        </section>

        <section className="card" style={{ padding: '1.75rem' }} aria-labelledby="login-heading">
          <div
            role="tablist"
            aria-label="Select login portal"
            className="tablist"
            onKeyDown={handleTabKeyDown}
          >
            <button
              ref={studentTabRef}
              type="button"
              role="tab"
              id="tab-student-login"
              aria-selected={portal === 'student'}
              className="tab-btn"
              onClick={() => switchPortal('student')}
            >
              <UserCheck size={17} aria-hidden="true" />
              Student Login
            </button>
            <button
              ref={facultyTabRef}
              type="button"
              role="tab"
              id="tab-faculty-login"
              aria-selected={portal === 'faculty'}
              className="tab-btn"
              onClick={() => switchPortal('faculty')}
            >
              <GraduationCap size={17} aria-hidden="true" />
              Faculty / Admin Login
            </button>
          </div>

          <div
            role="tabpanel"
            aria-labelledby={isFaculty ? 'tab-faculty-login' : 'tab-student-login'}
          >
            <span className="module-code" style={{ marginBottom: '0.5rem' }}>
              {isFaculty ? 'Faculty & Admin Access' : 'Trainee Learning Portal'}
            </span>
            <h2 id="login-heading" style={{ fontSize: '1.4rem', marginBottom: '0.35rem' }}>
              {isFaculty ? 'Faculty Admin Sign In' : 'Student Sign In'}
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.15rem' }}>
              {isFaculty
                ? 'Sign in with your Faculty ID to manage students, lessons, quizzes, and batch analytics.'
                : 'Sign in with your ITI Roll Number to resume modules, labs, and gamified quizzes.'}
            </p>

            <form
              action="/api/auth/login"
              method="POST"
              className="form-stack"
              aria-labelledby="login-heading"
              onSubmit={handleSubmit}
            >
              <div className="field">
                <label htmlFor="login-identifier">
                  {isFaculty ? 'Faculty ID' : 'Student Roll Number'} <span aria-hidden="true">*</span>
                </label>
                <input
                  ref={idInputRef}
                  id="login-identifier"
                  name="identifier"
                  type="text"
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder={isFaculty ? 'FACULTY-01' : 'COPA-2026-01'}
                  autoComplete="username"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  aria-invalid={error ? 'true' : undefined}
                  aria-describedby={error ? 'login-error' : 'id-hint'}
                  required
                />
                <span id="id-hint" style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  {isFaculty ? 'Example: FACULTY-01 or INST-COPA' : 'Example: COPA-2026-01 through COPA-2026-04'}
                </span>
              </div>

              <div className="field">
                <label htmlFor="login-password">
                  Password <span aria-hidden="true">*</span>
                </label>
                <div className="password-row">
                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError('');
                    }}
                    autoComplete="current-password"
                    aria-invalid={error ? 'true' : undefined}
                    aria-describedby={error ? 'login-error' : undefined}
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((s) => !s)}
                  >
                    {showPassword ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  id="login-error"
                  role="alert"
                  style={{
                    padding: '0.7rem 0.9rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--danger-soft)',
                    color: 'var(--danger)',
                    fontWeight: 600,
                    fontSize: '0.88rem',
                  }}
                >
                  {error}
                </div>
              )}

              <button type="submit" className="btn btn-primary" disabled={submitting} style={{ marginTop: '0.25rem' }}>
                <KeyRound size={17} aria-hidden="true" />
                {submitting
                  ? 'Signing in...'
                  : isFaculty
                    ? 'Sign In to Faculty Admin Panel'
                    : 'Sign In to Student LMS'}
              </button>
            </form>

            <div style={{ marginTop: '1.35rem', paddingTop: '1rem', borderTop: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              <Award size={16} aria-hidden="true" />
              <span>Need a new student Roll Number? Ask your Faculty Admin to enroll your account.</span>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
