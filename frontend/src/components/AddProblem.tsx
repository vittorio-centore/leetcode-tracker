import React, { useState, useEffect } from 'react';
import { FirebaseService } from '../lib/firebaseService';
import { ProblemCache } from '../lib/problemCache';
import { LeetCodeProblem, Problem } from '../types';

interface AddProblemProps {
  onProblemAdded: () => void;
  onCancel: () => void;
}

export function AddProblem({ onProblemAdded, onCancel }: AddProblemProps) {
  const [problemNumber, setProblemNumber] = useState('');
  const [cachedProblem, setCachedProblem] = useState<LeetCodeProblem | null>(null);
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form data (auto-filled from cache)
  const [formData, setFormData] = useState({
    difficulty: 'Medium' as 'Easy' | 'Medium' | 'Hard',
    notes: ''
  });

  // Auto-fill form when cached problem is found
  useEffect(() => {
    if (cachedProblem) {
      setFormData(prev => ({
        ...prev,
        difficulty: cachedProblem.difficulty
      }));
    }
  }, [cachedProblem]);

  const handleSearch = async () => {
    if (!problemNumber.trim()) {
      setError('Please enter a problem number');
      return;
    }

    const number = parseInt(problemNumber);
    if (isNaN(number) || number <= 0) {
      setError('Please enter a valid problem number');
      return;
    }

    setSearching(true);
    setError('');
    setHasSearched(true);
    
    try {
      const problem = await ProblemCache.getProblemById(number);
      if (problem) {
        setCachedProblem(problem);
        setError('');
      } else {
        setCachedProblem(null);
        setError(`Problem ${number} not found. Please check the number and try again.`);
      }
    } catch (err) {
      console.error('Error searching problem:', err);
      setError('Error searching for problem. Please try again.');
    } finally {
      setSearching(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!cachedProblem) {
      setError('Please search for a problem first');
      return;
    }

    try {
      setLoading(true);
      setIsSubmitting(true);
      setError('');

      // Create the problem object
      const problem: Problem = {
        id: cachedProblem.frontendId.toString(),
        title: cachedProblem.title,
        url: cachedProblem.url,
        difficulty: cachedProblem.difficulty,
        tags: cachedProblem.tags.map(tag => tag.name),
        createdAt: new Date()
      };

      // Add to problems collection first
      await FirebaseService.addProblem(problem);

      // Add to user problems collection
      const userProblemId = await FirebaseService.addUserProblem(problem.id, 'todo');

      // Add notes if provided
      if (formData.notes.trim()) {
        await FirebaseService.updateUserProblem(userProblemId, { notes: formData.notes.trim() });
      }

      // Reset form
      setProblemNumber('');
      setCachedProblem(null);
      setFormData({ difficulty: 'Medium', notes: '' });
      setHasSearched(false);
      setIsSubmitting(false);
      
      // Notify parent
      onProblemAdded();
      
    } catch (err) {
      console.error('Error adding problem:', err);
      setError('Failed to add problem. Please try again.');
      setIsSubmitting(false);
    } finally {
      setLoading(false);
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return 'bg-green-100 text-green-800 border-green-200';
      case 'Medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Hard': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="text-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Add New Problem</h1>
        <p className="text-lg text-gray-600">
          Add LeetCode problems to your spaced repetition queue
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Left Column: Search and Problem Details */}
        <div className="space-y-6">
          {/* Problem Search Form */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Search Problem</h2>
            
            <div className="space-y-4">
              <div>
                <label htmlFor="problemNumber" className="block text-sm font-medium text-gray-700 mb-2">
                  Problem Number
                </label>
                <div className="flex space-x-3">
                  <input
                    type="number"
                    id="problemNumber"
                    value={problemNumber}
                    onChange={(e) => setProblemNumber(e.target.value)}
                    placeholder="e.g., 1, 15, 560"
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200"
                    disabled={searching}
                  />
                  <button
                    type="button"
                    onClick={handleSearch}
                    disabled={searching || !problemNumber.trim()}
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                  >
                    {searching ? (
                      <div className="flex items-center">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Searching...
                      </div>
                    ) : (
                      'Search'
                    )}
                  </button>
                </div>
                <p className="mt-1 text-sm text-gray-500">
                  Enter the LeetCode problem number and click Search
                </p>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-center">
                    <svg className="w-5 h-5 text-red-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p className="text-red-800 text-sm">{error}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Problem Details Display */}
          {cachedProblem && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Problem Details</h2>
              
              <div className="space-y-4">
                {/* Problem Header */}
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-xl font-bold text-gray-900">
                        Problem {cachedProblem.frontendId}
                      </h3>
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold border ${getDifficultyColor(cachedProblem.difficulty)}`}>
                        {cachedProblem.difficulty}
                      </span>
                    </div>
                    <h4 className="text-lg font-medium text-gray-800 mb-3">
                      {cachedProblem.title}
                    </h4>
                    
                    {/* Tags */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      {cachedProblem.tags.map((tag, index) => (
                        <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full font-medium">
                          {tag.name}
                        </span>
                      ))}
                    </div>
                    
                    {/* URL */}
                    <a 
                      href={cachedProblem.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex items-center text-blue-600 hover:text-blue-800 font-medium transition-colors duration-200"
                    >
                      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                      Open on LeetCode
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Instructions */}
          {!cachedProblem && !hasSearched && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-blue-900 mb-2">How to Add Problems</h3>
              <p className="text-blue-700 mb-4">
                1. Enter a LeetCode problem number above<br/>
                2. Click "Search" to find the problem<br/>
                3. Review the details and add notes<br/>
                4. Click "Add to Queue" to start tracking
              </p>
              <p className="text-sm text-blue-600">
                The problem will be added to your spaced repetition queue for regular review.
              </p>
            </div>
          )}
        </div>

        {/* Right Column: Add Problem Form */}
        <div className="space-y-6">
          {/* Add Problem Form */}
          {cachedProblem && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Add to Your Queue</h2>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="difficulty" className="block text-sm font-medium text-gray-700 mb-2">
                    Difficulty Override (Optional)
                  </label>
                  <select
                    id="difficulty"
                    value={formData.difficulty}
                    onChange={(e) => setFormData(prev => ({ ...prev, difficulty: e.target.value as 'Easy' | 'Medium' | 'Hard' }))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200"
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                  <p className="mt-1 text-sm text-gray-500">
                    Override the default difficulty if needed
                  </p>
                </div>

                <div>
                  <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-2">
                    Notes (Optional)
                  </label>
                  <textarea
                    id="notes"
                    value={formData.notes}
                    onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                    placeholder="Add any notes, hints, or observations about this problem..."
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 resize-none"
                  />
                  <p className="mt-1 text-sm text-gray-500">
                    These notes will be shown during your review sessions
                  </p>
                </div>

                <div className="flex space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={onCancel}
                    className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors duration-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 shadow-sm hover:shadow-md"
                  >
                    {loading ? (
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                        Adding...
                      </div>
                    ) : (
                      'Add to Queue'
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Quick Stats */}
          {!cachedProblem && !isSubmitting && (
            <div className="bg-gray-50 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Tips</h3>
              <div className="space-y-3 text-sm text-gray-600">
                <div className="flex items-start space-x-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                  <p>Start with easy problems to build confidence</p>
                </div>
                <div className="flex items-start space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                  <p>Add detailed notes to help with future reviews</p>
                </div>
                <div className="flex items-start space-x-2">
                  <div className="w-2 h-2 bg-purple-500 rounded-full mt-2 flex-shrink-0"></div>
                  <p>Problems are automatically scheduled for spaced repetition</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
} 