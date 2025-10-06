import { ProblemCache } from './problemCache';
import { LeetCodeProblem } from '../types';

// Sample LeetCode problems to seed the cache
const SAMPLE_PROBLEMS: Omit<LeetCodeProblem, 'lastSeenAt' | 'checksum'>[] = [
  {
    frontendId: 1,
    slug: 'two-sum',
    title: 'Two Sum',
    difficulty: 'Easy',
    tags: [
      { name: 'Array', slug: 'array' },
      { name: 'Hash Table', slug: 'hash-table' }
    ],
    url: 'https://leetcode.com/problems/two-sum/'
  },
  {
    frontendId: 2,
    slug: 'add-two-numbers',
    title: 'Add Two Numbers',
    difficulty: 'Medium',
    tags: [
      { name: 'Linked List', slug: 'linked-list' },
      { name: 'Math', slug: 'math' },
      { name: 'Recursion', slug: 'recursion' }
    ],
    url: 'https://leetcode.com/problems/add-two-numbers/'
  },
  {
    frontendId: 3,
    slug: 'longest-substring-without-repeating-characters',
    title: 'Longest Substring Without Repeating Characters',
    difficulty: 'Medium',
    tags: [
      { name: 'Hash Table', slug: 'hash-table' },
      { name: 'String', slug: 'string' },
      { name: 'Sliding Window', slug: 'sliding-window' }
    ],
    url: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/'
  },
  {
    frontendId: 15,
    slug: '3sum',
    title: '3Sum',
    difficulty: 'Medium',
    tags: [
      { name: 'Array', slug: 'array' },
      { name: 'Two Pointers', slug: 'two-pointers' },
      { name: 'Sorting', slug: 'sorting' }
    ],
    url: 'https://leetcode.com/problems/3sum/'
  },
  {
    frontendId: 20,
    slug: 'valid-parentheses',
    title: 'Valid Parentheses',
    difficulty: 'Easy',
    tags: [
      { name: 'String', slug: 'string' },
      { name: 'Stack', slug: 'stack' }
    ],
    url: 'https://leetcode.com/problems/valid-parentheses/'
  },
  {
    frontendId: 21,
    slug: 'merge-two-sorted-lists',
    title: 'Merge Two Sorted Lists',
    difficulty: 'Easy',
    tags: [
      { name: 'Linked List', slug: 'linked-list' },
      { name: 'Recursion', slug: 'recursion' }
    ],
    url: 'https://leetcode.com/problems/merge-two-sorted-lists/'
  },
  {
    frontendId: 53,
    slug: 'maximum-subarray',
    title: 'Maximum Subarray',
    difficulty: 'Medium',
    tags: [
      { name: 'Array', slug: 'array' },
      { name: 'Divide and Conquer', slug: 'divide-and-conquer' },
      { name: 'Dynamic Programming', slug: 'dynamic-programming' }
    ],
    url: 'https://leetcode.com/problems/maximum-subarray/'
  },
  {
    frontendId: 70,
    slug: 'climbing-stairs',
    title: 'Climbing Stairs',
    difficulty: 'Easy',
    tags: [
      { name: 'Math', slug: 'math' },
      { name: 'Dynamic Programming', slug: 'dynamic-programming' },
      { name: 'Memoization', slug: 'memoization' }
    ],
    url: 'https://leetcode.com/problems/climbing-stairs/'
  },
  {
    frontendId: 121,
    slug: 'best-time-to-buy-and-sell-stock',
    title: 'Best Time to Buy and Sell Stock',
    difficulty: 'Easy',
    tags: [
      { name: 'Array', slug: 'array' },
      { name: 'Dynamic Programming', slug: 'dynamic-programming' }
    ],
    url: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/'
  },
  {
    frontendId: 206,
    slug: 'reverse-linked-list',
    title: 'Reverse Linked List',
    difficulty: 'Easy',
    tags: [
      { name: 'Linked List', slug: 'linked-list' },
      { name: 'Recursion', slug: 'recursion' }
    ],
    url: 'https://leetcode.com/problems/reverse-linked-list/'
  },
  {
    frontendId: 560,
    slug: 'subarray-sum-equals-k',
    title: 'Subarray Sum Equals K',
    difficulty: 'Medium',
    tags: [
      { name: 'Array', slug: 'array' },
      { name: 'Hash Table', slug: 'hash-table' },
      { name: 'Prefix Sum', slug: 'prefix-sum' }
    ],
    url: 'https://leetcode.com/problems/subarray-sum-equals-k/'
  }
];

export class ProblemSeeder {
  /**
   * Seed the cache with sample problems
   */
  static async seedCache(): Promise<void> {
    try {
      console.log('🌱 Seeding problem cache...');
      
      const problems: LeetCodeProblem[] = SAMPLE_PROBLEMS.map(problem => ({
        ...problem,
        lastSeenAt: new Date(),
        checksum: this.generateChecksum(problem)
      }));

      await ProblemCache.storeProblems(problems);
      console.log('✅ Cache seeded successfully!');
      
    } catch (error) {
      console.error('❌ Error seeding cache:', error);
    }
  }

  /**
   * Generate a simple checksum for change detection
   */
  private static generateChecksum(problem: Omit<LeetCodeProblem, 'lastSeenAt' | 'checksum'>): string {
    const data = `${problem.frontendId}-${problem.title}-${problem.difficulty}-${problem.tags.map(t => t.name).join(',')}`;
    return btoa(data).slice(0, 16); // Simple base64 hash, truncated
  }

  /**
   * Check if cache needs seeding
   */
  static async needsSeeding(): Promise<boolean> {
    try {
      const stats = await ProblemCache.getCacheStats();
      return stats.total === 0;
    } catch (error) {
      console.error('Error checking cache stats:', error);
      return true; // Assume needs seeding if we can't check
    }
  }
} 