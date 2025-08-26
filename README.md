# LeetCode Tracker

A spaced-repetition learning app for LeetCode problems with intelligent scheduling and progress tracking.

## Features

### MVP
- 🔐 **Auth**: Google/GitHub OAuth with user profiles
- 📝 **Problem Management**: Add problems by URL/ID, set difficulty/tags, track status
- 🧠 **Spaced Repetition**: Smart scheduling (1d → 3d → 7d → 14d → 30d)
- 📊 **Dashboard**: Progress stats, difficulty breakdowns, streaks
- 📝 **Notes**: Quick notes per problem
- 🔔 **Reminders**: Daily digest emails/push notifications

### Phase 2
- 📥 **Auto-import**: Profile scraping
- 💡 **Hints Mode**: Hidden notes until reveal
- 📅 **Calendar View**: Monthly review schedule
- 📈 **Analytics**: Progress charts, weak topic identification
- 📱 **Mobile PWA**: Installable, offline-capable

## Tech Stack
- **Frontend**: React + TypeScript (Vite)
- **UI**: Tailwind CSS + shadcn/ui
- **Routing**: TanStack Router
- **State**: TanStack Query
- **Charts**: Recharts
- **Backend**: Firebase (Auth, Firestore, Cloud Functions)
- **Deployment**: Vercel/Netlify

## Project Structure

```
leetcode-tracker/
├── frontend/          # React SPA (Vite)
├── backend/           # Firebase config
├── docs/             # Documentation
└── scripts/          # Build/deployment scripts
```

## Getting Started

### Prerequisites
- Node.js 18+
- npm/yarn/pnpm
- Firebase account

### Quick Setup
1. Run the setup script: `./scripts/dev-setup.sh`
2. Follow the [Firebase Setup Guide](docs/FIREBASE_SETUP.md)
3. Start development: `cd frontend && npm run dev`

### Development
```bash
# Install dependencies
cd frontend && npm install

# Start dev server
npm run dev

# Build for production
npm run build
```

## Data Model

- **users**: uid, email, timezone, reminder preferences
- **problems**: id, title, url, difficulty, tags
- **user_problems**: status, last_solved, interval, ease, next_review, notes
- **events**: solve/review history for analytics

## Spaced Repetition Algorithm

Based on SM-2 variant:
- Start: 1 day interval, ease factor 2.3
- After review: adjust interval based on difficulty rating
- Automatically schedule next review date

## Roadmap

- [x] Project setup & structure
- [ ] Frontend skeleton (Vite + React)
- [ ] Auth & database setup
- [ ] Problem CRUD operations
- [ ] Spaced repetition scheduler
- [ ] Dashboard & analytics
- [ ] Reminder system
- [ ] Notes & search
- [ ] PWA & deployment

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT 