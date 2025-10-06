import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy,
  Timestamp,
  writeBatch
} from 'firebase/firestore';
import { db, auth } from './firebase';
import { Problem, UserProblem, User, Event } from '../types';
import { SpacedRepetition } from './spacedRepetition';

export class FirebaseService {
  // Get current user ID
  private static getCurrentUserId(): string {
    const user = auth.currentUser;
    if (!user) throw new Error('User not authenticated');
    return user.uid;
  }

  // Problems (public LeetCode problems)
  static async getProblems(): Promise<Problem[]> {
    const querySnapshot = await getDocs(collection(db, 'problems'));
    return querySnapshot.docs.map(doc => ({
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate() || new Date()
    })) as Problem[];
  }

  static async getProblemById(id: string): Promise<Problem | null> {
    const docRef = doc(db, 'problems', id);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return {
        ...docSnap.data(),
        createdAt: docSnap.data().createdAt?.toDate() || new Date()
      } as Problem;
    }
    return null;
  }

  // User Problems (user's relationship with problems)
  static async getUserProblems(): Promise<UserProblem[]> {
    const userId = this.getCurrentUserId();
    const q = query(
      collection(db, 'user_problems'),
      where('userId', '==', userId),
      orderBy('nextReviewAt', 'asc')
    );
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate() || new Date(),
      updatedAt: doc.data().updatedAt?.toDate() || new Date(),
      nextReviewAt: doc.data().nextReviewAt?.toDate() || new Date(),
      lastSolvedAt: doc.data().lastSolvedAt?.toDate()
    })) as UserProblem[];
  }

  static async addUserProblem(problemId: string, status: 'todo' | 'solved' | 'review' = 'todo'): Promise<string> {
    const userId = this.getCurrentUserId();
    const userProblemData = SpacedRepetition.createUserProblem(userId, problemId, status);
    
    const docRef = await addDoc(collection(db, 'user_problems'), {
      ...userProblemData,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    });
    
    return docRef.id;
  }

  // Add a new problem to the problems collection
  static async addProblem(problem: Problem): Promise<string> {
    const docRef = await addDoc(collection(db, 'problems'), {
      ...problem,
      createdAt: Timestamp.now()
    });
    
    return docRef.id;
  }

  static async updateUserProblem(id: string, updates: Partial<UserProblem>): Promise<void> {
    const docRef = doc(db, 'user_problems', id);
    await updateDoc(docRef, {
      ...updates,
      updatedAt: Timestamp.now()
    });
  }

  static async deleteUserProblem(id: string): Promise<void> {
    const docRef = doc(db, 'user_problems', id);
    await deleteDoc(docRef);
  }

  // Daily Review Queue
  static async getDailyReviewQueue(maxPerDay: number = 5): Promise<UserProblem[]> {
    const userProblems = await this.getUserProblems();
    return SpacedRepetition.getDailyReviewQueue(userProblems, maxPerDay);
  }

  // Review a problem (update spaced repetition)
  static async reviewProblem(userProblemId: string, rating: number): Promise<void> {
    // Get current user problem
    const docRef = doc(db, 'user_problems', userProblemId);
    const docSnap = await getDoc(docRef);
    
    if (!docSnap.exists()) {
      throw new Error('User problem not found');
    }

    const userProblem = {
      id: docSnap.id,
      ...docSnap.data()
    } as UserProblem;

    // Calculate new values
    const updates = SpacedRepetition.updateAfterReview(userProblem, rating);
    
    // Update user problem
    await this.updateUserProblem(userProblemId, updates);
    
    // Create review event
    await this.createEvent(userProblem.problemId, 'review', rating);
  }

  // Events (tracking user actions)
  static async createEvent(
    problemId: string, 
    eventType: 'solve' | 'review' | 'skip', 
    rating?: number
  ): Promise<string> {
    const userId = this.getCurrentUserId();
    
    const docRef = await addDoc(collection(db, 'events'), {
      userId,
      problemId,
      eventType,
      rating,
      createdAt: Timestamp.now()
    });
    
    return docRef.id;
  }

  // User Profile
  static async getUserProfile(): Promise<User | null> {
    const userId = this.getCurrentUserId();
    const docRef = doc(db, 'users', userId);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return {
        id: docSnap.id,
        ...docSnap.data(),
        createdAt: docSnap.data().createdAt?.toDate() || new Date(),
        updatedAt: docSnap.data().updatedAt?.toDate() || new Date()
      } as User;
    }
    return null;
  }

  static async updateUserProfile(updates: Partial<User>): Promise<void> {
    const userId = this.getCurrentUserId();
    const docRef = doc(db, 'users', userId);
    await updateDoc(docRef, {
      ...updates,
      updatedAt: Timestamp.now()
    });
  }

  // Batch operations
  static async addMultipleProblems(problemIds: string[]): Promise<void> {
    const userId = this.getCurrentUserId();
    const batch = writeBatch(db);
    
    problemIds.forEach(problemId => {
      const userProblemData = SpacedRepetition.createUserProblem(userId, problemId, 'todo');
      const docRef = doc(collection(db, 'user_problems'));
      batch.set(docRef, {
        ...userProblemData,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      });
    });
    
    await batch.commit();
  }
} 