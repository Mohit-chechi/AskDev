# AskDev — Developer Q&A & Community Platform

AskDev is a full-stack MERN developer Q&A and Reddit-style community discussion platform. It supports JWT authentication, multi-format posts (questions, discussions, code snippets, media uploads, polls), public developer communities, bookmarks, user profiles, notifications, and an admin moderation dashboard.

---

## Features

- **JWT Authentication, Popup Sign-In & Role Isolation**:
  - Global centered **Sign-In / Create Account Popup Modal** triggered seamlessly when guests click protected actions (vote, save, comment, answer, report, join community, `+ Create`), plus clean standalone `/login` and `/register` pages without app sidebars or exposed demo passwords.
  - Curated **Multi-Avatar Selector** (`12` SVG presets) available during registration and inside **Edit Profile** (`POST /api/auth/register`, `PATCH /api/users/me`).
  - Account registration always assigns the `user` role; suspended accounts (`isSuspended`) are blocked with `403`.
  - Requires `JWT_SECRET` in `server/.env` (server fails fast if unconfigured).
  - Seeded demo password initialization (`NODE_ENV !== 'production'` + `ENABLE_DEMO_AUTH=true`) is gated off for production deployments.
- **Main Feed, Popular Discussions & Search (`/`, `/discussions`)**:
  - Discover / Following feeds with multi-sort (`latest`, `votes`, `trending`, `unanswered`), media filters, URL-synced keyword search, and tag filtering (`?search=`, `?tag=`).
  - Rich post creation supporting Markdown text, syntax-highlighted code snippets, image/video/GIF attachments (`POST /api/upload`), polls, and posting into a selected community.
- **Question / Thread Detail (`/questions/:slug`, `/ask`)**:
  - Post media, polls, code copy, upvote/downvote (`PUT /api/votes`), accepted answers (`POST /api/answers/:id/accept`), post and answer comments, poll voting, owner edit/delete, bookmarks, and report modal (`POST /api/flags`).
- **Public Communities (`/explore`, `/communities`, `/communities/:slug`)**:
  - Public communities only (`type: 'public'`), enforced in both the UI wizard and `POST /api/communities`.
  - Community search, sorting, post-type tabs, inline community post composer, and persistent Join/Leave (`POST/DELETE /api/communities/:slug/join`).
- **Bookmarks, Notifications & Profiles (`/bookmarks`, `/notifications`, `/profile`, `/users/:id`)**:
  - Saved posts view (`GET /api/questions?bookmarked=true`), follow/unfollow, Edit Profile (`PATCH /api/users/me` for name and bio), and notifications resolving directly to target post slugs (`refSlug`).
- **Isolated Admin Operations Console (`/admin`)**:
  - Server-protected by `requireAuth` + `requireAdmin` (`role === 'admin'`).
  - **Restricted Shell & Route Lock**: Signing in as an admin routes directly to `/admin` in a standalone obsidian-slate Admin Console (`AdminLayout`) with zero community navbar/sidebar and redirects regular community routes back to `/admin` until sign-out.
  - **Overview & Charts**: Date-range switch (`7d`/`30d`/`90d`), KPI cards with period deltas, interactive daily activity & signups SVG line chart, 24-hour IST peak activity bar chart, post-type donut breakdown, trending topics, top contributors, and CSV/JSON analytics export (`GET /api/admin/analytics`).
  - **Moderation & Inspection Drawer**: Searchable paginated posts (`GET /api/admin/questions`), report triage (`GET /api/admin/flags`, `PATCH /api/admin/flags/:id`), and inline `AdminInspectDrawer` (`GET /api/admin/questions/:id`) to view full content/media/reports without leaving `/admin`.
  - **Users, Communities & Audit Log**: Filterable user governance directory with moderator role toggle (`PATCH /api/admin/users/:id/role`) and account suspension/restoration (`PATCH /api/admin/users/:id/status`), community summary (`GET /api/admin/communities`), and immutable admin `AuditLog` timeline (`GET /api/admin/audit-logs`).

---

## Tech Stack

- **Frontend**: React, Vite, React Router, Tailwind CSS, Zustand (`useAuthStore`), Axios, `react-markdown`, `remark-gfm`, `rehype-highlight`, Lucide React
- **Backend**: Node.js (ES Modules), Express.js, MongoDB + Mongoose ODM, `bcryptjs`, `jsonwebtoken`, Helmet, CORS, Multer uploads

---

## Setup Instructions

