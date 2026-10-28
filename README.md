# DevQuery — Modern Developer Knowledge & Q&A Platform

DevQuery is a full-stack, editorial-grade developer question-and-answer platform built for engineering communities. Inspired by modern developer hubs, DevQuery features real-time vote scoring, transactional reputation compensation, Markdown authoring with syntax highlighting, live answers pill logic, tag taxonomies, user profiles, and an integrated notifications system.

---

## Features

- **Authoritative Feed & Multi-Sort**: Browse questions by Newest, Active, Most Voted, and Unanswered with instant URL parameter synchronization (`?sort=`, `?tag=`, `?search=`).
- **Condition-Driven Answer Pills**:
  - **Solved**: Emerald pill + checkmark (`isAccepted === true`).
  - **Answered**: Soft indigo pill (`answerCount > 0`).
  - **Unanswered**: Dashed slate pill (`answerCount === 0`).
- **Full-Featured Question Detail**:
  - Rich Markdown rendering with safe protocol sanitization and code copy buttons.
  - Pinned accepted solutions with verified emerald flair.
  - Interactive voting gutter with optimistic updates and server synchronization.
  - Inline question and answer commenting threads.
  - "Your Answer" dual-tab editor with live Markdown preview.
- **Derived Mobile Experience**:
  - Vertical desktop vote column reflows into a horizontal action bar above post bodies on mobile viewports (`< 640px`).
  - Full-width stacked comments for seamless mobile touch navigation.
- **Editorial Ask Question Workflow**:
  - Live title validation with dynamic clarity and optimal length indicator (40–100 chars, min 15).
  - Rich problem details editor with formatting toolbar and live preview tab.
  - Tag autocomplete and input (max 5 tags) with server suggestions.
  - Side guidance checklist for high-signal question authoring.
- **Interactive Knowledge Taxonomies**:
  - Dedicated Tags directory (`/tags`) with real-time concept search, question counters, and instant feed filtering.
- **Comprehensive User Profile & Reputation Engine**:
  - Built from official Google Stitch screen `72d749a75ba346ea9a9f61751f4cf9e8` ("Aarav Sharma — Profile").
  - Dual routing support: personal profile (`/profile`) and public peer profiles (`/users/:id`).
  - Hero profile card with online status, `@handle`, bio, rank badge (`Top 4% this month`), join/active metadata, and one-click clipboard share toast.
  - 4 Key metric cards (Reputation growth, answer accept rate, question resolution, audience reach).
  - Badges & Achievements showcases with Gold/Silver/Bronze counts and badge cards (`Necromancer`, `Nice Answer`, `Popular Question`, `Enlightened`).
  - 8/4 grid featuring tabbed answers/questions/tags/activity, 7-day streak card, and activity timeline.
  - Live reputation ledger tracked directly in the database (`GET /api/users/me` and `GET /api/users/:id/profile`).
- **Real-Time Notifications Center**:
  - Notifications feed categorized by event (`vote`, `answer`, `accept`, `comment`).
  - Single-click "Mark all as read" (`PATCH /api/notifications/read-all`) and individual read markers.
- **Editorial 404 Experience**:
  - Glassmorphic card with orbital compass illustration, recovery search module, and popular tag quick-destinations.
- **Stored XSS Neutralization**:
  - Zero `dangerouslySetInnerHTML`.
  - Zero `rehype-raw`.
  - Protocol whitelist neutralizing `javascript:` links and injected script attributes (SPEC Acceptance Test 2 compliant).

---

## Tech Stack

- **Frontend**:
  - **Framework**: React 18 with Vite
  - **Routing**: React Router v6
  - **Styling**: Tailwind CSS + Vanilla CSS tokens
  - **Component Library**: shadcn/ui architectural component kit
  - **State Management**: Zustand (`useAuthStore`)
  - **HTTP Client**: Axios with global interceptors
  - **Markdown & Code**: `react-markdown`, `remark-gfm`, `rehype-highlight`
  - **Icons**: Lucide React
- **Backend**:
  - **Runtime**: Node.js (ES Modules)
  - **Web Framework**: Express.js
  - **Database**: MongoDB with Mongoose ODM
  - **Concurrency & State Machine**: Compound unique indexes with compensating atomic rollbacks (`$inc`) for multi-document transaction-free deployments
