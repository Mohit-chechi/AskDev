# AskDev — Contributor Technical Documentation: Akshit Garg (`a-gk-190`)

> **Role Scope:** *"I handled posting questions with code/media/polls, honest 'Asked By' author attribution, weighted search, and pinning accepted answers."* — **Hands off once content is posted.**

---

## 1. Architectural Overview & Ownership Boundary

Within the **AskDev** MERN-stack developer Q&A and community platform, my engineering ownership spans the **content ingestion pipeline, cryptographic author attribution, weighted full-text discovery, and solution-pinning lifecycle**. Designed around a **"hands-off once content is posted"** separation of concerns, this subsystem guarantees that every thread enters MongoDB cleanly validated, bound to an authenticated principal, indexed for relevance-ranked retrieval, and resolvable by the original asker—while leaving post-publication moderation (`/api/admin/*`, `Flag` triage, `AuditLog`), community administration, and social engagement streams (bookmarks, reposts, comments) decoupled from the core publishing layer.

```
Client Composers (AskQuestion / QuestionsFeed)
  ├─ optional binary ─▶ POST /api/upload (Multer diskStorage → /uploads/*)
  └─ JSON payload    ─▶ POST /api/questions (requireAuth + mutationLimiter + slugify)
                           │
                           ▼
                    MongoDB `Question` (JWT-bound `authorId`, 3:1 Weighted Text Index)
                      ├─ GET /api/questions?search=... ($text + $meta textScore)
                      └─ POST /api/answers/:id/accept  (Asker-only → Top-pinned solution)
```

---

## 2. Multi-Format Question & Thread Creation (`code` / `media` / `poll`)

To support structured Q&A alongside rich developer threads without schema fragmentation, creation runs through a dual-entry client workflow backed by a polymorphic Mongoose schema in [server/models/Question.js](server/models/Question.js).

### 2.1 Dual Client Entry Points
1. **Dedicated Editorial Composer (`/ask` — [client/src/pages/AskQuestion.jsx](client/src/pages/AskQuestion.jsx)):**
   - Runs client-side validation prior to submission: `title` (`15–150` chars), `body` (`>= 30` chars), and `1–5` lowercase deduplicated tags (`handleAddTag`).
   - Provides Markdown formatting helpers (`insertSyntax`), live **Write / Preview** switching via `MarkdownRenderer`, and `?community=` pre-selection hydrated from `GET /api/tags` and `GET /api/communities`.
2. **Inline Multi-Format Feed Composer ([client/src/pages/QuestionsFeed.jsx](client/src/pages/QuestionsFeed.jsx)):**
   - `handleCreatePost` handles rapid publishing across `postType` options (`question`, `showdev`, `devtea`, `discussion`, `news`, `poll`, `code`, `media`) and extracts inline `#hashtags` via `/#([a-zA-Z0-9_\-]+)/g`.
   - **Code Snippets:** Stores `codeSnippet` and `codeLanguage`, highlighted live with `highlight.js` in the editor and rendered as dark copy-enabled blocks by `CodeRenderer` in [client/src/components/feed/PostMedia.jsx](client/src/components/feed/PostMedia.jsx).
   - **Media Attachments:** Uses a two-stage upload flow. Binary files are first sent as `multipart/form-data` to `POST /api/upload` ([server/routes/upload.js](server/routes/upload.js)), where `multer.diskStorage` persists files to `server/uploads/` up to `25 MB` (`25 * 1024 * 1024`), generates collision-safe filenames (`${Date.now()}-${random}-${cleanBase}${ext}`), and resolves MIME categories via `deriveMediaType` (`image`, `video`, `gif`, or `doc`). The returned `/uploads/<filename>` URL and `mediaType` are then attached to `POST /api/questions` and rendered via `ImageRenderer`, `VideoRenderer`, and `GifRenderer`.
   - **Interactive Polls:** Validates `2–4` non-empty `pollOptions` stored as `{ text, votes }` subdocuments. Poll voting routes through `PATCH /api/questions/:id/poll` and `PollRenderer`, enforcing one vote per user via the `votedBy` array (`409 Conflict` on duplicate votes).

