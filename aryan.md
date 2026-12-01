# Aryan's Contribution Report — Authentication, Guest Popups, Security & Onboarding in AskDev

> **Task Summary:** *"I handled guest popups, secure login/registration, password scrambling, 12 avatars, and login spam limits."* → **Hands off once the user is signed in.**

## 1. Overview & Ownership Boundary

In the **AskDev** developer Q&A and community platform, I owned the end-to-end pre-authentication and onboarding pipeline—everything a visitor experiences from their first guest interaction until they are securely signed in and handed off to the main app. My work lets unauthenticated guests browse content freely, triggers contextual sign-in popups on protected actions, secures registration and login with password scrambling and anti-spam limits, lets newcomers pick from 12 built-in avatars, and transitions cleanly into an authenticated session.

Once login or registration completes and session state is hydrated, my module hands control over to the rest of the application—unlocking interactive features in place, navigating to any pending destination, or routing administrators into the isolated admin console.

## 2. Guest Popups & Contextual Sign-In Prompts

AskDev uses a browse-first guest model: visitors can read threads, discussions, communities, tags, and profiles without hitting a login wall, while write or social actions require an account. Instead of forcing jarring redirects that break reading context, I implemented a global **Guest Popup (`AuthModal`)** driven by Zustand.

- **Modal State Store (`client/src/store/useAuthModalStore.js`):** `useAuthModalStore` manages `isOpen`, `mode` (`'login'` or `'register'`), a contextual `reason` banner, and an optional `redirectTo` path. Any component can invoke `openAuthModal({ mode, reason, redirectTo })` whenever a guest triggers a protected action.
- **Platform-Wide Triggers:** Guest popups are integrated across the UI:
  - **Navbar (`Navbar.jsx`) & Notification Bell (`NotificationBell.jsx`):** Clicking **Sign In** opens the modal directly; clicking **+ Create** as a guest opens it with `redirectTo: '/ask'`.
  - **Feed & Threads (`PostCard.jsx`, `PostMedia.jsx`, `QuestionDetail.jsx`, `QuestionsFeed.jsx`, `AskQuestion.jsx`):** Voting, poll voting, answering, commenting, bookmarking, reposting, following, and reporting all surface tailored prompts explaining why sign-in is needed.
  - **Communities & Profiles (`CommunitiesHub.jsx`, `CommunityDetail.jsx`, `UserProfile.jsx`, `BookmarksPage.jsx`, `NotificationsCenter.jsx`):** Joining communities or opening personal pages opens contextual sign-in/register prompts.
  - **Global Community Creation Guard (`App.jsx`):** A capture-phase listener intercepts *"Start a community"*, *"Create guild"*, and *"Propose new collective"* clicks when unauthenticated, prompting sign-in before launching the creation wizard.
- **Modal UX (`client/src/components/auth/AuthModal.jsx`):** Uses `role="dialog"` and `aria-modal="true"`, supports `Escape` and backdrop dismissal, toggles cleanly between **Sign In** and **Create Account**, resets errors and password inputs on open or tab switch, and provides a password visibility toggle.

For direct access, I also built standalone `/login` (`LoginPage.jsx`) and `/register` (`RegisterPage.jsx`) pages rendered in a distraction-free centered shell inside `App.jsx`.

## 3. Secure Login, Registration & Session Management

I implemented the Express auth routes and JWT middleware backing every account operation:

- **Hardened Registration (`POST /api/auth/register` in `server/routes/auth.js`):** Validates `name` (min 2 trimmed characters), `email` (trimmed, lowercased, regex-validated), `password` (min 6 characters), optional `bio` (max 300 characters), and `avatarUrl`. Duplicate emails (including MongoDB `11000` errors) return `409 Conflict`. Server-side registration strictly forces `role: 'user'` and `reputation: 1` to prevent privilege escalation.
- **Secure Login (`POST /api/auth/login` in `server/routes/auth.js`):** Lowercases email, explicitly loads `+passwordHash`, verifies credentials, and rejects suspended users (`user.isSuspended`) with `403 Forbidden` and any `suspendedReason`. Every response runs through `sanitizeUser()` to strip `passwordHash` and `__v`.
- **Stateless JWT Middleware (`server/middleware/auth.js`):** `getJwtSecret()` enforces a real `JWT_SECRET` (rejecting `'replace-with-strong-random-secret'`). `signToken(user)` issues `{ userId, role }` tokens expiring in 7 days (`expiresIn: '7d'`). `requireAuth`, `optionalAuth`, and `requireAdmin` validate Bearer tokens, verify database user existence, and block suspended accounts.
- **Client Interceptors (`client/src/api/axios.js` & `useAuthStore.js`):** Axios attaches `Authorization: Bearer <token>` from `localStorage` (`devask_token`) on outgoing requests and catches `401` responses on protected endpoints to clear the token and dispatch `'auth:unauthorized'`, logging the client out cleanly.

