// Core problem types
export interface Problem {
  id: string; // LeetCode ID (e.g., "560")
  title: string;
  url: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  tags: string[];
  createdAt: Date;
}

export interface LeetCodeProblem {
  frontendId: number;
  slug: string;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  tags: Array<{name: string; slug: string}>;
  url: string;
  lastSeenAt: Date;
  checksum: string;
}

// User's relationship with a problem
export interface UserProblem {
  id: string;
  userId: string;
  problemId: string;
  status: 'todo' | 'solved' | 'review';
  lastSolvedAt?: Date;
  intervalDays: number;
  easeFactor: number;
  nextReviewAt: Date;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

// User profile
export interface User {
  id: string;
  email: string;
  timezone: string;
  preferredReminderHour: number;
  createdAt: Date;
  updatedAt: Date;
}

// Review event tracking
export interface Event {
  id: string;
  userId: string;
  problemId: string;
  eventType: 'solve' | 'review' | 'skip';
  rating?: number; // 1=Again, 2=Hard, 3=Good, 4=Easy
  createdAt: Date;
}

// Daily review queue
export interface DailyReviewQueue {
  problems: UserProblem[];
  totalDue: number;
  maxPerDay: number;
  overdueCount: number;
} 