import React, { useState, useEffect } from 'react';
import { FirebaseService } from '../lib/firebaseService';
import { UserProblem } from '../types';

export default function DailyReview() {
  const [problems, setProblems] = useState<UserProblem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDailyReview();
  }, []);

  const loadDailyReview = async () => {
    try {
      setLoading(true);
      console.log('🔍 Loading daily review...');
      
      const reviewQueue = await FirebaseService.getDailyReviewQueue();
      console.log('📊 Daily review queue:', reviewQueue);
      
      setProblems(reviewQueue);
      setError(null);
    } catch (err) {
      console.error('❌ Error loading daily review:', err);
      setError(err instanceof Error ? err.message : 'Failed to load daily review');
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async (userProblemId: string, rating: number) => {
    try {
      console.log(`⭐ Rating problem ${userProblemId} with rating ${rating}`);
      await FirebaseService.reviewProblem(userProblemId, rating);
      
      // Reload the daily review
      await loadDailyReview();
    } catch (err) {
      console.error('❌ Error reviewing problem:', err);
      setError(err instanceof Error ? err.message : 'Failed to review problem');
    }
  };

  const getRatingLabel = (rating: number) => {
    switch (rating) {
      case 1: return { label: 'Again', color: 'red', bgColor: 'bg-red-100', textColor: 'text-red-700', hoverBg: 'hover:bg-red-200' };
      case 2: return { label: 'Hard', color: 'orange', bgColor: 'bg-orange-100', textColor: 'text-orange-700', hoverBg: 'hover:bg-orange-200' };
      case 3: return { label: 'Good', color: 'yellow', bgColor: 'bg-yellow-100', textColor: 'text-yellow-700', hoverBg: 'hover:bg-yellow-200' };
      case 4: return { label: 'Easy', color: 'green', bgColor: 'bg-green-100', textColor: 'text-green-700', hoverBg: 'hover:bg-green-200' };
      default: return { label: 'Unknown', color: 'gray', bgColor: 'bg-gray-100', textColor: 'text-gray-700', hoverBg: 'hover:bg-gray-200' };
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return 'bg-green-100 text-green-800';
      case 'Medium': return 'bg-yellow-100 text-yellow-800';
      case 'Hard': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Loading Daily Review</h2>
          <p className="text-gray-600">Preparing your spaced repetition session...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-red-50 border border-red-200 rounded-xl p-6">
          <div className="flex items-center mb-4">
            <div className="flex-shrink-0">
              <svg className="h-6 w-6 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-lg font-medium text-red-800">Error Loading Daily Review</h3>
            </div>
          </div>
          <p className="text-red-700 mb-4">{error}</p>
          <button
            onClick={loadDailyReview}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition-colors duration-200"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Daily Review</h1>
        <p className="text-lg text-gray-600">
          {problems.length === 0 
            ? "Great job staying on top of your studies!" 
            : `You have ${problems.length} problem(s) due for review today`
          }
        </p>
      </div>
      
      {problems.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">🎉 All Caught Up!</h3>
          <p className="text-gray-600 mb-6 text-lg">No problems due for review today. You're doing amazing!</p>
          <button
            onClick={loadDailyReview}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors duration-200 shadow-sm hover:shadow-md"
          >
            Refresh
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {problems.map((userProblem) => (
            <div key={userProblem.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow duration-200">
              {/* Problem Header */}
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-xl font-bold text-gray-900">
                      Problem {userProblem.problemId}
                    </h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getDifficultyColor('Medium')}`}>
                      Medium
                    </span>
                  </div>
                  
                  {/* Problem Title Placeholder - TODO: Fetch from cache */}
                  <h4 className="text-lg font-medium text-gray-800 mb-2">
                    Two Sum
                  </h4>
                  
                  {/* Tags Placeholder - TODO: Fetch from cache */}
                  <div className="flex flex-wrap gap-2 mb-3">
                    <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full font-medium">
                      Array
                    </span>
                    <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full font-medium">
                      Hash Table
                    </span>
                  </div>
                  
                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <div className="flex items-center space-x-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <span>Next review: {
                        (() => {
                          if (userProblem.nextReviewAt instanceof Date) {
                            return userProblem.nextReviewAt.toLocaleDateString();
                          }
                          if (userProblem.nextReviewAt && typeof userProblem.nextReviewAt === 'object' && 'toDate' in userProblem.nextReviewAt) {
                            return (userProblem.nextReviewAt as any).toDate().toLocaleDateString();
                          }
                          return 'Unknown';
                        })()
                      }</span>
                    </div>
                    
                    <div className="flex items-center space-x-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                      <span>Ease: {userProblem.easeFactor.toFixed(1)}</span>
                    </div>
                  </div>
                </div>
                
                <div className="ml-4 text-right">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    userProblem.status === 'solved' ? 'bg-green-100 text-green-800' :
                    userProblem.status === 'review' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {userProblem.status.charAt(0).toUpperCase() + userProblem.status.slice(1)}
                  </span>
                </div>
              </div>
              
              {/* Notes */}
              {userProblem.notes && (
                <div className="mb-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="flex items-start space-x-2">
                    <svg className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-1">Your Notes</p>
                      <p className="text-sm text-gray-600">{userProblem.notes}</p>
                    </div>
                  </div>
                </div>
              )}
              
              {/* Rating Buttons */}
              <div className="border-t border-gray-200 pt-4">
                <p className="text-sm font-medium text-gray-700 mb-3">How well did you remember this problem?</p>
                <div className="flex gap-3">
                  {[1, 2, 3, 4].map((rating) => {
                    const ratingInfo = getRatingLabel(rating);
                    return (
                      <button
                        key={rating}
                        onClick={() => handleReview(userProblem.id, rating)}
                        className={`flex-1 ${ratingInfo.bgColor} ${ratingInfo.textColor} ${ratingInfo.hoverBg} px-4 py-3 rounded-lg font-medium transition-all duration-200 hover:shadow-sm transform hover:-translate-y-0.5`}
                      >
                        <div className="flex flex-col items-center space-y-1">
                          <span className="text-lg font-bold">{rating}</span>
                          <span className="text-xs">{ratingInfo.label}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
} 