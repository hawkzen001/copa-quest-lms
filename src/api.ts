import type {
  BadgeItem,
  InstructorAnalytics,
  ModuleItem,
  QuizQuestion,
  UserProfile,
  UserSummary,
} from './types';

const TOKEN_KEY = 'copa-lms-session-token';

export function getStoredToken(): string {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredToken(token: string) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const token = getStoredToken();
  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options?.headers || {}),
    },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  // Dual Auth
  login: (payload: { portal: 'student' | 'faculty'; identifier: string; password: string }) =>
    request<{ token: string; user: UserProfile }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  me: () => request<UserProfile>('/api/auth/me'),
  logout: () => request<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),
  changePassword: (payload: { currentPassword: string; newPassword: string }) =>
    request<{ ok: boolean }>('/api/auth/change-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Student Learning & Gamification
  getModules: () => request<ModuleItem[]>('/api/modules'),
  completeLesson: (lessonId: string) =>
    request<{ alreadyCompleted: boolean; xpAwarded: number; newBadges: BadgeItem[]; user: UserProfile }>(
      '/api/progress/lesson',
      { method: 'POST', body: JSON.stringify({ lessonId }) }
    ),
  toggleLab: (labKey: string) =>
    request<{ completed: boolean; xpAwarded: number; newBadges: BadgeItem[]; user: UserProfile }>(
      '/api/progress/lab',
      { method: 'POST', body: JSON.stringify({ labKey }) }
    ),
  getQuiz: (moduleId: string) =>
    request<{ moduleId: string; questions: QuizQuestion[] }>(`/api/quizzes/${encodeURIComponent(moduleId)}`),
  checkAnswer: (questionId: string, selectedIndex: number) =>
    request<{ questionId: string; isCorrect: boolean; correctIndex: number; explanation: string }>(
      '/api/quizzes/check-answer',
      { method: 'POST', body: JSON.stringify({ questionId, selectedIndex }) }
    ),
  getHint: (questionId: string) =>
    request<{ eliminatedIndices: number[] }>('/api/quizzes/hint', {
      method: 'POST',
      body: JSON.stringify({ questionId }),
    }),
  submitQuiz: (payload: {
    moduleId: string;
    answers: { questionId: string; selectedIndex: number }[];
    durationSeconds: number;
  }) =>
    request<{
      score: number;
      total: number;
      maxCombo: number;
      xpEarned: number;
      newBadges: BadgeItem[];
      user: UserProfile;
    }>('/api/quizzes/submit', { method: 'POST', body: JSON.stringify(payload) }),
  getLeaderboard: () => request<UserSummary[]>('/api/leaderboard'),

  // Faculty Admin Panel
  getAdminOverview: () => request<InstructorAnalytics>('/api/admin/overview'),
  createStudent: (payload: { rollNo: string; name: string; password: string }) =>
    request<UserSummary>('/api/admin/students', { method: 'POST', body: JSON.stringify(payload) }),
  updateStudent: (id: string, payload: { name?: string; isActive?: boolean; newPassword?: string }) =>
    request<UserSummary>(`/api/admin/students/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  resetStudentProgress: (id: string) =>
    request<UserSummary>(`/api/admin/students/${encodeURIComponent(id)}/reset-progress`, { method: 'POST' }),
  deleteStudent: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/students/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  getAllQuestions: (moduleId?: string) =>
    request<QuizQuestion[]>(
      moduleId ? `/api/admin/questions?moduleId=${encodeURIComponent(moduleId)}` : '/api/admin/questions'
    ),
  createQuestion: (payload: {
    moduleId: string;
    difficulty: 'easy' | 'medium' | 'hard';
    prompt: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }) => request<{ id: string; ok: boolean }>('/api/admin/questions', { method: 'POST', body: JSON.stringify(payload) }),
  deleteQuestion: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/questions/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  createLesson: (payload: {
    moduleId: string;
    title: string;
    durationMinutes: number;
    xpReward: number;
    summary: string;
    heading: string;
    body: string;
    bullets: string;
    tip: string;
    codeTitle: string;
    codeLanguage: string;
    codeSnippet: string;
    labChecklist: string;
  }) => request<{ id: string; ok: boolean }>('/api/admin/lessons', { method: 'POST', body: JSON.stringify(payload) }),
  deleteLesson: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/lessons/${encodeURIComponent(id)}`, { method: 'DELETE' }),
};
