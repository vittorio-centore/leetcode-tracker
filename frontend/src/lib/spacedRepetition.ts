import { UserProblem } from '../types';

// Spaced repetition algorithm for LeetCode problems
export class SpacedRepetition {
  // Initial values
  static readonly INITIAL_INTERVAL = 1; // Start with 1 day
  static readonly INITIAL_EASE_FACTOR = 2.3; // Starting ease factor
  static readonly MIN_EASE_FACTOR = 1.3; // Minimum ease factor
  static readonly MAX_DAILY_PROBLEMS = 5; // Maximum problems per day

  // Calculate next review based on user rating
  static calculateNextReview(
    currentInterval: number,
    currentEaseFactor: number,
    rating: number // 1=Again, 2=Hard, 3=Good, 4=Easy
  ): { newInterval: number; newEaseFactor: number } {
    let newInterval: number;
    let newEaseFactor = currentEaseFactor;

    switch (rating) {
      case 1: // Again - Reset to 1 day, decrease ease factor
        newInterval = 1;
        newEaseFactor = Math.max(this.MIN_EASE_FACTOR, currentEaseFactor - 0.2);
        break;

      case 2: // Hard - Increase interval by 20%
        newInterval = Math.ceil(currentInterval * 1.2);
        // Keep ease factor the same
        break;

      case 3: // Good - Multiply interval by ease factor
        newInterval = Math.ceil(currentInterval * currentEaseFactor);
        // Keep ease factor the same
        break;

      case 4: // Easy - Increase interval by 15% + ease factor, increase ease factor
        newInterval = Math.ceil(currentInterval * (currentEaseFactor + 0.15));
        newEaseFactor = currentEaseFactor + 0.05;
        break;

      default:
        throw new Error(`Invalid rating: ${rating}. Must be 1-4.`);
    }

    // Cap intervals for LeetCode problems (more frequent than traditional spaced repetition)
    if (newInterval > 14) newInterval = 14; // Max 14 days
    if (newInterval < 1) newInterval = 1;   // Min 1 day

    return { newInterval, newEaseFactor };
  }

  // Get daily review queue (max 5 problems)
  static getDailyReviewQueue(
    userProblems: UserProblem[],
    maxPerDay: number = this.MAX_DAILY_PROBLEMS
  ): UserProblem[] {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    console.log('🔍 getDailyReviewQueue called with:', {
      totalUserProblems: userProblems.length,
      maxPerDay,
      today: today.toISOString()
    });

    // Get problems due today (including overdue)
    const dueToday = userProblems.filter(problem => {
      const reviewDate = new Date(problem.nextReviewAt);
      reviewDate.setHours(0, 0, 0, 0);
      const isDue = reviewDate <= today;
      
      console.log(`📅 Problem ${problem.problemId}:`, {
        nextReviewAt: problem.nextReviewAt,
        reviewDate: reviewDate.toISOString(),
        isDue,
        status: problem.status
      });
      
      return isDue;
    });

    console.log('📊 Problems due today:', dueToday.length);

    // Sort by priority: overdue first, then by difficulty (harder first)
    const prioritized = dueToday.sort((a, b) => {
      // Overdue problems first
      const aOverdue = new Date(a.nextReviewAt) < today;
      const bOverdue = new Date(b.nextReviewAt) < today;
      
      if (aOverdue && !bOverdue) return -1;
      if (!aOverdue && bOverdue) return 1;
      
      // Then by ease factor (lower = harder = higher priority)
      return a.easeFactor - b.easeFactor;
    });

    const result = prioritized.slice(0, maxPerDay);
    console.log('🎯 Final daily review queue:', result.length, 'problems');
    
    return result;
  }

  // Create new user problem with initial spaced repetition values
  static createUserProblem(
    userId: string,
    problemId: string,
    status: 'todo' | 'solved' | 'review' = 'todo'
  ): Omit<UserProblem, 'id' | 'createdAt' | 'updatedAt'> {
    const now = new Date();
    // Set next review to today so it can be reviewed immediately
    const nextReviewAt = new Date(now);
    nextReviewAt.setHours(0, 0, 0, 0); // Set to start of today

    return {
      userId,
      problemId,
      status,
      intervalDays: this.INITIAL_INTERVAL,
      easeFactor: this.INITIAL_EASE_FACTOR,
      nextReviewAt,
      notes: '' // Set to empty string instead of undefined
    };
  }

  // Update problem after review
  static updateAfterReview(
    userProblem: UserProblem,
    rating: number
  ): Partial<UserProblem> {
    const { newInterval, newEaseFactor } = this.calculateNextReview(
      userProblem.intervalDays,
      userProblem.easeFactor,
      rating
    );

    const nextReviewAt = new Date();
    nextReviewAt.setDate(nextReviewAt.getDate() + newInterval);

    return {
      intervalDays: newInterval,
      easeFactor: newEaseFactor,
      nextReviewAt,
      lastSolvedAt: new Date()
    };
  }
} 