### Prerequisites
- **Node.js**: v18+
- **MongoDB**: Local MongoDB on port `27017` or a MongoDB Atlas connection URI

### 1. Backend Setup

1. Navigate to the `server` directory and install dependencies:
   ```bash
   cd server
   npm install
   ```

2. Create `server/.env` from [`server/.env.example`](file:///c:/Users/chech/OneDrive/Desktop/BEE-PROJECT/server/.env.example):
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/devask
   JWT_SECRET=<your-long-random-secret>
   ENABLE_DEMO_AUTH=false
   CLIENT_URL=http://localhost:5173
   NODE_ENV=development
   ```
   - `JWT_SECRET` is mandatory; replace it with a strong random secret before starting the server.
   - Set `ENABLE_DEMO_AUTH=true` in local `development` only if you want startup to initialize seeded demo passwords (`Demo@1234` by default). Keep `ENABLE_DEMO_AUTH=false` in production.
   - **Important Security Note (Existing Demo Passwords):** Disabling `ENABLE_DEMO_AUTH` stops startup from initializing missing hashes, **but it does not invalidate passwords already saved in MongoDB**. Before any public deployment, update or rotate all stored demo account passwords—especially the seeded admin account (`developer@example.com`).

3. Optional initial database seed:
   ```bash
   npm run seed
   ```

4. Start the backend server:
   ```bash
   npm run dev
   ```
   The API listens on `http://localhost:5000` (health check at `GET /health`).

### 2. Frontend Setup

1. Open a new terminal in `client/` and install dependencies:
   ```bash
   cd client
   npm install
   ```

2. Optional environment variable in `client/.env`:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```
   *(If omitted, [axios.js](file:///c:/Users/chech/OneDrive/Desktop/BEE-PROJECT/client/src/api/axios.js) defaults to `/api`, which [vite.config.js](file:///c:/Users/chech/OneDrive/Desktop/BEE-PROJECT/client/vite.config.js) proxies to `http://127.0.0.1:5000` during local development.)*

3. Start the Vite dev server (or run `npm run build` for production):
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173`.

---

## Cloud Deployment (Vercel + Render/Railway + MongoDB Atlas)

### 1. Database (MongoDB Atlas)
1. Create a MongoDB Atlas cluster and copy your connection string (`mongodb+srv://...`).
2. Allow network access (`0.0.0.0/0` or your Render/Railway outbound IPs) and create a database user.

### 2. Backend on Render or Railway (`server/`)
A Blueprint file ([render.yaml](file:///c:/Users/chech/OneDrive/Desktop/BEE-PROJECT/render.yaml)) is included at the repository root, or configure manually:
- **Root Directory**: `server`
- **Build Command**: `npm install`
- **Start Command**: `npm start` (`node server.js`)
- **Health Check Path**: `/health`
- **Environment Variables**:
  - `NODE_ENV=production`
  - `MONGO_URI=<your-mongodb-atlas-uri>`
  - `JWT_SECRET=<strong-random-secret>`
  - `ENABLE_DEMO_AUTH=false`
  - `CLIENT_URL=https://<your-vercel-app>.vercel.app` *(comma-separated if you also want preview URLs allowed)*

### 3. Frontend on Vercel (`client/`)
[client/vercel.json](file:///c:/Users/chech/OneDrive/Desktop/BEE-PROJECT/client/vercel.json) provides React Router SPA fallback rewrites (`/(.*) -> /index.html`).
- **Root Directory**: `client`
- **Framework Preset**: `Vite`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Environment Variable**:
  - `VITE_API_URL=https://<your-render-or-railway-domain>/api`

*(Media files uploaded via `/uploads/...` resolve against `VITE_API_URL`'s origin automatically in [utils.js](file:///c:/Users/chech/OneDrive/Desktop/BEE-PROJECT/client/src/lib/utils.js). Note that Render free-tier disks reset on redeploy, so use Cloudinary/S3 later if you need permanent production file uploads. Before making a public site live, rotate any seeded/demo passwords in Atlas—especially the admin account.)*

---

## Frontend Routes

- `/` — Main community feed (Following / Discover, sort, search, tags)
- `/discussions` — Popular / Discussions stream
- `/questions/:slug` (and `/discussions/:slug`) — Post detail, answers, comments, save/report/edit/delete
- `/ask` — Dedicated post/question creation page
- `/explore` / `/communities` (and `/tags`, `/community`) — Public communities directory
- `/communities/:slug` (and `/community/:slug`) — Single community view, Join/Leave, community feed
- `/tags-directory` — Tags taxonomy directory
- `/bookmarks` — Authenticated user's saved posts
- `/notifications` — Authenticated user's notifications center
- `/profile` (and `/profile/:id`, `/users/:id`) — User profile, Edit Profile, account auth controls
- `/login`, `/register` — Authentication pages
- `/admin` — Admin moderation dashboard (`role === 'admin'`)

---

## API Endpoint Summary

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| **GET** | `/health` | Server & database health status | No |
| **POST** | `/api/auth/register` | Register a new `user` account and issue JWT | No |
| **POST** | `/api/auth/login` | Sign in with email/password and issue JWT | No |
| **GET** | `/api/auth/me` | Return current authenticated user | Yes (JWT) |
| **POST** | `/api/auth/logout` | Client session sign-out endpoint | Yes (JWT) |
| **GET** | `/api/questions` | List posts (`feed`, `sort`, `search`, `tag`, `community`, `author`, `bookmarked`, `postType`, `mediaType`, `page`/`cursor`) | Optional |
| **GET** | `/api/questions/:slug` | Retrieve post by slug or ObjectId with answers & comments | Optional |
| **POST** | `/api/questions` | Create a new post/question | Yes (JWT) |
| **PUT** | `/api/questions/:id` | Update a post (author only) | Yes (JWT) |
| **DELETE** | `/api/questions/:id` | Delete a post (author only) | Yes (JWT) |
| **POST/DELETE** | `/api/questions/:id/bookmark` | Save or unsave a post | Yes (JWT) |
| **POST/DELETE** | `/api/questions/:id/repost` | Repost or undo repost | Yes (JWT) |
| **PATCH** | `/api/questions/:id/poll` | Vote on a poll option | Yes (JWT) |
| **POST** | `/api/questions/:questionId/answers` | Submit an answer | Yes (JWT) |
| **PUT/DELETE** | `/api/answers/:id` | Edit or delete an answer (author only) | Yes (JWT) |
| **POST** | `/api/answers/:id/accept` | Accept an answer (question author only) | Yes (JWT) |
| **PUT** | `/api/votes` | Upvote, downvote, or remove vote on Question or Answer | Yes (JWT) |
| **POST/DELETE** | `/api/comments` / `/api/comments/:id` | Create or delete comments | Yes (JWT) |
| **GET** | `/api/communities` | List communities (`isJoined` & `isAdmin` hydrated when signed in) | Optional |
| **GET** | `/api/communities/:slug` | Retrieve a community by slug | Optional |
| **POST** | `/api/communities` | Create a `public` community | Yes (JWT) |
| **POST/DELETE** | `/api/communities/:slug/join` | Join or leave a community | Yes (JWT) |
| **GET** | `/api/tags` | List aggregated tags | Optional |
| **GET** | `/api/users/me` | Get authenticated user details and reputation metrics | Yes (JWT) |
| **PATCH** | `/api/users/me` | Update authenticated user's `name` and `bio` | Yes (JWT) |
| **GET** | `/api/users/suggested` | List suggested users | Optional |
| **GET** | `/api/users/:id/profile` | Retrieve user profile stats and follow status | Optional |
| **POST/DELETE** | `/api/users/:id/follow` | Follow or unfollow a user | Yes (JWT) |
| **GET** | `/api/notifications` | List authenticated user's notifications with `refSlug` | Yes (JWT) |
| **PATCH** | `/api/notifications/read-all` | Mark all notifications read | Yes (JWT) |
| **PATCH** | `/api/notifications/:id/read` | Mark single notification read | Yes (JWT) |
| **POST** | `/api/flags` | Report a Question or Answer | Yes (JWT) |
| **POST** | `/api/upload` | Upload image/video attachment | Yes (JWT) |
| **GET** | `/api/admin/stats` | Moderation overview counts | Admin JWT |
| **GET** | `/api/admin/analytics` | Time-window analytics (`days=7\|30\|90`), daily series, IST peak hours, tags, top contributors | Admin JWT |
| **GET** | `/api/admin/users` | Paginated users list with contribution counts & suspension status (`page`, `limit`, `search`, `role`, `status`, `sort`) | Admin JWT |
| **PATCH** | `/api/admin/users/:id/role` | Toggle non-admin user role between `user` and `moderator` | Admin JWT |
| **PATCH** | `/api/admin/users/:id/status` | Suspend or restore non-admin user accounts | Admin JWT |
| **GET** | `/api/admin/communities` | Community activity summary (`membersCount`, `postCount`, `lastPostAt`) | Admin JWT |
| **GET** | `/api/admin/questions` | Paginated admin posts list (`page`, `limit`, `search`) | Admin JWT |
| **GET** | `/api/admin/questions/:id` | Full thread inspection details, answers, comments, and flags for admin drawer | Admin JWT |
| **DELETE** | `/api/admin/questions/:id` | Remove post and resolve related reports | Admin JWT |
| **GET** | `/api/admin/flags` | List user-submitted reports filtered by status | Admin JWT |
| **PATCH** | `/api/admin/flags/:id` | Dismiss report or remove reported content | Admin JWT |
| **GET** | `/api/admin/audit-logs` | Paginated immutable admin moderation & governance audit timeline | Admin JWT |


---

## Local Demo Accounts (Development Only)

When running locally with `NODE_ENV=development` and `ENABLE_DEMO_AUTH=true` in `server/.env`:
- **Member account**: `marcus.v@example.com` / `Demo@1234` (`role: "user"`)
- **Admin account**: `developer@example.com` / `Demo@1234` (`role: "admin"`)

*(Quick-fill demo buttons on `/login` are compiled out of Vite production builds (`import.meta.env.DEV`). Remember to change all stored demo passwords in MongoDB before deploying publicly.)*

---

## Database Models (`server/models/`)

- **User (`User.js`)**: `name`, unique lowercase `email`, hidden `passwordHash` (`select: false`), `avatarUrl`, `bio`, `role` (`user | moderator | admin`), `reputation`.
- **Community (`Community.js`)**: `name` (max 21), unique `slug`, `description`, `topics`, `type` (`public`), `isMature`, `baseColor`, `creatorId`, `admins`, `members`, counters, `rules`.
- **Question (`Question.js`)**: Posts/questions with `authorId`, `title`, unique `slug`, `body`, `tags`, `voteScore`, `answerCount`, `viewCount`, `acceptedAnswerId`, `status`, `postType`, `mediaType`, `mediaUrl`, `codeSnippet`, `codeLanguage`, `pollOptions`, `votedBy`, optional `communityId`, text index on `(title, body)`, and compound feed indexes.
- **Answer (`Answer.js`)**: `questionId`, `authorId`, `body`, `voteScore`, `isAccepted`.
- **Comment (`Comment.js`)**: Polymorphic `targetType` (`Question | Answer`), `targetId`, `authorId`, `body`.
- **Vote (`Vote.js`)**: `userId`, `targetType` (`Question | Answer`), `targetId`, `value` (`1 | -1`), unique index on `(userId, targetType, targetId)`.
- **Bookmark (`Bookmark.js`)**: `userId`, `questionId`, unique index on `(userId, questionId)`.
- **Repost (`Repost.js`)**: `userId`, `questionId`, unique index on `(userId, questionId)`.
- **Follow (`Follow.js`)**: `followerId`, `followeeId`, unique index on `(followerId, followeeId)`.
- **Flag (`Flag.js`)**: User reports with `targetType` (`Question | Answer`), `targetId`, `reportedBy`, `reason`, `details`, `status` (`pending | resolved | dismissed`).
- **Notification (`Notification.js`)**: `userId`, `type` (`answer | comment | accept | vote`), `refId`, `refModel`, `message`, `isRead`.

---

## API Request Flow

1. **Client (`client/src/api/axios.js` & `client/src/store/useAuthStore.js`)**: Requests target `VITE_API_URL || '/api'` (proxied by Vite in dev to `http://127.0.0.1:5000`). The request interceptor attaches `Authorization: Bearer <devask_token>`; the response interceptor clears stale tokens and dispatches `auth:unauthorized` on unexpected `401` responses.
2. **Auth & Role Guards (`server/middleware/auth.js`)**:
   - `optionalAuth`: Attaches `req.user` when a valid JWT is present while allowing anonymous browsing (`req.user = null`) on public feeds and detail reads.
   - `requireAuth`: Blocks unauthenticated requests with `401` on mutations, bookmarks, notifications, and private endpoints.
   - `requireAdmin`: Enforces `req.user.role === 'admin'` (`403` otherwise) on `/api/admin/*`.
3. **Persistence & Responses (`server/routes/*.js`)**: Express handlers validate payloads, update MongoDB via Mongoose models with compound unique indexes and counter updates, and hydrate per-user fields (`myVote`, `isBookmarked`, `isJoined`, notification `refSlug`) cleanly on read endpoints.
