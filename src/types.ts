export interface RankInfo {
  level: number;
  title: string;
  minXp: number;
  nextXp: number;
}

export interface UserSummary {
  id: string;
  rollNo: string;
  name: string;
  role: 'student' | 'faculty';
  avatarColor: string;
  isActive: boolean;
  xp: number;
  streakDays: number;
  rank: RankInfo;
  lessonsDone: number;
  badgeCount: number;
  quizCount: number;
  accuracy: number;
  position?: number;
}

export interface LessonTable {
  caption: string;
  headers: string[];
  rows: string[][];
}

export interface LessonVisual {
  src: string;
  title: string;
  alt: string;
  caption: string;
}

export interface LessonSection {
  heading: string;
  body: string;
  bullets: string[];
  table?: LessonTable;
  tip?: string;
}

export interface CodeSample {
  language: string;
  title: string;
  code: string;
}

export interface Lesson {
  id: string;
  moduleId: string;
  orderIndex: number;
  title: string;
  durationMinutes: number;
  xpReward: number;
  summary: string;
  visuals?: LessonVisual[];
  sections: LessonSection[];
  codeSample: CodeSample | null;
  labChecklist: string[];
  createdBy?: string;
}

export interface ModuleItem {
  id: string;
  orderIndex: number;
  code: string;
  title: string;
  subtitle: string;
  nsqfHours: number;
  color: string;
  icon: string;
  questionCount: number;
  lessons: Lesson[];
}

export interface BadgeItem {
  id: string;
  name: string;
  description: string;
  icon: string;
  xpBonus: number;
}

export interface QuizAttempt {
  id: number;
  user_id: string;
  module_id: string;
  score: number;
  total: number;
  xp_earned: number;
  max_combo: number;
  duration_seconds: number;
  created_at: string;
}

export interface UserProfile extends UserSummary {
  completedLessons: string[];
  completedLabs: string[];
  earnedBadges: { badge_id: string; awarded_at: string }[];
  allBadges: BadgeItem[];
  quizAttempts: QuizAttempt[];
}

export interface QuizQuestion {
  id: string;
  moduleId: string;
  difficulty: 'easy' | 'medium' | 'hard';
  prompt: string;
  options: string[];
  correctIndex?: number;
  explanation?: string;
  createdBy?: string;
}

export interface InstructorAnalytics {
  summary: {
    studentCount: number;
    activeStudents: number;
    totalLessons: number;
    totalQuestions: number;
    totalAttempts: number;
    avgBatchAccuracy: number;
  };
  students: UserSummary[];
  moduleStats: {
    id: string;
    code: string;
    title: string;
    lesson_count: number;
    question_count: number;
    attempt_count: number;
    avg_score: number | null;
  }[];
}
