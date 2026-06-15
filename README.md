# FlipFeed 🚀

A social media web app built with React + Firebase, deployed on Vercel.

---

## Tech Stack
- **Frontend:** React 18 + Vite
- **Database & Auth:** Firebase (Firestore + Authentication)
- **Hosting:** Vercel
- **Code:** GitHub

---

## Getting Started Locally

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/flipfeed.git
cd flipfeed
```

### 2. Install dependencies
```bash
npm install
```

### 3. Set up Firebase
1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create a new project (e.g. `flipfeed`)
3. Enable **Authentication** → Sign-in methods: **Email/Password** and **Google**
4. Create a **Firestore Database** (start in test mode for development)
5. Go to Project Settings → Your apps → Add a Web App
6. Copy your config values

### 4. Configure environment variables
```bash
cp .env.example .env
# Edit .env and fill in your Firebase values
```

### 5. Run locally
```bash
npm run dev
# Open http://localhost:5173
```

---

## Deploy to Vercel

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) and sign in with GitHub
3. Click **Add New Project** → import your `flipfeed` repo
4. Under **Environment Variables**, add all your `VITE_FIREBASE_*` keys
5. Click **Deploy** — done! Vercel auto-deploys on every GitHub push.

---

## Firestore Collections

| Collection | Description |
|------------|-------------|
| `users`    | User profiles (bio, XP, level, followers, following) |
| `posts`    | Feed posts (content, likes, commentCount, authorId) |

---

## Features (v1)
- ✅ Email/password registration & login
- ✅ Google Sign-In
- ✅ User profiles with bio, XP, and level
- ✅ Real-time feed with post creation
- ✅ Like posts (with Firestore updates)
- ✅ Share posts
- ✅ Protected routes
- ✅ XP awarded on posting

## Coming Next
- Comments on posts
- Leaderboard
- Follow/unfollow users
- Daily challenges
- Trending hashtags