- **Design & Prototyping**:
  - Google Stitch MCP design extraction (`projects/4106446678811818188`)

---

## Folder Structure

```
BEE-PROJECT/
├── client/                     # Vite + React Frontend Application
│   ├── public/                 # Static assets & icons
│   ├── src/
│   │   ├── api/                # Axios API instance and configurations
│   │   ├── components/
│   │   │   ├── layout/         # Navbar, Sidebar, RightSidebar, NotificationBell
│   │   │   └── ui/             # shadcn/ui components (Button, Card, Avatar, TagChip,
│   │   │                       # AnswerPill, VoteControl, MarkdownRenderer, Toaster, etc.)
│   │   ├── lib/                # Utilities (cn, formatMetric, formatRelativeTime)
│   │   ├── pages/              # Application pages:
│   │   │   ├── QuestionsFeed.jsx       # Page 1: Main Feed (/)
│   │   │   ├── QuestionDetail.jsx      # Page 2: Question View (/questions/:slug)
│   │   │   ├── AskQuestion.jsx         # Page 3: Ask Form (/ask)
│   │   │   ├── TagsDirectory.jsx       # Page 4: Tags Directory (/tags)
│   │   │   ├── UserProfile.jsx         # Page 5: Profile (/profile - Derived)
│   │   │   ├── NotificationsCenter.jsx # Page 6: Notifications (/notifications - Derived)
│   │   │   ├── NotFound.jsx            # Page 7: 404 Recovery (*)
│   │   │   └── StyleGuide.jsx          # Component Kit & Token Visualizer (/style-guide)
│   │   ├── store/              # Zustand Auth & Notification Store
│   │   ├── App.jsx             # Top-level Router & Layout
│   │   ├── main.jsx            # React root mount
│   │   └── index.css           # Design tokens, Tailwind directives, custom utilities
│   ├── index.html              # HTML shell
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── server/                     # Express.js REST API Backend
│   ├── config/                 # Database connection (db.js)
│   ├── constants/              # Reputation rules & points constants
│   ├── middleware/             # Dev authentication & rate limiting
│   ├── models/                 # Mongoose Models (User, Question, Answer, Vote, Comment, Notification, Flag)
│   ├── routes/                 # Express API Route Handlers
│   │   ├── questions.js        # Question CRUD, multi-sort, search, and detail
│   │   ├── answers.js          # Answer creation and acceptance flow
│   │   ├── votes.js            # Vote engine state machine & reputation balance
│   │   ├── comments.js         # Commenting threads
│   │   ├── tags.js             # Tag aggregation
│   │   ├── users.js            # User profile and me endpoints
│   │   └── notifications.js    # Notifications retrieval and read markers
│   ├── scripts/                # Database seed script (seed.js)
│   ├── utils/                  # Slug generation utilities
│   ├── package.json
│   └── server.js               # Express app bootstrap
│
├── docs/                       # Project Documentation
│   ├── SPEC.md                 # Full-stack system specification
│   └── design/                 # Design System Artifacts
│       ├── STITCH_SOURCE.md        # Stitch project audit and screen metadata
│       ├── DESIGN.md               # Visual foundations, tokens, and screen lineage
│       ├── UI_STANDARDS.md         # Component specifications and interaction states
│       ├── COMPONENT_KIT.md        # shadcn component inventory
│       ├── FIDELITY_CHECKLIST.md   # 10-rule fidelity verification audit
│       └── PRE_FLIGHT_CHECKLIST.md # Pre-implementation design tokens checklist
│
├── scripts/                    # Automated testing and verification utilities
│   ├── e2e-sanity.mjs          # End-to-end automated sanity verification pass
│   └── check-rep-mongo.js      # MongoDB reputation ledger verification script
│
├── .gitignore
└── README.md                   # Project documentation root
```

---

## Setup Instructions

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **MongoDB**: Local MongoDB instance running on port `27017` or MongoDB Atlas URI

---

### 1. Backend Setup

1. Open a terminal and navigate to the `server` directory:
   ```bash
   cd server
   ```