## 4. Password Scrambling & Credential Hygiene

Plaintext passwords are never stored or leaked anywhere in AskDev:

- **Salted Bcrypt Hashing:** On registration (`server/routes/auth.js`), passwords are scrambled using `bcryptjs` via `bcrypt.hash(String(password), 10)` (10 salt rounds) before saving `passwordHash`.
- **Hidden Schema Projection (`server/models/User.js`):** `passwordHash` carries `select: false`, preventing ordinary queries from returning hashes unless login explicitly opts in with `.select('+passwordHash')`.
- **Anti-Enumeration Verification:** Login checks credentials with `bcrypt.compare()` and returns an identical generic `401` (*"Invalid email or password"*) for both unknown emails and wrong passwords.
- **Safe Demo Seeding (`server/utils/authSeed.js`):** When `ENABLE_DEMO_AUTH === 'true'` outside production, `ensureSeededPasswords()` hashes demo account passwords with bcrypt (`10` rounds).

## 5. Twelve Built-In Avatars & XSS Validation

To give newcomers an expressive identity without requiring image uploads, I created **12 preset SVG avatars** with client selection and server sanitization:

- **12 Inline SVG Avatars (`client/src/lib/avatars.js`):** `PRESET_AVATARS` defines 12 custom avatars built via `svgUri(bg, accent, inner)` as UTF-8 `data:image/svg+xml;charset=utf-8,...` URIs for instant offline rendering: **Emerald Bot** (`askdev-bot`), **Indigo Owl** (`indigo-owl`), **Cyber Visor** (`cyber-visor`), **Amber Fox** (`amber-fox`), **Coral Cat** (`terminal-cat`), **Code Shell** (`mint-terminal`), **Astro Dev** (`violet-astro`), **Sky Panda** (`sky-panda`), **Pixel Spark** (`crimson-pixel`), **Solar Node** (`gold-orb`), **Teal Tux** (`teal-penguin`), and **Night Ninja** (`slate-ninja`).
- **Avatar Picker (`client/src/components/ui/AvatarPicker.jsx`):** Embedded in `RegisterPage.jsx` and `AuthModal.jsx`, it displays a 6-column grid (`grid-cols-6`), active selection rings, a preview header, and a **Shuffle** button powered by `getRandomPresetAvatar(value)` that avoids repeating the current avatar.
- **Backend Avatar Validation (`server/utils/avatar.js`):** `validateAvatarUrl()` caps length at `12000` characters, allows only `https://`, `/uploads/`, or `data:image/svg+xml` payloads, and blocks `<script`, `on*=` attributes, `javascript:`, and `<foreignObject` to prevent SVG XSS attacks.

## 6. Login Spam Limits & Abuse Protection

To protect auth endpoints against brute-force guessing and registration spam, I enforced rate limiting across server and client:

- **IP Rate Limiter (`server/middleware/rateLimiter.js`):** Built with `express-rate-limit`, `authLimiter` wraps `POST /api/auth/login` and `POST /api/auth/register` with a **15-minute window** (`windowMs: 15 * 60 * 1000`) capped at **30 requests per IP** (`1000` in `NODE_ENV === 'test'`). Exceeding the cap returns HTTP `429` with `RateLimit-*` headers and *"Too many authentication attempts from this IP, please try again after 15 minutes."* A companion `mutationLimiter` caps write endpoints at 100 requests per 15 minutes.
- **UI Submission Lock:** All login and registration forms guard against double-clicks using a `submitting` state lock.

## 7. Handoff Once the User Is Signed In

Once `login()` or `register()` succeeds in `useAuthStore.js`, my layer performs a clean handoff:

1. **Session & Notification Hydration:** Persists the JWT to `localStorage` (`devask_token`), updates Zustand `user` and `token`, and calls `fetchNotifications()` to hydrate the notification bell.
2. **Modal Closure & Feedback:** `AuthModal` closes (`closeAuthModal()`) and shows a confirmation toast (`Signed in as <name>` or `Welcome to AskDev, <name>!`).
3. **Role- & Route-Based Transition:** Admins (`role === 'admin'`) route to `/admin` inside `App.jsx`'s isolated `AdminDashboard` shell; guests with a pending `redirectTo` (like `/ask`) navigate there; and regular users stay in place with all authenticated capabilities unlocked.
