<div align="center">

# DataSmart — Frontend

**React 19 · Vite · Tailwind CSS v4 · PWA**

The official DataSmart web app — a Progressive Web App for buying data, airtime, and cable subscriptions in Nigeria, with a built-in Reseller Portal and Developer Documentation page.

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite)](https://vitejs.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-38BDF8?logo=tailwindcss)](https://tailwindcss.com)
[![PWA](https://img.shields.io/badge/PWA-Ready-5A0FC8?logo=pwa)](https://web.dev/progressive-web-apps/)

</div>

---

## Table of Contents

1. [Overview](#overview)
2. [Tech Stack](#tech-stack)
3. [Project Structure](#project-structure)
4. [Environment Variables](#environment-variables)
5. [Getting Started](#getting-started)
6. [Pages & Routes](#pages--routes)
7. [Auth System](#auth-system)
8. [Context Providers](#context-providers)
9. [API Layer](#api-layer)
10. [PWA Features](#pwa-features)
11. [Reseller Portal](#reseller-portal)
12. [Developer Docs Page](#developer-docs-page)
13. [Build & Deployment](#build--deployment)

---

## Overview

DataSmart frontend is a feature-complete VTU (Virtual Top-Up) web application built with React 19. It supports two distinct user flows on the same codebase:

| User Type | Entry Point | Auth |
|---|---|---|
| **End User** | `/login` → `/app` | JWT stored in memory + localStorage |
| **Reseller** | `/reseller` → `/reseller/dashboard` | Separate `ResellerAuthContext`, JWT in localStorage |

All code-split bundles are lazy-loaded. Critical path pages (Login, Signup, Landing) are eagerly imported. The app supports full PWA capabilities: offline mode, push notifications, background sync, and installability.

---

## Tech Stack

| Category | Library / Tool |
|---|---|
| Framework | React 19 |
| Build Tool | Vite 7 |
| Styling | Tailwind CSS v4 (via `@tailwindcss/vite`) |
| Routing | React Router v7 |
| HTTP | Axios (user app) · Fetch API (reseller) |
| Animation | Framer Motion |
| 3D / Effects | Three.js + `@react-three/fiber` + `@react-three/drei` |
| Icons | Lucide React + React Icons |
| SEO | `react-helmet-async` |
| PWA | Custom Service Worker + `PWAContext` |
| Type hints | TypeScript (`.tsx` files where used) |

---

## Project Structure

```
src/
├── main.jsx                    # Entry — hydrates or renders App
├── App.jsx                     # Root — wraps all global providers
├── global.css                  # Global styles
│
├── routes/
│   └── routes.jsx              # All route definitions (lazy + eager)
│
├── pages/
│   ├── galaxy.jsx              # Landing page (/)
│   ├── login.jsx               # /login
│   ├── signup.jsx              # /accounts/create
│   ├── ForgotPassword.jsx      # /password-reset
│   ├── dashboard.jsx           # /app  (private)
│   ├── BuyDataForm.jsx         # /data  (private)
│   ├── airtime.jsx             # /airtime  (private)
│   ├── cable.jsx               # /cable  (private)
│   ├── history.jsx             # /history  (private)
│   ├── profile.jsx             # /profile  (private)
│   ├── analytics.jsx           # /analytics  (private)
│   ├── autoBuy.jsx             # /auto-schedule  (private)
│   ├── refferal.tsx            # /refferal  (private)
│   ├── notifications.jsx       # /notifications  (private)
│   ├── NotificationPreferences.jsx
│   ├── paystackForm.jsx        # /paystack  (private)
│   ├── accountCreation.jsx     # /account/generate  (private)
│   ├── pinUpdate.jsx           # /pin/update  (private)
│   ├── support.jsx             # /support  (private)
│   ├── contact.jsx             # /contacts  (private)
│   ├── PricingPage.jsx         # /pricing  (public)
│   ├── ResellerPage.jsx        # /reseller  (public, marketing)
│   ├── ResellerDashboard.jsx   # /reseller/dashboard  (reseller auth)
│   ├── DeveloperDocs.jsx       # /developers or /docs  (public)
│   ├── admin.jsx               # /admin  (admin only)
│   ├── AdminAnalytics.jsx      # /admin/analytics
│   ├── NotificationCenter.jsx  # /admin/notifications
│   ├── PrivacyPolicy.jsx       # /privacy
│   ├── TermsOfService.jsx      # /terms
│   ├── RefundPolicy.jsx        # /refund
│   └── NotFound.jsx            # * (404)
│
├── context/
│   ├── authContext.jsx         # Global user auth state
│   ├── ResellerAuthContext.jsx # Reseller-only auth state
│   ├── ThemeContext.jsx        # Dark / light mode
│   ├── ToastContext.jsx        # Global toast notifications
│   ├── PWAContext.jsx          # Service worker + push + install prompt
│   ├── privateRoute.jsx        # Role-based route guard
│   └── authEvents.js           # Cross-module logout event bus
│
├── api/
│   ├── utilities.jsx           # Axios instance + token helpers for user app
│   ├── resellerApi.js          # Fetch-based client for reseller dashboard
│   ├── analyticsApi.js         # Analytics endpoint calls
│   └── notificationCenterApi.js
│
├── components/
│   └── pwa/
│       ├── NetworkBanner.jsx       # Offline/online indicator
│       ├── UpdateBanner.jsx        # New SW version prompt
│       ├── InstallPrompt.jsx       # "Add to Home Screen" prompt
│       ├── NotificationPrompt.jsx  # Push notification opt-in
│       └── BackgroundSyncListener.jsx
│
└── admin/
    └── modelDetail.jsx         # /admin/:model — generic CRUD view
```

---

## Environment Variables

Create a `.env` file in the project root:

```env
# Backend API base URL — no trailing slash
VITE_API_URL=https://datasmart.com.ng

# Paystack public key (used on /paystack funding page)
TOKEN_PAYSTACK_PUBLIC_KEY=pk_live_your_key_here
```

> For local development, set `VITE_API_URL=http://localhost:5000` and make sure the backend is running.

---

## Getting Started

```bash
# 1. Clone and install
git clone https://github.com/your-org/datasmart-frontend.git
cd datasmart-frontend
npm install

# 2. Set environment variables
cp .env.example .env
# Fill in VITE_API_URL and TOKEN_PAYSTACK_PUBLIC_KEY

# 3. Start dev server
npm run dev
# → http://localhost:5173

# 4. Build for production
npm run build
# Runs vite build then scripts/prerender.mjs (SEO prerendering)

# 5. Preview production build locally
npm run preview
```

---

## Pages & Routes

### Public Routes (no auth required)

| Path | Page | Description |
|---|---|---|
| `/` | `galaxy.jsx` | Landing page with 3D galaxy effect |
| `/login` | `login.jsx` | User login |
| `/accounts/create` | `signup.jsx` | New user registration |
| `/password-reset` | `ForgotPassword.jsx` | OTP-based password reset flow |
| `/pricing` | `PricingPage.jsx` | Pricing tiers |
| `/reseller` | `ResellerPage.jsx` | Reseller marketing page |
| `/developers` or `/docs` | `DeveloperDocs.jsx` | Full API documentation |
| `/privacy` | `PrivacyPolicy.jsx` | Privacy policy |
| `/terms` | `TermsOfService.jsx` | Terms of service |
| `/refund` | `RefundPolicy.jsx` | Refund policy |
| `*` | `NotFound.jsx` | 404 page |

### Private Routes (user or admin role required)

| Path | Page | Description |
|---|---|---|
| `/app` | `dashboard.jsx` | Main dashboard — balance, quick actions |
| `/data` | `BuyDataForm.jsx` | Browse & buy data plans |
| `/airtime` | `airtime.jsx` | Buy airtime |
| `/cable` | `cable.jsx` | Cable TV subscription |
| `/history` | `history.jsx` | Transaction history |
| `/analytics` | `analytics.jsx` | Spend analytics & charts |
| `/profile` | `profile.jsx` | User profile & settings |
| `/refferal` | `refferal.tsx` | Referral program & earnings |
| `/auto-schedule` | `autoBuy.jsx` | Auto-recurring purchases |
| `/account/generate` | `accountCreation.jsx` | Generate virtual account |
| `/paystack` | `paystackForm.jsx` | Fund wallet via Paystack |
| `/notifications` | `notifications.jsx` | Notification inbox |
| `/notifications/preferences` | `NotificationPreferences.jsx` | Notification settings |
| `/pin/update` | `pinUpdate.jsx` | Change transaction PIN |
| `/support` | `support.jsx` | Help & support |
| `/contacts` | `contact.jsx` | Contact page |

### Admin-only Routes

| Path | Page |
|---|---|
| `/admin` | `admin.jsx` — overview panel |
| `/admin/:model` | `modelDetail.jsx` — CRUD for any model |
| `/admin/notifications` | `NotificationCenter.jsx` |
| `/admin/analytics` | `AdminAnalytics.jsx` |

### Reseller Portal

| Path | Page | Auth |
|---|---|---|
| `/reseller` | `ResellerPage.jsx` | Public (marketing) |
| `/reseller/dashboard` | `ResellerDashboard.jsx` | `ResellerAuthContext` JWT |

---

## Auth System

### User Auth (`authContext.jsx`)

State lives in `AuthProvider`, which wraps the entire app.

```jsx
// Reading auth state anywhere in the app
import { useAuth } from "../context/authContext.jsx";

const { user, token, login, logout, isAuthenticated } = useAuth();
```

**Token storage:** The JWT returned from `POST /login` is stored:
- In **memory** (`memoryToken` variable) — fastest access, cleared on tab close
- In **`localStorage`** (`datasmart_token`) — survives page refresh

**Axios instance** (`api/utilities.jsx`) auto-attaches the token:
```js
// Interceptor adds Authorization header to every request
Authorization: Bearer <token>
```

On `401` responses, the interceptor fires a `logout` event via `authEvents.js`, clearing the token and redirecting to `/login`.

### Route Protection (`privateRoute.jsx`)

```jsx
// Only renders <Dashboard /> if user has role "user" or "admin"
<Route path="/app" element={
  <PrivateRoute element={<Dashboard />} allowedRoles={["user", "admin"]} />
} />
```

Unauthenticated users are redirected to `/login`. Wrong role gets a 403 page.

### Reseller Auth (`ResellerAuthContext.jsx`)

Completely separate context, only mounted on `/reseller/dashboard`. The reseller JWT is stored in `localStorage` under `ps_reseller_session` and sent as `Authorization: Bearer <token>` on all `/api/reseller/dash/*` calls.

---

## Context Providers

All global providers are stacked in `App.jsx` in this order (inner → outer = higher priority):

```
ThemeProvider
  └── AuthProvider
        └── ToastProvider
              └── PWAProvider
                    └── [PWA overlay components]
                    └── MyRoute (router)
```

### ThemeContext
Manages `dark` / `light` mode. Persists to `localStorage`. Use:
```js
const { theme, toggleTheme } = useTheme();
```

### ToastContext
Global toast notifications. Use:
```js
const { showToast } = useToast();
showToast("Data purchased successfully!", "success");
showToast("Insufficient balance", "error");
```

### PWAContext
Manages the Service Worker lifecycle, push notification subscription, install prompt, and background sync. Internally calls `useServiceWorker()`. Do not register a service worker manually — it's handled here.

---

## API Layer

### User App — Axios (`api/utilities.jsx`)

```js
import axiosInstance, { setAuthToken, getAuthToken } from "../api/utilities.jsx";

// After login, store the token
setAuthToken(response.data.token);

// Make an authenticated request (token auto-attached by interceptor)
const res = await axiosInstance.get("/api/dataplan");
const plans = res.data.data; // Array of data plans with serviceID
```

### Reseller Dashboard — Fetch (`api/resellerApi.js`)

```js
import { authFetch, saveSession, clearSession } from "../api/resellerApi.js";

// After reseller login
saveSession({ token: data.token, reseller: data.reseller });

// Authenticated fetch (token auto-attached)
const { data, error } = await authFetch("/api/reseller/dash/balance");
```

All `authFetch` calls return `{ data, error }` — they never throw. On `401`, the session is cleared and the user is redirected to `/reseller`.

---

## PWA Features

DataSmart is a fully installable Progressive Web App.

| Feature | Component | Behaviour |
|---|---|---|
| **Offline mode** | `NetworkBanner.jsx` | Shows a banner when the device goes offline |
| **Update prompt** | `UpdateBanner.jsx` | Detects new service worker and prompts user to refresh |
| **Install prompt** | `InstallPrompt.jsx` | Captures `beforeinstallprompt` and shows a custom "Add to Home Screen" button |
| **Push notifications** | `NotificationPrompt.jsx` | Requests push permission and subscribes the user |
| **Background sync** | `BackgroundSyncListener.jsx` | Re-queues failed purchases when the connection returns |

> **Note:** Service worker registration happens inside `PWAContext` only. Do not add a second registration in `main.jsx` or anywhere else — dual registration breaks push subscriptions.

---

## Reseller Portal

The reseller portal lives entirely under `/reseller/dashboard` and uses its own auth context (`ResellerAuthContext`). It does not share state with the user app.

**Features:**
- Wallet balance display
- Browse data, airtime, and cable plans
- Purchase data/airtime/cable on behalf of customers
- Transaction history with filters
- Pricing/markup configuration
- API key management (view prefix, rotate key)
- Dashboard analytics (30-day volume, profit, status breakdown)

**Auth flow:**
1. Reseller visits `/reseller` → clicks "Access Dashboard" → `/reseller/dashboard`
2. `ResellerAuthContext` checks `localStorage` for a saved session
3. If none, the login form is shown inline
4. On successful login, `saveSession({ token, reseller })` is called
5. All subsequent API calls use `authFetch` with the stored token

---

## Developer Docs Page

**Route:** `/developers` or `/docs`

This is a public-facing page that renders the full DataSmart API documentation for reseller integrations. It covers:

- Getting API keys
- HMAC request signing (step-by-step with code examples)
- All `/v1/*` endpoints with request/response examples
- `serviceId` explanation — how to fetch plans and use the ID
- SDK usage
- Error codes and transaction statuses
- Idempotency guide

No authentication required — any developer can access this page.

---

## Build & Deployment

### Build

```bash
npm run build
```

This runs two steps:
1. `vite build` — compiles and bundles all code into `dist/`
2. `node scripts/prerender.mjs` — prerenders key pages to static HTML for SEO

The entry point (`main.jsx`) uses `hydrateRoot` when static HTML is already present (prerendered), and `createRoot` otherwise — so Google can index the pages without needing to run JavaScript.

### Deployment (Vercel / Netlify / any static host)

```bash
npx vercel --prod
```

Set environment variables in your host dashboard. The build output is in `dist/`.

**Vite config** uses `@tailwindcss/vite` and `@vitejs/plugin-react` — no PostCSS config needed for Tailwind v4.

### Linting

```bash
npm run lint
```

Uses ESLint with `eslint-plugin-react-hooks` and `eslint-plugin-react-refresh`.
