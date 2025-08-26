# 🔥 Firebase Setup Guide

Complete guide to set up Firebase for your LeetCode Tracker project.

## Prerequisites

- Google account
- Node.js 18+ installed
- Firebase CLI installed (`npm install -g firebase-tools`)

## 🚀 Quick Setup

### 1. Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a project"
3. Enter project name: `leetcode-tracker-[your-name]`
4. Enable Google Analytics (optional)
5. Click "Create project"

### 2. Enable Authentication

1. In Firebase Console, go to **Authentication** → **Sign-in method**
2. Enable **Google** provider
3. Enable **GitHub** provider (optional)
4. Add your domain to authorized domains

### 3. Create Firestore Database

1. Go to **Firestore Database** → **Create database**
2. Choose **Start in test mode** (we'll secure it later)
3. Select location closest to your users
4. Click "Done"

### 4. Enable Cloud Functions

1. Go to **Functions** → **Get started**
2. Choose **Blaze** plan (pay-as-you-go, very cheap)
3. Select Node.js 18 runtime
4. Click "Create function"

### 5. Get Configuration

1. Go to **Project Settings** (gear icon)
2. Scroll to **Your apps** section
3. Click **Web** icon (`</>`)
4. Register app with name: `leetcode-tracker-web`
5. Copy the config object

### 6. Update Environment Variables

Copy your Firebase config to `frontend/.env.local`:

```bash
VITE_FIREBASE_API_KEY=your_api_key_here
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

## 🔧 Firebase CLI Setup

### 1. Login to Firebase

```bash
firebase login
```

### 2. Initialize Project

```bash
cd backend
firebase init
```

Select these options:
- **Firestore**: Yes
- **Functions**: Yes  
- **Hosting**: Yes
- **Use existing project**: Yes (select your project)

### 3. Deploy Security Rules

```bash
firebase deploy --only firestore:rules
```

### 4. Deploy Functions

```bash
firebase deploy --only functions
```

## 📊 Database Structure

Your Firestore will have these collections:

### `users`
```typescript
{
  uid: string,
  email: string,
  timezone: string,
  preferredReminderHour: number,
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

### `problems`
```typescript
{
  id: string, // LeetCode ID
  title: string,
  url: string,
  difficulty: 'Easy' | 'Medium' | 'Hard',
  tags: string[],
  createdAt: Timestamp
}
```

### `user_problems`
```typescript
{
  id: string,
  userId: string,
  problemId: string,
  status: 'todo' | 'solved' | 'review',
  lastSolvedAt?: Timestamp,
  intervalDays: number,
  easeFactor: number,
  nextReviewAt: Timestamp,
  notes?: string,
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

### `events`
```typescript
{
  id: string,
  userId: string,
  problemId: string,
  eventType: 'solve' | 'review' | 'skip',
  createdAt: Timestamp
}
```

## 🔒 Security Rules

The project includes pre-configured Firestore security rules:

- Users can only access their own data
- Problems are public (read-only)
- User problems are private per user
- Events are private per user

## 🚀 Deployment

### 1. Build Frontend

```bash
cd frontend
npm run build
```

### 2. Deploy Everything

```bash
cd backend
firebase deploy
```

Your app will be available at: `https://your-project-id.web.app`

## 💰 Pricing

Firebase has a generous free tier:

- **Authentication**: 10,000 users/month
- **Firestore**: 1GB storage, 50,000 reads/day, 20,000 writes/day
- **Functions**: 2 million invocations/month
- **Hosting**: 10GB storage, 360MB/day transfer

Most personal projects stay within free limits!

## 🆘 Troubleshooting

### Common Issues

1. **"Permission denied" errors**
   - Check Firestore security rules
   - Ensure user is authenticated

2. **Functions not deploying**
   - Check Node.js version (18+ required)
   - Verify billing is enabled

3. **Authentication not working**
   - Check authorized domains
   - Verify OAuth providers are enabled

### Getting Help

- [Firebase Documentation](https://firebase.google.com/docs)
- [Firebase Community](https://firebase.google.com/community)
- [Stack Overflow](https://stackoverflow.com/questions/tagged/firebase)

## 🎯 Next Steps

1. **Test Authentication**: Try logging in with Google
2. **Add Sample Data**: Create a few test problems
3. **Test Functions**: Verify daily reminders work
4. **Customize**: Modify rules and functions as needed

---

**Happy coding! 🔥** Your Firebase backend is ready to power your LeetCode Tracker! 