# AlumniHub — Alumni Community & Social Network (PWA)

A responsive, installable Progressive Web App built with **React**, **Tailwind CSS**, **Lucide Icons**, and **Firebase** (Auth, Cloud Firestore, Firebase Storage), with an automatic **Starter Demo Mode** fallback.

## Quick Start

1. Install dependencies & run the dev server:
   ```bash
   npm install
   npm run dev
   ```
2. Open the local URL shown by Vite. By default, **Starter Demo Mode** is active with pre-populated alumni profiles, pinned admin announcements, jobs, events, community lounge chat, and DMs (including cross-tab live sync).

## Connect Your Firebase Project

Open `src/firebaseConfig.js` and replace the placeholder values (`YOUR_API_KEY`, `YOUR_PROJECT_ID`, etc.) with your Firebase Web App credentials (or set `VITE_FIREBASE_*` environment variables).

1. Enable **Email/Password** and **Google** providers in **Firebase Console → Authentication**.
2. Create a **Cloud Firestore** database and deploy `firestore.rules`.
3. Enable **Firebase Storage** and deploy `storage.rules`.
4. Build for production:
   ```bash
   npm run build
   ```
