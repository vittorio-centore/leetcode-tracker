# 🚀 Quick Start Guide

Get the LeetCode Tracker running on your local machine in under 5 minutes!

## Prerequisites

- **Node.js 18+** - [Download here](https://nodejs.org/)
- **Git** - [Download here](https://git-scm.com/)
- **Code Editor** - VS Code recommended

## 🏃‍♂️ Quick Setup

### 1. Clone & Setup
```bash
git clone <your-repo-url>
cd leetcode-tracker
./scripts/dev-setup.sh
```

### 2. Choose Your Backend

#### Option A: Firebase (Recommended for beginners)
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable Authentication (Google/GitHub)
4. Create Firestore database
5. Copy config to `frontend/.env.local`

#### Option B: Supabase (SQL lovers)
1. Go to [Supabase](https://supabase.com/)
2. Create a new project
3. Run the SQL in `backend/supabase.sql`
4. Copy config to `frontend/.env.local`

*Note: This project is configured for Firebase by default. Supabase setup requires additional configuration.*

### 3. Start Development
```bash
cd frontend
npm run dev
```

Visit `http://localhost:3000` 🎉

## 📁 Project Structure

```
leetcode-tracker/
├── frontend/          # React SPA (Vite)
│   ├── src/          # Source code
│   ├── package.json  # Dependencies
│   └── vite.config.ts
├── backend/           # Backend configs
│   ├── firebase.json # Firebase setup
│   ├── supabase.sql  # Supabase schema
│   └── firestore.rules
├── docs/             # Documentation
├── scripts/          # Build scripts
└── README.md         # This file
```

## 🔧 Development Commands

```bash
# Frontend
cd frontend
npm run dev          # Start dev server
npm run build        # Build for production
npm run lint         # Run ESLint

# Backend (Firebase)
cd backend
firebase login        # Login to Firebase
firebase init         # Initialize project
firebase deploy       # Deploy to Firebase
```

## 🌟 Key Features to Build

1. **Auth System** - Google/GitHub login
2. **Problem Management** - Add/edit LeetCode problems
3. **Spaced Repetition** - Smart review scheduling
4. **Dashboard** - Progress tracking & analytics
5. **Reminders** - Daily email/push notifications

## 🚨 Common Issues

### "Module not found" errors
- Run `npm install` in the frontend directory
- Check that Node.js version is 18+

### Firebase connection issues
- Verify your `.env.local` credentials
- Check browser console for error messages
- Ensure backend services are enabled

### Build errors
- Clear `node_modules` and reinstall: `rm -rf node_modules && npm install`
- Check TypeScript errors: `npm run lint`

## 📚 Next Steps

1. **Read the docs**: Check `docs/ARCHITECTURE.md`
2. **Configure Firebase**: Set up Auth, Firestore, and Functions
3. **Start coding**: Begin with auth system
4. **Join community**: Share your progress!

## 🆘 Need Help?

- Check the [Architecture Docs](docs/ARCHITECTURE.md)
- Review the [README](README.md)
- Open an issue on GitHub
- Check browser console for errors

---

**Happy coding! 🎯** Build something amazing with spaced repetition! 