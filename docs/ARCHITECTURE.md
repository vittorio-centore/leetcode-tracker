# LeetCode Tracker Architecture

## Overview

The LeetCode Tracker is a spaced-repetition learning application designed to help users systematically review and master LeetCode problems. The application uses a modern web stack with a focus on performance, user experience, and scalability.

## System Architecture

### Frontend (React SPA)
- **Framework**: React 18 + TypeScript
- **Build Tool**: Vite
- **Routing**: TanStack Router
- **State Management**: TanStack Query (React Query)
- **UI Components**: Tailwind CSS + shadcn/ui
- **Charts**: Recharts
- **PWA**: Service Worker + Manifest

### Backend Options

#### Option 1: Firebase
- **Authentication**: Firebase Auth (Google/GitHub OAuth)
- **Database**: Firestore (NoSQL)
- **Functions**: Cloud Functions (Node.js)
- **Hosting**: Firebase Hosting
- **Push Notifications**: Firebase Cloud Messaging

#### Option 2: Supabase
- **Authentication**: Supabase Auth
- **Database**: PostgreSQL with Row Level Security
- **Functions**: Edge Functions
- **Hosting**: Vercel/Netlify
- **Scheduling**: pg_cron

*Note: This project is configured for Firebase by default.*

## Data Model

### Core Entities

#### Users
```typescript
interface User {
  id: string;
  email: string;
  timezone: string;
  preferredReminderHour: number;
  createdAt: Date;
  updatedAt: Date;
}
```

#### Problems
```typescript
interface Problem {
  id: string; // LeetCode ID (e.g., "560")
  title: string;
  url: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  tags: string[];
  createdAt: Date;
}
```

#### UserProblems
```typescript
interface UserProblem {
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
```

#### Events
```typescript
interface Event {
  id: string;
  userId: string;
  problemId: string;
  eventType: 'solve' | 'review' | 'skip';
  createdAt: Date;
}
```

## Spaced Repetition Algorithm

The application implements a modified SM-2 algorithm:

### Initial State
- **Interval**: 1 day
- **Ease Factor**: 2.3

### Rating Responses
1. **Again (1)**: Reset to 1 day, decrease ease factor by 0.2
2. **Hard (2)**: Increase interval by 20%
3. **Good (3)**: Multiply interval by ease factor
4. **Easy (4)**: Increase interval by 15% + ease factor, increase ease factor by 0.05

### Formula
```typescript
function calculateNextReview(rating: number, interval: number, ease: number) {
  switch (rating) {
    case 1: // Again
      return { interval: 1, ease: Math.max(1.3, ease - 0.2) };
    case 2: // Hard
      return { interval: Math.ceil(interval * 1.2), ease };
    case 3: // Good
      return { interval: Math.ceil(interval * ease), ease };
    case 4: // Easy
      return { 
        interval: Math.ceil(interval * (ease + 0.15)), 
        ease: ease + 0.05 
      };
  }
}
```

## Key Features Implementation

### 1. Problem Management
- **URL Parsing**: Extract LeetCode problem ID from URLs
- **Auto-fetching**: Retrieve problem details from LeetCode API
- **Tag Management**: Custom tagging system for organization

### 2. Review Scheduling
- **Daily Queue**: Problems due for review today
- **Overdue Tracking**: Problems past their review date
- **Smart Sorting**: Priority-based ordering

### 3. Progress Analytics
- **Difficulty Breakdown**: Count by Easy/Medium/Hard
- **Tag Heatmap**: Visual representation of topic coverage
- **Streak Tracking**: Consecutive days of activity
- **Time Series**: Reviews completed over time

### 4. Reminder System
- **Timezone Support**: User-specific reminder times
- **Daily Digest**: Summary of problems to review
- **Push Notifications**: Browser-based reminders
- **Email Fallback**: Traditional email notifications

## Security Considerations

### Authentication
- OAuth 2.0 with Google/GitHub
- JWT tokens for session management
- Secure token storage

### Data Privacy
- Row-level security (Supabase) or Firestore rules
- User data isolation
- No cross-user data access

### API Security
- Rate limiting
- Input validation
- SQL injection prevention

## Performance Optimizations

### Frontend
- Code splitting with React.lazy()
- Virtual scrolling for large problem lists
- Optimistic updates for better UX
- Service worker for offline support

### Backend
- Database indexing on frequently queried fields
- Pagination for large result sets
- Caching strategies
- Efficient queries with proper joins

## Deployment Strategy

### Development
- Local development with hot reload
- Environment-specific configurations
- Mock data for development

### Staging
- Preview deployments
- Integration testing
- Performance monitoring

### Production
- CDN for static assets
- Database backups
- Monitoring and alerting
- Graceful degradation

## Future Enhancements

### Phase 2 Features
- **Auto-import**: CSV upload and profile scraping
- **Hints System**: Progressive disclosure of solutions
- **Calendar View**: Monthly review schedule
- **Advanced Analytics**: Machine learning insights
- **Mobile App**: React Native or Flutter

### Scalability Considerations
- **Microservices**: Break down into smaller services
- **Caching Layer**: Redis for session and data caching
- **Load Balancing**: Distribute traffic across instances
- **Database Sharding**: Horizontal scaling for large datasets 