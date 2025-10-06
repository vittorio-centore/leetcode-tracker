import { LeetCodeProblem } from '../types';

export class LeetCodeAPI {
  static async fetchProblemById(frontendId: number): Promise<LeetCodeProblem | null> {
    try {
      console.log(`🔍 Fetching problem ${frontendId} via proxy...`);
      
      const response = await fetch(`/api/leetcode/fetchLeetCodeProblem`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ frontendId })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (!data.success || !data.problem) {
        console.error('❌ Cloud Function returned no data');
        return null;
      }

      console.log(`✅ Successfully fetched problem ${frontendId}: ${data.problem.title}`);
      return data.problem;
      
    } catch (error) {
      console.error(`❌ Error fetching problem ${frontendId}:`, error);
      return null;
    }
  }

  static async fetchProblemsByPage(page: number = 0, limit: number = 50): Promise<LeetCodeProblem[]> {
    try {
      console.log(`📄 Fetching problems page ${page} via proxy...`);
      
      const response = await fetch(`/api/leetcode/fetchLeetCodeProblemsByPage`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ page, limit })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (!data.success || !data.problems) {
        console.error('❌ Cloud Function returned no data for page', page);
        return [];
      }

      console.log(`✅ Successfully fetched ${data.problems.length} problems from page ${page}`);
      return data.problems;
      
    } catch (error) {
      console.error(`❌ Error fetching problems page ${page}:`, error);
      return [];
    }
  }

  static async testConnection(): Promise<boolean> {
    try {
      console.log('🧪 Testing proxy connection...');
      
      const response = await fetch(`/api/leetcode/fetchLeetCodeProblem`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ frontendId: 1 })
      });

      if (!response.ok) {
        console.error('❌ Proxy test failed:', response.status);
        return false;
      }

      const data = await response.json();
      
      if (data.success && data.problem) {
        console.log('✅ Proxy connection successful!');
        return true;
      } else {
        console.error('❌ Proxy returned invalid data');
        return false;
      }
      
    } catch (error) {
      console.error('❌ Proxy connection test failed:', error);
      return false;
    }
  }
} 