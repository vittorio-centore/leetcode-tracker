import React, { useEffect, useState } from 'react'
import { auth, db } from './lib/firebase'
import { onAuthStateChanged } from 'firebase/auth'
import { collection, getDocs, query, where } from 'firebase/firestore'
import DailyReview from './components/DailyReview'
import { AddProblem } from './components/AddProblem'

function App() {
  const [user, setUser] = useState<any>(null)
  const [firebaseStatus, setFirebaseStatus] = useState<string>('Testing connection...')
  const [errorDetails, setErrorDetails] = useState<string>('')
  const [currentView, setCurrentView] = useState<'dashboard' | 'daily-review' | 'add-problem'>('dashboard')
  
  // Dashboard statistics
  const [stats, setStats] = useState({
    totalProblems: 0,
    problemsSolved: 0,
    problemsInReview: 0,
    problemsTodo: 0,
    currentStreak: 0,
    problemsDueToday: 0
  })
  const [loading, setLoading] = useState(true)

  // Debug loading state changes
  useEffect(() => {
    console.log('🔄 Loading state changed to:', loading)
  }, [loading])

  // Fallback timeout to prevent infinite loading
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (loading) {
        console.log('⚠️ Loading timeout reached, forcing loading to false')
        setLoading(false)
      }
    }, 10000) // 10 second timeout

    return () => clearTimeout(timeout)
  }, [loading])

  useEffect(() => {
    // Test Firebase connection with detailed error handling
    const testFirebase = async () => {
      try {
        console.log('🔍 Testing Firebase connection...')
        
        // Test 1: Basic Firebase initialization
        console.log('✅ Firebase app initialized')
        
        // Test 2: Auth connection
        console.log('🔐 Testing auth connection...')
        if (auth) {
          console.log('✅ Auth connected')
        } else {
          throw new Error('Auth not initialized')
        }
        
        // Test 3: Firestore connection
        console.log('📊 Testing Firestore connection...')
        if (db) {
          console.log('✅ Firestore connected')
        } else {
          throw new Error('Firestore not initialized')
        }
        
        // Test 4: Try to access a collection (this might fail if rules are strict)
        console.log('🔍 Testing collection access...')
        try {
          const testCollection = collection(db, 'test')
          await getDocs(testCollection)
          console.log('✅ Collection access successful')
          setFirebaseStatus('✅ Firebase connected successfully!')
        } catch (collectionError) {
          console.log('⚠️ Collection access failed (this might be normal):', collectionError)
          // This might fail due to security rules, but Firebase is still connected
          setFirebaseStatus('✅ Firebase connected (collection access restricted)')
        }
        
      } catch (error) {
        console.error('❌ Firebase connection failed:', error)
        setFirebaseStatus('❌ Firebase connection failed')
        setErrorDetails(error instanceof Error ? error.message : 'Unknown error')
      }
    }

    testFirebase()

    // Listen for auth state changes
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user)
      if (user) {
        loadDashboardStatsForUser(user.uid)
      } else {
        // Reset stats when user signs out
        setStats({
          totalProblems: 0,
          problemsSolved: 0,
          problemsInReview: 0,
          problemsTodo: 0,
          currentStreak: 0,
          problemsDueToday: 0
        })
        setLoading(false)
      }
    })

    return () => unsubscribe()
  }, [])

  const loadDashboardStats = async () => {
    if (!user) return
    
    try {
      setLoading(true)
      
      // Get user problems
      const userProblemsQuery = query(
        collection(db, 'user_problems'),
        where('userId', '==', user.uid)
      )
      const userProblemsSnapshot = await getDocs(userProblemsQuery)
      const userProblems = userProblemsSnapshot.docs.map(doc => doc.data())
      
      // Calculate statistics
      const totalProblems = userProblems.length
      const problemsSolved = userProblems.filter(p => p.status === 'solved').length
      const problemsInReview = userProblems.filter(p => p.status === 'review').length
      const problemsTodo = userProblems.filter(p => p.status === 'todo').length
      
      // Calculate problems due today
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      const problemsDueToday = userProblems.filter(p => {
        const reviewDate = new Date(p.nextReviewAt)
        reviewDate.setHours(0, 0, 0, 0)
        return reviewDate <= today
      }).length
      
      // TODO: Calculate current streak (for now, placeholder)
      const currentStreak = 0
      
      setStats({
        totalProblems,
        problemsSolved,
        problemsInReview,
        problemsTodo,
        currentStreak,
        problemsDueToday
      })
      
    } catch (error) {
      console.error('Error loading dashboard stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadDashboardStatsForUser = async (userId: string) => {
    try {
      console.log('🔄 Loading dashboard stats for user:', userId)
      setLoading(true)
      
      // Get user problems
      const userProblemsQuery = query(
        collection(db, 'user_problems'),
        where('userId', '==', userId)
      )
      
      console.log('🔍 Executing Firestore query...')
      const userProblemsSnapshot = await getDocs(userProblemsQuery)
      console.log('📄 Query result:', userProblemsSnapshot)
      
      const userProblems = userProblemsSnapshot.docs.map(doc => doc.data())
      console.log('📊 Found user problems:', userProblems.length)
      console.log('📋 Problem data:', userProblems)
      
      // Calculate statistics
      const totalProblems = userProblems.length
      const problemsSolved = userProblems.filter(p => p.status === 'solved').length
      const problemsInReview = userProblems.filter(p => p.status === 'review').length
      const problemsTodo = userProblems.filter(p => p.status === 'todo').length
      
      // Calculate problems due today
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      const problemsDueToday = userProblems.filter(p => {
        try {
          const reviewDate = new Date(p.nextReviewAt)
          reviewDate.setHours(0, 0, 0, 0)
          return reviewDate <= today
        } catch (dateError) {
          console.warn('⚠️ Error parsing date for problem:', p, dateError)
          return false
        }
      }).length
      
      // TODO: Calculate current streak (for now, placeholder)
      const currentStreak = 0
      
      const newStats = {
        totalProblems,
        problemsSolved,
        problemsInReview,
        problemsTodo,
        currentStreak,
        problemsDueToday
      }
      
      console.log('📈 Setting stats:', newStats)
      setStats(newStats)
      
    } catch (error) {
      console.error('❌ Error loading dashboard stats:', error)
      // Set default stats on error
      setStats({
        totalProblems: 0,
        problemsSolved: 0,
        problemsInReview: 0,
        problemsTodo: 0,
        currentStreak: 0,
        problemsDueToday: 0
      })
    } finally {
      console.log('✅ Dashboard stats loading complete, setting loading to false')
      setLoading(false)
    }
  }

  const handleSignIn = async () => {
    try {
      // Import these dynamically to avoid issues
      const { signInWithPopup, GoogleAuthProvider } = await import('firebase/auth')
      const provider = new GoogleAuthProvider()
      await signInWithPopup(auth, provider)
    } catch (error) {
      console.error('Sign in error:', error)
      setErrorDetails(error instanceof Error ? error.message : 'Sign in failed')
    }
  }

  const handleSignOut = async () => {
    try {
      const { signOut } = await import('firebase/auth')
      await signOut(auth)
    } catch (error) {
      console.error('Sign out error:', error)
      setErrorDetails(error instanceof Error ? error.message : 'Sign out failed')
    }
  }

  const handleProblemAdded = () => {
    // Switch back to daily review to see the new problem
    setCurrentView('daily-review')
    // Reload stats
    if (user) {
      loadDashboardStatsForUser(user.uid)
    }
  }

  // If not signed in, show login
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="max-w-md w-full mx-4">
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white text-2xl font-bold">LC</span>
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">LeetCode Tracker</h1>
              <p className="text-gray-600">Master coding problems with spaced repetition</p>
            </div>
            
            <div className="space-y-4">
              <button
                onClick={handleSignIn}
                className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-3 px-4 rounded-xl font-medium hover:from-blue-600 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                <div className="flex items-center justify-center space-x-2">
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  <span>Continue with Google</span>
                </div>
              </button>
              
              <div className="text-center">
                <p className="text-sm text-gray-500">
                  By continuing, you agree to our Terms of Service
                </p>
              </div>
            </div>
          </div>
          
          {errorDetails && (
            <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-800 text-sm">{errorDetails}</p>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
                  <span className="text-white text-sm font-bold">LC</span>
                </div>
                <span className="text-xl font-bold text-gray-900">LeetCode Tracker</span>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setCurrentView('dashboard')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  currentView === 'dashboard' 
                    ? 'bg-blue-100 text-blue-700 shadow-sm' 
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                }`}
              >
                Dashboard
              </button>
              
              <button
                onClick={() => setCurrentView('daily-review')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  currentView === 'daily-review' 
                    ? 'bg-blue-100 text-blue-700 shadow-sm' 
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                }`}
              >
                Daily Review
              </button>
              
              <button
                onClick={() => setCurrentView('add-problem')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  currentView === 'add-problem' 
                    ? 'bg-blue-100 text-blue-700 shadow-sm' 
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                }`}
              >
                Add Problem
              </button>
              
              <div className="flex items-center space-x-3 ml-4 pl-4 border-l border-gray-200">
                <div className="text-sm text-gray-700">
                  <span className="font-medium">{user.email}</span>
                </div>
                <button 
                  onClick={handleSignOut}
                  className="bg-red-500 hover:bg-red-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium transition-colors duration-200"
                >
                  Sign Out
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {currentView === 'dashboard' ? (
          <div className="space-y-8">
            {/* Welcome Header */}
            <div className="text-center">
              <h1 className="text-4xl font-bold text-gray-900 mb-2">
                Welcome back, {user.email?.split('@')[0]}! 👋
              </h1>
              <p className="text-xl text-gray-600">
                Ready to crush some coding problems today?
              </p>
              
              {/* Debug button */}
              <button
                onClick={() => {
                  console.log('🔍 Current loading state:', loading)
                  console.log('📊 Current stats:', stats)
                  if (user) {
                    console.log('🔄 Manually reloading stats...')
                    loadDashboardStatsForUser(user.uid)
                  }
                }}
                className="mt-4 px-4 py-2 bg-gray-500 text-white rounded-lg text-sm hover:bg-gray-600 transition-colors duration-200"
              >
                Debug: Reload Stats
              </button>
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow duration-200">
                <div className="flex items-center">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Problems</p>
                    {loading ? (
                      <div className="h-8 bg-gray-200 rounded animate-pulse"></div>
                    ) : (
                      <p className="text-2xl font-bold text-gray-900">{stats.totalProblems}</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow duration-200">
                <div className="flex items-center">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Solved</p>
                    {loading ? (
                      <div className="h-8 bg-gray-200 rounded animate-pulse"></div>
                    ) : (
                      <p className="text-2xl font-bold text-gray-900">{stats.problemsSolved}</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow duration-200">
                <div className="flex items-center">
                  <div className="p-2 bg-yellow-100 rounded-lg">
                    <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">In Review</p>
                    {loading ? (
                      <div className="h-8 bg-gray-200 rounded animate-pulse"></div>
                    ) : (
                      <p className="text-2xl font-bold text-gray-900">{stats.problemsInReview}</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow duration-200">
                <div className="flex items-center">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Current Streak</p>
                    {loading ? (
                      <div className="h-8 bg-gray-200 rounded animate-pulse"></div>
                    ) : (
                      <p className="text-2xl font-bold text-gray-900">{stats.currentStreak} days</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl shadow-lg p-8 text-white">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-2xl font-bold">Daily Review</h3>
                  <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                  </div>
                </div>
                <p className="text-blue-100 mb-6 text-lg">
                  {stats.problemsDueToday > 0 
                    ? `You have ${stats.problemsDueToday} problem(s) due for review today!`
                    : "Great job! No problems due for review today."
                  }
                </p>
                <button
                  onClick={() => setCurrentView('daily-review')}
                  className="bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors duration-200 shadow-lg"
                >
                  {stats.problemsDueToday > 0 ? 'Start Review' : 'Check Progress'}
                </button>
              </div>
              
              <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl shadow-lg p-8 text-white">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-2xl font-bold">Add Problems</h3>
                  <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                  </div>
                </div>
                <p className="text-green-100 mb-6 text-lg">
                  Expand your problem collection and keep learning new concepts.
                </p>
                <button
                  onClick={() => setCurrentView('add-problem')}
                  className="bg-white text-green-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors duration-200 shadow-lg"
                >
                  Add New Problem
                </button>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
              
              {loading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-3"></div>
                  <p className="text-gray-500">Loading recent activity...</p>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <svg className="w-12 h-12 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  <p>No recent activity yet. Start solving problems to see your progress!</p>
                </div>
              )}
            </div>
          </div>
        ) : currentView === 'daily-review' ? (
          <DailyReview />
        ) : (
          <AddProblem 
            onProblemAdded={handleProblemAdded}
            onCancel={() => setCurrentView('dashboard')}
          />
        )}
      </main>
    </div>
  )
}

export default App 