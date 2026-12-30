# Main Project — Frontend

React 19 + Vite 7 + Tailwind CSS v4 frontend starter template wired to the `main-project-backend` Spring Boot API with JWT authentication, protected routes, live backend/DB health status, and a sample CRUD dashboard.

## Prerequisites

- **Node.js 20+** (includes `npm`)
- **Backend running** on `http://localhost:8095` ([main-project-backend](https://github.com/harshavardhan3108/main-project-backend))

## Folder Structure

```text
frontend/
├── src/
│   ├── components/
│   │   ├── ConnectionBadge.jsx   # Live backend & database status bar
│   │   └── ProtectedRoute.jsx    # Guards authenticated pages
│   ├── context/
│   │   └── AuthContext.jsx       # Session state, /auth/me check, global 401 handler
│   ├── pages/
│   │   ├── LoginPage.jsx         # Login form + connection badge
│   │   ├── SignupPage.jsx        # Account registration form
│   │   └── DashboardPage.jsx     # DB stats, Swagger link, and Items CRUD
│   ├── services/
│   │   ├── api.js                # Fetch wrapper (Bearer JWT, timeouts, error handling)
│   │   └── storage.js            # localStorage session helpers
│   ├── constants.js              # API base URL & endpoint paths
│   ├── App.jsx                   # Routes
│   ├── index.css                 # Tailwind CSS v4 + button utilities
│   └── main.jsx
├── .env.example                  # Environment variable template
├── eslint.config.js
├── index.html
├── package.json
└── vite.config.js                # Dev server & /api reverse proxy to backend
```

## Setup Guide

### 1. Clone the repository

```powershell
git clone -b feature/initial-setup https://github.com/harshavardhan3108/main-project-frontend.git
cd main-project-frontend
```

### 2. Install dependencies

```powershell
npm install
```

### 3. Configure environment variables *(optional for local dev)*

By default, local development proxies all `/api/*` requests to `http://localhost:8095`. To customize it, copy `.env.example` to `.env`:

```powershell
Copy-Item .env.example .env
```

```env
# Local dev proxy target (default: http://localhost:8095)
VITE_PROXY_TARGET=http://localhost:8095

# Production backend base URL (set when building for deployment)
# VITE_API_URL=https://api.your-domain.com/api
```

### 4. Run the development server

```powershell
npm run dev
```

*(If port `5172` is already in use by another app, run `npx vite --port 5173` instead.)*

Open the URL printed in your terminal (default: `http://localhost:5172`).

## Other Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite dev server with HMR and `/api` proxy |
| `npm run build` | Build production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across `src/` |

## How Frontend Connects to Backend

- **Local Development:** `src/constants.js` sets `BASE_URL` to `/api`. Vite (`vite.config.js`) forwards `/api/*` to `http://localhost:8095/api/*`, avoiding CORS errors during development.
- **Production:** Set `VITE_API_URL` to your deployed backend URL (e.g., `https://api.example.com/api`) before running `npm run build`.
- **Authentication:** `src/services/api.js` automatically attaches `Authorization: Bearer <token>` to requests and clears the session (redirecting to `/login`) if the backend responds with `401`.