2. Install backend dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables:
   Create a `.env` file in `server/` (or copy `.env.example`):
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/devask
   DEV_USER_EMAIL=developer@example.com
   CLIENT_URL=http://localhost:5173
   NODE_ENV=development
   ```

4. Seed the database:
   Populate users, questions, answers, votes, and notifications:
   ```bash
   npm run seed
   ```

5. Start the backend development server:
   ```bash
   npm run dev
   ```
   *The API server will listen on `http://localhost:5000`.*

---

### 2. Frontend Setup

1. Open a new terminal and navigate to the `client` directory:
   ```bash
   cd client
   ```

2. Install frontend dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables (optional):
   Create a `.env` file in `client/`:
   ```env
   VITE_API_BASE_URL=http://localhost:5000/api
   ```
   *(Defaults to `http://localhost:5000/api` if omitted).*

4. Start the frontend Vite development server:
   ```bash
   npm run dev
   ```
   *The application will be live at `http://localhost:5173`.*

---

## API Endpoint Summary Table

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| **GET** | `/api/questions` | List questions with multi-sort (`newest`, `active`, `votes`, `unanswered`), search, and tag filters | No |
| **GET** | `/api/questions/:slugOrId` | Retrieve question detail by slug or ID with answers, comments, and current user vote | No |
| **POST** | `/api/questions` | Create a new question (`title`, `body`, `tags`) | Yes (Dev Auth) |
| **POST** | `/api/questions/:id/answers` | Submit an answer to a question | Yes (Dev Auth) |
| **POST** | `/api/answers/:id/accept` | Toggle accepted status on an answer (question author only) | Yes (Dev Auth) |
| **PUT** | `/api/votes` | Cast, flip, or withdraw a vote on a Question or Answer (`targetType`, `targetId`, `value`) | Yes (Dev Auth) |
| **POST** | `/api/comments` | Add a comment to a Question or Answer (`targetType`, `targetId`, `body`) | Yes (Dev Auth) |
| **GET** | `/api/tags` | Retrieve tag taxonomy with aggregated question counts | No |
| **GET** | `/api/users/me` | Fetch authenticated demo user profile and live reputation | Yes (Dev Auth) |
| **GET** | `/api/users/:id/profile` | Retrieve public user profile with questions and answers | No |
| **GET** | `/api/notifications` | List user notifications with unread badge count | Yes (Dev Auth) |
| **PATCH** | `/api/notifications/read-all` | Mark all notifications as read | Yes (Dev Auth) |
| **PATCH** | `/api/notifications/:id/read` | Mark an individual notification as read | Yes (Dev Auth) |
| **POST** | `/api/flags` | Submit a moderation flag on a Question or Answer | Yes (Dev Auth) |

---

## Design System

The DevQuery UI is built strictly according to the design system contracts extracted from Google Stitch MCP. All design specifications, token mappings, and screen derivations are documented under [`docs/design/`](file:///c:/Users/chech/OneDrive/Desktop/BEE-PROJECT/docs/design/):

- **[DESIGN.md](file:///c:/Users/chech/OneDrive/Desktop/BEE-PROJECT/docs/design/DESIGN.md)**: Color tokens (Primary Indigo, Emerald Solved, Slate backgrounds), typography scale (Sora / Space Grotesk display, Inter body, Fira Code monospace), elevation shadows, border radii, and screen derivations.
- **[UI_STANDARDS.md](file:///c:/Users/chech/OneDrive/Desktop/BEE-PROJECT/docs/design/UI_STANDARDS.md)**: Specifications for interaction states, loading skeletons, error states, and responsive reflow.
- **[COMPONENT_KIT.md](file:///c:/Users/chech/OneDrive/Desktop/BEE-PROJECT/docs/design/COMPONENT_KIT.md)**: Full shadcn/ui component inventory and variant definitions.
- **[FIDELITY_CHECKLIST.md](file:///c:/Users/chech/OneDrive/Desktop/BEE-PROJECT/docs/design/FIDELITY_CHECKLIST.md)**: 10-rule fidelity verification audit across all 7 pages.
- **[STITCH_SOURCE.md](file:///c:/Users/chech/OneDrive/Desktop/BEE-PROJECT/docs/design/STITCH_SOURCE.md)**: Stitch screen IDs, HTML code downloads, and lineage mappings.

You can also visit the live interactive component showcase directly in your browser at [`/style-guide`](http://localhost:5173/style-guide).
