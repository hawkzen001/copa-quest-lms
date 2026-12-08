import {
  Award,
  BookOpen,
  Flame,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Settings,
  Sparkles,
  Swords,
  UserCheck,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { api, getStoredToken, setStoredToken } from './api';
import { AdminPanel } from './components/AdminPanel';
import { AuthPortal } from './components/AuthPortal';
import {
  AccountDialog,
  BadgeCelebrationDialog,
  SettingsDialog,
  type ThemeChoice,
} from './components/Dialogs';
import { GamificationHub } from './components/GamificationHub';
import { LessonPlayer } from './components/LessonPlayer';
import { ModuleDashboard } from './components/ModuleDashboard';
import { QuizArena } from './components/QuizArena';
import type { BadgeItem, ModuleItem, UserProfile, UserSummary } from './types';

type TabId = 'learn' | 'lesson' | 'quiz' | 'gamification' | 'admin';

function readStoredTheme(): ThemeChoice {
  try {
    const val = localStorage.getItem('copa-color-scheme');
    if (val === 'light' || val === 'dark') return val;
  } catch {
    // ignore storage errors
  }
  return 'system';
}

export function App() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [modules, setModules] = useState<ModuleItem[]>([]);
  const [leaderboard, setLeaderboard] = useState<UserSummary[]>([]);

  const [tab, setTab] = useState<TabId>('learn');
  const [activeModuleId, setActiveModuleId] = useState<string>('mod-1');
  const [activeLessonId, setActiveLessonId] = useState<string>('les-1-1');
  const [quizModuleId, setQuizModuleId] = useState<string>('mock-ncvt');

  const [accountOpen, setAccountOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [celebrateBadges, setCelebrateBadges] = useState<BadgeItem[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [theme, setTheme] = useState<ThemeChoice>(readStoredTheme);
  const [checkingAuth, setCheckingAuth] = useState(true);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3400);
  }, []);

  const applyTheme = useCallback((next: ThemeChoice) => {
    setTheme(next);
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) {
      meta.setAttribute('content', next === 'system' ? 'light dark' : next);
    }
    try {
      if (next === 'system') localStorage.removeItem('copa-color-scheme');
      else localStorage.setItem('copa-color-scheme', next);
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'copa-color-scheme') {
        const next: ThemeChoice = e.newValue === 'light' || e.newValue === 'dark' ? e.newValue : 'system';
        applyTheme(next);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [applyTheme]);

  const loadAuthenticatedWorkspace = useCallback(async () => {
    const [me, mods, lb] = await Promise.all([
      api.me(),
      api.getModules(),
      api.getLeaderboard(),
    ]);
    setProfile(me);
    setModules(mods);
    setLeaderboard(lb);
    return me;
  }, []);

  useEffect(() => {
    let mounted = true;
    const token = getStoredToken();
    if (!token) {
      setCheckingAuth(false);
      return;
    }
    loadAuthenticatedWorkspace()
      .then((me) => {
        if (mounted && me.role === 'faculty') {
          setTab('admin');
        }
      })
      .catch(() => {
        setStoredToken('');
        if (mounted) setProfile(null);
      })
      .finally(() => {
        if (mounted) setCheckingAuth(false);
      });
    return () => {
      mounted = false;
    };
  }, [loadAuthenticatedWorkspace]);

  useEffect(() => {
    if (!profile) {
      document.title = 'Sign In | COPA Quest LMS';
      return;
    }
    const titles: Record<TabId, string> = {
      learn: 'Modules & Path | COPA Quest LMS',
      lesson: 'Lesson & Lab | COPA Quest LMS',
      quiz: 'Quiz Arena | COPA Quest LMS',
      gamification: 'Badges & Leaderboard | COPA Quest LMS',
      admin: 'Faculty Admin Panel | COPA Quest LMS',
    };
    document.title = titles[tab];
  }, [tab, profile]);

  const handleLoginSuccess = async (user: UserProfile) => {
    setProfile(user);
    await loadAuthenticatedWorkspace();
    setTab(user.role === 'faculty' ? 'admin' : 'learn');
    notify(`Signed in as ${user.name}`);
  };

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch {
      // ignore logout network errors
    }
    setStoredToken('');
    setProfile(null);
    setAccountOpen(false);
    setTab('learn');
  };

  const handleOpenModule = (moduleId: string, lessonId?: string) => {
    const mod = modules.find((m) => m.id === moduleId);
    setActiveModuleId(moduleId);
    setActiveLessonId(lessonId || mod?.lessons[0]?.id || '');
    setTab('lesson');
  };

  const handleStartQuiz = (moduleId: string) => {
    setQuizModuleId(moduleId);
    setTab('quiz');
  };

  const handleCompleteLesson = async (lessonId: string) => {
    if (!profile) return;
    const res = await api.completeLesson(lessonId);
    if (res.xpAwarded > 0) {
      notify(`Lesson complete! +${res.xpAwarded} XP earned`);
    }
    if (res.newBadges.length > 0) {
      setCelebrateBadges(res.newBadges);
    }
    await loadAuthenticatedWorkspace();
  };

  const handleToggleLab = async (labKey: string) => {
    if (!profile) return;
    const res = await api.toggleLab(labKey);
    if (res.completed && res.xpAwarded > 0) {
      notify(`Lab task verified! +${res.xpAwarded} XP`);
    }
    if (res.newBadges.length > 0) {
      setCelebrateBadges(res.newBadges);
    }
    await loadAuthenticatedWorkspace();
  };

  const handleQuizCompleted = async ({ newBadges }: { user: UserSummary; newBadges: BadgeItem[] }) => {
    if (newBadges.length > 0) {
      setCelebrateBadges(newBadges);
    }
    await loadAuthenticatedWorkspace();
  };

  if (checkingAuth) {
    return (
      <div className="auth-shell">
        <div className="card">
          <p style={{ margin: 0 }}>Checking session...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <>
        <AuthPortal onLoginSuccess={handleLoginSuccess} />
        <div aria-live="polite" aria-atomic="true">
          {toast && (
            <div className="toast-banner">
              <BookOpen size={18} style={{ color: 'var(--brand)', flexShrink: 0 }} aria-hidden="true" />
              <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{toast}</span>
            </div>
          )}
        </div>
      </>
    );
  }

  const isFaculty = profile.role === 'faculty';
  const activeModule = modules.find((m) => m.id === activeModuleId) || modules[0];

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to main content
      </a>

      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <div className="brand-mark" aria-hidden="true">CQ</div>
            <div>
              <span className="brand-title">COPA Quest LMS</span>
              <span className="brand-sub">
                {isFaculty ? 'Faculty Admin Portal' : 'ITI Student Learning Portal'}
              </span>
            </div>
          </div>

          <nav className="nav-pills" aria-label="Primary">
            {isFaculty && (
              <button
                type="button"
                className="nav-btn"
                aria-current={tab === 'admin' ? 'page' : undefined}
                onClick={() => setTab('admin')}
              >
                <GraduationCap size={17} aria-hidden="true" />
                Admin Panel
              </button>
            )}
            <button
              type="button"
              className="nav-btn"
              aria-current={tab === 'learn' || tab === 'lesson' ? 'page' : undefined}
              onClick={() => setTab('learn')}
            >
              <LayoutDashboard size={17} aria-hidden="true" />
              Modules
            </button>
            <button
              type="button"
              className="nav-btn"
              aria-current={tab === 'quiz' ? 'page' : undefined}
              onClick={() => {
                setQuizModuleId('');
                setTab('quiz');
              }}
            >
              <Swords size={17} aria-hidden="true" />
              Quizzes
            </button>
            <button
              type="button"
              className="nav-btn"
              aria-current={tab === 'gamification' ? 'page' : undefined}
              onClick={() => setTab('gamification')}
            >
              <Award size={17} aria-hidden="true" />
              Badges &amp; Rank
            </button>
          </nav>

          <div className="topbar-actions">
            {!isFaculty && (
              <>
                <span className="stat-chip xp">
                  <Sparkles size={14} aria-hidden="true" />
                  {profile.xp} XP
                </span>
                <span className="stat-chip streak">
                  <Flame size={14} aria-hidden="true" />
                  {profile.streakDays}d streak
                </span>
              </>
            )}
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setAccountOpen(true)}
              aria-label={`Account settings for ${profile.name}`}
            >
              <UserCheck size={15} aria-hidden="true" />
              {profile.name}
            </button>
            <button
              type="button"
              className="btn btn-sm"
              aria-label="Appearance settings"
              onClick={() => setSettingsOpen(true)}
            >
              <Settings size={15} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="btn btn-sm"
              aria-label="Sign out"
              onClick={handleLogout}
            >
              <LogOut size={15} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <main id="main-content" className="main-container" tabIndex={-1}>
        {tab === 'admin' && isFaculty && (
          <AdminPanel
            modules={modules}
            onDataChanged={async () => {
              await loadAuthenticatedWorkspace();
            }}
            onNotify={notify}
          />
        )}
        {tab === 'learn' && (
          <ModuleDashboard
            profile={profile}
            modules={modules}
            onOpenModule={handleOpenModule}
            onStartQuiz={handleStartQuiz}
          />
        )}
        {tab === 'lesson' && activeModule && (
          <LessonPlayer
            moduleItem={activeModule}
            activeLessonId={activeLessonId}
            profile={profile}
            onSelectLesson={setActiveLessonId}
            onCompleteLesson={handleCompleteLesson}
            onToggleLab={handleToggleLab}
            onStartQuiz={handleStartQuiz}
            onBack={() => setTab('learn')}
          />
        )}
        {tab === 'quiz' && (
          <QuizArena
            key={quizModuleId || 'lobby'}
            modules={modules}
            initialModuleId={quizModuleId}
            onQuizCompleted={handleQuizCompleted}
            onExit={() => setTab(isFaculty ? 'admin' : 'learn')}
          />
        )}
        {tab === 'gamification' && (
          <GamificationHub profile={profile} leaderboard={leaderboard} />
        )}
      </main>

      <AccountDialog
        open={accountOpen}
        profile={profile}
        onLogout={handleLogout}
        onNotify={notify}
        onClose={() => setAccountOpen(false)}
      />

      <SettingsDialog
        open={settingsOpen}
        theme={theme}
        onChangeTheme={applyTheme}
        onClose={() => setSettingsOpen(false)}
      />

      <BadgeCelebrationDialog
        badges={celebrateBadges}
        onClose={() => setCelebrateBadges([])}
      />

      <div aria-live="polite" aria-atomic="true">
        {toast && (
          <div className="toast-banner">
            <BookOpen size={18} style={{ color: 'var(--brand)', flexShrink: 0 }} aria-hidden="true" />
            <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{toast}</span>
          </div>
        )}
      </div>
    </div>
  );
}
