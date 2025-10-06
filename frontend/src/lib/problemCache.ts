import { db } from './firebase';
import { collection, doc, getDoc, setDoc, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { LeetCodeProblem } from '../types';
import { LeetCodeAPI } from './leetCodeAPI';

export class ProblemCache {
  private static readonly PROBLEMS_COLLECTION = 'leetcode_problems';
  private static readonly CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours in ms

  /**
   * Get problem by frontend ID from cache, with API fallback
   */
  static async getProblemById(frontendId: number): Promise<LeetCodeProblem | null> {
    try {
      console.log(`🔍 Looking up problem ${frontendId} in cache...`);
      
      // 1. First, try to get from cache
      const docRef = doc(db, this.PROBLEMS_COLLECTION, frontendId.toString());
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        const data = docSnap.data() as any;
        const problem: LeetCodeProblem = {
          frontendId: data.frontendId,
          slug: data.slug,
          title: data.title,
          difficulty: data.difficulty,
          tags: data.tags,
          url: data.url,
          lastSeenAt: data.lastSeenAt?.toDate() || new Date(),
          checksum: data.checksum
        };

        // Check if cache is still valid
        const now = new Date();
        const cacheAge = now.getTime() - problem.lastSeenAt.getTime();
        
        if (cacheAge > this.CACHE_DURATION) {
          console.log(`⚠️ Cache expired for problem ${frontendId}, age: ${cacheAge}ms`);
          // Cache expired, but return the data anyway for now
          // In a real implementation, we'd trigger a refresh
        }

        console.log(`✅ Found problem ${frontendId} in cache: ${problem.title}`);
        return problem;
      }

      // 2. Not in cache, try to fetch from LeetCode API
      console.log(`❌ Problem ${frontendId} not in cache, fetching from LeetCode API...`);
      
      const apiProblem = await LeetCodeAPI.fetchProblemById(frontendId);
      
      if (apiProblem) {
        // 3. Store in cache for future use
        console.log(`💾 Storing problem ${frontendId} in cache for future use`);
        await this.storeProblem(apiProblem);
        return apiProblem;
      }

      console.log(`❌ Problem ${frontendId} not found in LeetCode API`);
      return null;

    } catch (error) {
      console.error('Error getting problem from cache:', error);
      return null;
    }
  }

  /**
   * Search problems by title or tags
   */
  static async searchProblems(query: string, limitCount: number = 10): Promise<LeetCodeProblem[]> {
    try {
      // Simple search - in a real app, you'd use Algolia or similar
      const problemsRef = collection(db, this.PROBLEMS_COLLECTION);
      const q = query(
        problemsRef,
        orderBy('title'),
        limit(limitCount)
      );
      
      const querySnapshot = await getDocs(q);
      const problems: LeetCodeProblem[] = [];
      
      querySnapshot.forEach((doc) => {
        const data = doc.data() as any;
        if (data.title.toLowerCase().includes(query.toLowerCase()) ||
            data.tags.some((tag: any) => tag.name.toLowerCase().includes(query.toLowerCase()))) {
          problems.push({
            frontendId: data.frontendId,
            slug: data.slug,
            title: data.title,
            difficulty: data.difficulty,
            tags: data.tags,
            url: data.url,
            lastSeenAt: data.lastSeenAt?.toDate() || new Date(),
            checksum: data.checksum
          });
        }
      });

      return problems;
    } catch (error) {
      console.error('Error searching problems:', error);
      return [];
    }
  }

  /**
   * Store problem in cache
   */
  static async storeProblem(problem: LeetCodeProblem): Promise<void> {
    try {
      const docRef = doc(db, this.PROBLEMS_COLLECTION, problem.frontendId.toString());
      await setDoc(docRef, {
        ...problem,
        lastSeenAt: new Date(),
        updatedAt: new Date() // Store this for our own tracking
      });
      console.log(`💾 Stored problem ${problem.frontendId} in cache`);
    } catch (error) {
      console.error('Error storing problem in cache:', error);
    }
  }

  /**
   * Batch store multiple problems
   */
  static async storeProblems(problems: LeetCodeProblem[]): Promise<void> {
    const promises = problems.map(problem => this.storeProblem(problem));
    await Promise.all(promises);
    console.log(`💾 Stored ${problems.length} problems in cache`);
  }

  /**
   * Get cache statistics
   */
  static async getCacheStats(): Promise<{total: number; lastUpdated: Date | null}> {
    try {
      const problemsRef = collection(db, this.PROBLEMS_COLLECTION);
      const q = query(problemsRef, orderBy('updatedAt', 'desc'), limit(1));
      const querySnapshot = await getDocs(q);
      
      let lastUpdated: Date | null = null;
      if (!querySnapshot.empty) {
        const lastDoc = querySnapshot.docs[0];
        lastUpdated = lastDoc.data().updatedAt?.toDate() || null;
      }

      // Get total count (this is expensive in Firestore, use sparingly)
      const totalSnapshot = await getDocs(problemsRef);
      
      return {
        total: totalSnapshot.size,
        lastUpdated
      };
    } catch (error) {
      console.error('Error getting cache stats:', error);
      return { total: 0, lastUpdated: null };
    }
  }

  /**
   * Bulk sync problems from LeetCode API
   */
  static async bulkSyncFromAPI(startPage: number = 0, endPage: number = 5): Promise<number> {
    try {
      console.log(`🔄 Starting bulk sync from page ${startPage} to ${endPage}...`);
      
      let totalProblems = 0;
      
      for (let page = startPage; page <= endPage; page++) {
        console.log(`📄 Syncing page ${page}...`);
        
        const problems = await LeetCodeAPI.fetchProblemsByPage(page, 100);
        
        if (problems.length === 0) {
          console.log(`⚠️ No problems found on page ${page}, stopping sync`);
          break;
        }
        
        await this.storeProblems(problems);
        totalProblems += problems.length;
        
        // Small delay to be respectful to LeetCode's servers
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
      
      console.log(`✅ Bulk sync completed! Added ${totalProblems} problems to cache`);
      return totalProblems;
      
    } catch (error) {
      console.error('Error during bulk sync:', error);
      return 0;
    }
  }

  /**
   * Test LeetCode API connection
   */
  static async testAPI(): Promise<boolean> {
    return await LeetCodeAPI.testConnection();
  }
} 