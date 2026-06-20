// ===== 共享基础类型 =====

export type SubjectType = 'math' | 'chinese' | 'english' | 'review';

export type PhaseType =
  | 'opening'
  | 'math'
  | 'break1'
  | 'chinese'
  | 'english'
  | 'break2'
  | 'review'
  | 'closing';

export type DifficultyLevel = 1 | 2 | 3 | 4 | 5;

export type CardStatus = 'learning' | 'reviewing' | 'graduated';

export type AlertLevel = 'low' | 'mid' | 'high';

export type MoodScore = 1 | 2 | 3 | 4 | 5;

export type TabId = 'home' | 'chat' | 'cards' | 'rewards';

// ===== 用户相关 =====

export interface StudentProfile {
  id: string;
  name: string;
  grade: number;
  avatar: string;
  aiName: string;
  createdAt: Date;
}

// ===== 学习会话 =====

export interface LearningSession {
  id: string;
  studentId: string;
  date: Date;
  phase: PhaseType;
  phaseStartTime: Date;
  totalTimeSeconds: number;
  completed: boolean;
}

// ===== 聊天消息 =====

export interface ChatMessage {
  id: string;
  sessionId: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  createdAt: Date;
  isStreaming?: boolean;
}

// ===== 题目 =====

export interface Problem {
  id: string;
  subject: SubjectType;
  topic: string;
  typeName: string;
  difficulty: DifficultyLevel;
  question: string;
  answer: string;
  solution: string;
  verified: boolean;
}

// ===== 错题/题型卡片 =====

export interface ErrorCard {
  id: string;
  studentId: string;
  subject: SubjectType;
  typeName: string;
  method: string;
  signalWords: string;
  selfProblem?: string;
  status: CardStatus;
  problemId: string;
  createdAt: Date;
  lastReviewedAt?: Date;
  graduatedAt?: Date;
  reviewCount: number;
}

// ===== 积分与奖励 =====

export interface PointsEntry {
  id: string;
  studentId: string;
  amount: number;
  reason: string;
  category: 'answer' | 'induction' | 'teaching' | 'drawing' | 'streak' | 'daily';
  createdAt: Date;
}

export interface RewardProgress {
  milkTea: { current: number; target: 50; redeemed: number };
  bbq: { current: number; target: 120; redeemed: number };
  puppy: { progress: number }; // 0-100 累计
}

// ===== 家长报告 =====

export interface DailyBrief {
  id: string;
  studentId: string;
  date: Date;
  moodIn: MoodScore;
  moodOut: MoodScore;
  mathCompleted: number;
  mathCorrect: number;
  chineseCompleted?: number;
  englishCompleted?: number;
  cardsCreated: number;
  pointsEarned: number;
  highlight: string;
  concern?: string;
  suggestion?: string;
}

export interface WeeklyReport {
  id: string;
  studentId: string;
  weekStart: Date;
  weekEnd: Date;
  summary: string;
  // per-subject correctness rates
  mathRate: number;
  chineseRate?: number;
  englishRate?: number;
  // careless errors
  carelessPoints: number;
  lastWeekCarelessPoints?: number;
  // method growth
  cardsCreated: number;
  cardsGraduated: number;
  totalCards: number;
  // engagement
  daysCompleted: number;
  avgMoodScore: number;
  streakDays: number;
  // suggestions
  suggestions: string[];
}

// ===== 提醒/警报 =====

export interface Alert {
  id: string;
  studentId: string;
  level: AlertLevel;
  title: string;
  message: string;
  actionTaken: string;
  createdAt: Date;
  resolved: boolean;
}
