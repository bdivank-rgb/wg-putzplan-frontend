# WG Putzplan – Frontend

React frontend for **WG Putzplan**, a fair cleaning rotation for shared flats (WGs).

🔗 **Live app:** https://wg-putzplan-frontend.vercel.app
⚙️ **Backend repo (Spring Boot):** https://github.com/bdivank-rgb/wg-putzplan

## Screenshots

| This week | Rotation |
|---|---|
| ![This week](docs/this-week.png) | ![Rotation](docs/rotation.png) |

## Features
- **Onboarding:** create a WG or join with an invite link / code
- **This week:** your chores ("Your turn") and the whole WG at a glance, tick chores off
- **Rotation:** the next 4 weeks, filter "only my chores", **edit a week** manually
- **Stats:** done / open chores per person
- **My WG:** invite link, flatmates, chores, rename yourself or leave the WG
- **English / German**, works on desktop and mobile

## Tech stack
- **React 19 + TypeScript**, built with **Vite**
- **Tailwind CSS v4** for styling
- **React Router** for pages, **react-i18next** for EN/DE
- Deployed on **Vercel**

## How it was built
The frontend was **created with AI (Claude Code)** – including the UI and the connection
to the backend API. My focus is the **backend** (Spring Boot, see the backend repo),
which I built myself.

My part on the frontend side:
- deciding the features, screens and user flows (e.g. "Edit week" came from a real need in my WG)
- choosing the design and reviewing the result
- testing it with real users (my flatmates) and reporting the bugs that came up

## Project structure
```
src/
├── api.ts          # all calls to the backend in one place
├── pages/          # This week, Rotation, Stats, My WG, onboarding pages
├── components/     # reusable UI parts (cards, avatars, profile sheet …)
├── i18n/           # English and German texts
└── storage.ts      # remembers WG and person in the browser (localStorage)
```

## Run locally
Requirements: Node.js, and the backend running on `http://localhost:8080`

```bash
npm install
npm run dev
```
Open `http://localhost:5173`.

**Backend URL:** set `VITE_API_URL` in a `.env` file.
- empty (`VITE_API_URL=`) → requests go through the Vite dev proxy to `localhost:8080`
- in production (Vercel) → the URL of the deployed backend

## Known limitations
- No login yet – the WG and person are remembered in the browser, so a second device
  needs to join again