### 2.2 Server Ingestion & Slug Resolution
In `POST /api/questions` ([server/routes/questions.js](server/routes/questions.js)), requests pass `requireAuth` and `mutationLimiter` before persistence:
- **Sanitization:** `postType` and `mediaType` are validated against enum allowlists, `tags` are deduplicated and capped at `5`, `communityId` resolves by `ObjectId` or slug, and titleless feed posts derive a fallback title from the first body line (capped at `100` chars).
- **Unique Slugs:** `generateUniqueSlug` ([server/utils/slug.js](server/utils/slug.js)) normalizes titles with `slugify` (`lower: true, strict: true`) and checks existing slug regex matches (`^baseSlug(-[0-9]+)?$`), appending `-2`, `-3`, etc., on collisions.

---

## 3. Honest "Asked By" Author Attribution

AskDev enforces **non-spoofable authorship** so every question and thread carries a verifiable *"Asked By"* attribution trail immune to client-side payload tampering.

### 3.1 Zero-Trust Principal Binding
- `POST /api/questions` **never accepts `authorId` from `req.body`**.
- [server/middleware/auth.js](server/middleware/auth.js) (`requireAuth`) extracts the `Bearer` JWT from `Authorization`, verifies its signature using `getJwtSecret()`, loads the active `User` (`User.findById(decoded.userId)`), rejects invalid/expired tokens (`401`) and suspended accounts (`403`), and attaches `req.user`.
- Document creation binds `authorId: req.user._id` strictly from the verified JWT context, establishing immutable provenance at write time.

### 3.2 Read-Time Hydration & UI Attribution
- Read endpoints (`GET /api/questions`, `GET /api/questions/:slug`) call `.populate('authorId', 'name avatarUrl reputation role')` with `.lean()` for fast serialization while keeping `passwordHash` (`select: false`) and private attributes stripped.
- [PostCard.jsx](client/src/components/feed/PostCard.jsx), [QuestionCard.jsx](client/src/components/ui/QuestionCard.jsx), and [QuestionDetail.jsx](client/src/pages/QuestionDetail.jsx) render the author's avatar, display name, `@handle`, role badge, reputation pill, and `"asked <time>"` metadata linked to `/users/:id`.
- Downstream mutation and acceptance checks enforce `question.authorId.equals(req.user._id)` on the server.

---

## 4. Weighted Full-Text Search & Indexed Retrieval

For low-latency, relevance-ranked discovery without an external search cluster, AskDev uses MongoDB's **weighted compound text index** and metadata score sorting.

### 4.1 Index Configuration & Relevance Weighting
[server/models/Question.js](server/models/Question.js) defines:
```js
questionSchema.index({ title: 'text', body: 'text' }, { weights: { title: 3, body: 1 } });
```
- **Token Stemming & 3:1 Weighting:** MongoDB tokenizes and stems terms across `title` and `body`, weighting `title` hits `3x` higher than `body` hits (`1x`) so concise matching titles outrank incidental body mentions.

### 4.2 Query Pipeline & Feed Indexes
- Submitting the search bar in [Navbar.jsx](client/src/components/layout/Navbar.jsx) navigates to `/?search=<term>`, which `QuestionsFeed.jsx` dispatches to `GET /api/questions`.
- When `search` is present, the backend sets `query.$text = { $search: search.trim() }`, projects `{ score: { $meta: 'textScore' } }`, and sorts by `{ score: { $meta: 'textScore' }, createdAt: -1 }`.
- Single-field indexes (`tags`, `authorId`, `postType`, `mediaType`, `communityId`) and compound sort indexes (`{ status: 1, createdAt: -1 }`, `{ status: 1, voteScore: -1 }`, `{ status: 1, answerCount: 1 }`, `{ postType: 1, createdAt: -1 }`, `{ communityId: 1, createdAt: -1 }`) accelerate filtered feeds with cursor or offset pagination.

---

## 5. Pinning Accepted Answers & Resolution Flow

Once answers arrive via `POST /api/questions/:questionId/answers`, only the original asker can accept and pin the canonical solution.

### 5.1 Asker-Only Acceptance State Machine
`POST /api/answers/:id/accept` ([server/routes/answers.js](server/routes/answers.js)) executes:
1. **Authorization Guard:** Loads `Answer` and parent `Question`, returning `403 Forbidden` if `!question.authorId.equals(req.user._id)`.
2. **Idempotent Toggle-Off:** If `answer.isAccepted` is already `true`, clears `isAccepted = false` and `question.acceptedAnswerId = null`, rolling back reputation (`-15` answer author, `-2` asker).
3. **Switch / Initial Accept:** Unmarks any previously accepted answer (deducting its `-15` bonus), marks `answer.isAccepted = true` and `question.acceptedAnswerId = answer._id`, applies [server/constants/reputation.js](server/constants/reputation.js) deltas (`ACCEPT_ANSWER_AUTHOR: 15`, `ACCEPT_ANSWER_ASKER: 2`), and triggers an `'accept'` `Notification`.


---

## 6. Hands-Off Post-Publication Boundary

Once a question is validated, attributed via JWT, indexed for weighted search, and optionally resolved by answer pinning, ownership cleanly hands off—leaving moderation, flags, and social interactions decoupled on top of the persisted `Question` and `Answer` models.

## 7. Contributor & Module Scope
- **GitHub:** `a-gk-190`
- **Core Files:** `Question.js`, `Answer.js`, `questions.js`, `answers.js`, `upload.js`, `slug.js`

## 8. Owned API Endpoints
| Endpoint | Method | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `/api/upload` | `POST` | `requireAuth` | Upload media up to 25 MB |
| `/api/questions` | `POST` | `requireAuth` | Create question, code, media, or poll |
| `/api/questions` | `GET` | `optionalAuth` | Feed list and weighted `$text` search |
| `/api/questions/:slug` | `GET` | `optionalAuth` | Thread detail with pinned answers |
| `/api/questions/:id/poll` | `PATCH` | `requireAuth` | Record single vote per user on polls |
| `/api/answers/:id/accept` | `POST` | `requireAuth` | Asker-only accept or unaccept toggle |

## 9. Question Schema Reference
- **Identity & Routing:** `authorId` (JWT-bound `User` ref), `title` (max `150` chars), `slug` (unique lowercase).
- **Format & Media:** `postType`, `mediaType`, `mediaUrl`, `codeSnippet`, `codeLanguage`.
- **Polls & Resolution:** `pollOptions` (`text`, `votes`), `votedBy` (`userId`, `optionIndex`), `acceptedAnswerId`, `status` (`open` / `closed`).

## 10. Media Upload Pipeline Specs
- **Storage Engine:** `multer.diskStorage` writing sanitized filenames to `server/uploads/`.
- **Payload Limit:** `25 MB` (`25 * 1024 * 1024` bytes) enforced in `server/routes/upload.js`.
- **MIME Classification:** `deriveMediaType` maps uploads to `gif`, `image`, `video`, or `doc`.

## 11. Authentication & Authorization Guards
- **JWT Verification:** `requireAuth` extracts the Bearer token, calls `jwt.verify`, and loads `User` from MongoDB.
- **Error Responses:** Returns `401` on missing/expired/invalid tokens and `403` on `isSuspended` accounts or non-asker answer acceptance.

## 12. Search & Feed Index Breakdown
- **Weighted Text Index:** `{ title: "text", body: "text" }` with `{ weights: { title: 3, body: 1 } }`.
- **Relevance Sort:** `GET /api/questions?search=...` projects `{ score: { $meta: "textScore" } }` and sorts by `textScore` then `createdAt: -1`.
- **Compound Feed Indexes:** `{ status: 1, createdAt: -1 }`, `{ status: 1, voteScore: -1 }`, and `{ status: 1, answerCount: 1 }`.

## 13. Answer Acceptance Reputation Rules
- **On Accept:** Awards `+15` (`ACCEPT_ANSWER_AUTHOR`) to the answer author and `+2` (`ACCEPT_ANSWER_ASKER`) to the question author.
- **On Unaccept or Switch:** Deducts prior acceptance bonuses atomically and sends an `accept` notification on new acceptance.

## 14. Rate Limiting & Abuse Protection
- **Mutation Limiter:** `mutationLimiter` (`server/middleware/rateLimiter.js`) enforces a `15`-minute window with a `100`-request IP cap across `POST /api/questions` and `POST /api/answers/:id/accept`.

## 15. Verification Commands
- **Server Smoke Tests:** `npm --prefix server test`
- **Client Production Build:** `npm --prefix client run build`
