# Technical Specification: DevAsk (Community Q&A Platform) — v1

**Document Version:** 1.1.0 (Approved Architecture Contract with Review Amendments)  
**Status:** Approved Architecture Contract  
**Environment:** Node.js + Express + MongoDB Atlas (Mongoose) + React 18 (Vite)

---

## 1. Scope & System Boundary

### 1.1 In-Scope (v1 Foundation)
* **Single-Identity Dev Authentication (`devAuth`):**
  * Zero JWT/bcrypt/auth routes in v1.
  * Middleware populates `req.user` via:
    ```javascript
    req.user = await User.findOne({ email: process.env.DEV_USER_EMAIL });
    ```
  * Frontend calls `GET /api/users/me` on initial load for top-bar avatar & reputation count, accompanied by a discreet **"Demo Mode"** badge.
* **Seed Ecosystem:**
  * 6 users total:
    1. Fixed demo identity **"You"** (email tied to `process.env.DEV_USER_EMAIL`).
    2. 5 seeded community peers: **Arjun**, **Priya**, **Rahul**, **Sara**, **Vikram**.
  * Pre-seeded content:
    * Question authored by **"You"**: *"How to handle atomic counter increments and concurrency in MongoDB without transactions?"* with explicit keywords in the body for token stemming matching (`atomic`, `concurrency`).
    * Already has 2 answers from seeded peers (ready for demoing the acceptance flow).
    * 3 unread notifications for **"You"** (answer alerts and upvote reputation).
* **Strict Entity Ownership & Rules:**
  * Post edit/deletion restricted to `req.user._id.equals(post.authorId)`.
  * Answer acceptance strictly restricted to question author (`question.authorId.equals(req.user._id)`).
  * Self-voting blocked with HTTP `403 Forbidden` (`target.authorId.equals(req.user._id)`).
* **Deterministic Vote & Reputation Engine:**
  * Unique compound index on `Vote` collection prevents duplicate votes.
  * Stepwise atomic `$inc` updates with compensating rollbacks (no multi-document transactions in v1).
* **Cascading Orphan Cleanup:**
  * Deleting an answer or question cascades to remove votes, comments, and related references/reputation awards cleanly.
* **Safe Zero-Trust Markdown:**
  * AST-based rendering via `react-markdown` + `remark-gfm` + `rehype-highlight`.
  * Raw HTML interpretation disabled by default; zero usage of `dangerouslySetInnerHTML`.
* **Search & Multi-criteria Filtering:**
  * MongoDB text index on Questions (`title` & `body`) with stemming and relevance scoring.
  * Multikey index on `tags`.
  * Optimized compound sort indexes for filtered queries.
* **Rate Limiting:**
  * Applied via `express-rate-limit` on all mutating routes (`POST`, `PUT`, `DELETE`).

### 1.2 Deferred to v2 (Explicitly Excluded from v1)
* Registration, Login, JWT tokens, cookie/session management, password reset flows.
* Moderator dashboard / Flag resolution UI (the `POST /api/flags` API endpoint remains available, but moderator review UI is deferred).
* Nodemailer email notifications and WebSockets / Socket.io real-time streaming.

---

## 2. Data Models & Mongoose Schemas (All 7 Models)

### 2.1 `User`
```javascript
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  avatarUrl: { type: String, default: '' },
  bio: { type: String, default: '', maxlength: 300 },
  role: { type: String, enum: ['user', 'moderator', 'admin'], default: 'user' },
  reputation: { type: Number, default: 1 }
}, { timestamps: true });

// Indexes
userSchema.index({ email: 1 }, { unique: true });
```

### 2.2 `Question`
```javascript
const questionSchema = new mongoose.Schema({
  authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true, maxlength: 150 },
  slug: { type: String, required: true, unique: true, lowercase: true },
  body: { type: String, required: true },
  tags: [{ type: String, trim: true, lowercase: true }],
  voteScore: { type: Number, default: 0 },
  answerCount: { type: Number, default: 0 },
  viewCount: { type: Number, default: 0 },
  acceptedAnswerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Answer', default: null },
  status: { type: String, enum: ['open', 'closed'], default: 'open' }
}, { timestamps: true });

// Text Index for Stemmed Full-Text Search
questionSchema.index({ title: 'text', body: 'text' }, { weights: { title: 3, body: 1 } });

// Individual Indexes
questionSchema.index({ tags: 1 });
questionSchema.index({ slug: 1 }, { unique: true });
questionSchema.index({ authorId: 1 });

// Compound Sort Indexes (Optimized for filtered listing)
questionSchema.index({ status: 1, createdAt: -1 });
questionSchema.index({ status: 1, voteScore: -1 });
questionSchema.index({ status: 1, answerCount: 1 });
```

### 2.3 `Answer`
```javascript
const answerSchema = new mongoose.Schema({
  questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true },
  authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  body: { type: String, required: true },
  voteScore: { type: Number, default: 0 },
  isAccepted: { type: Boolean, default: false }
}, { timestamps: true });

// Indexes
answerSchema.index({ questionId: 1 });
answerSchema.index({ authorId: 1 });
answerSchema.index({ voteScore: -1 });
```

### 2.4 `Vote`
```javascript
const voteSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  targetType: { type: String, enum: ['Question', 'Answer'], required: true },
  targetId: { type: mongoose.Schema.Types.ObjectId, required: true, refPath: 'targetType' },
  value: { type: Number, required: true, enum: [1, -1] }
}, { timestamps: true });

// Unique compound index: One user can vote at most once per question/answer
voteSchema.index({ userId: 1, targetType: 1, targetId: 1 }, { unique: true });
```

### 2.5 `Comment`
```javascript
const commentSchema = new mongoose.Schema({
  targetType: { type: String, enum: ['Question', 'Answer'], required: true },
  targetId: { type: mongoose.Schema.Types.ObjectId, required: true, refPath: 'targetType' },
  authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  body: { type: String, required: true, maxlength: 600 }
}, { timestamps: true });

// Indexes
commentSchema.index({ targetId: 1, targetType: 1 });
commentSchema.index({ authorId: 1 });
```

### 2.6 `Notification`
```javascript
const notificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['answer', 'comment', 'accept', 'vote'], required: true },
  refId: { type: mongoose.Schema.Types.ObjectId, required: true },
  refModel: { type: String, enum: ['Question', 'Answer'], required: true },
  message: { type: String, required: true }, // Generated server-side on creation
  isRead: { type: Boolean, default: false }
}, { timestamps: true });

// Indexes
notificationSchema.index({ userId: 1, isRead: 1 });
notificationSchema.index({ createdAt: -1 });
```

### 2.7 `Flag`
```javascript
const flagSchema = new mongoose.Schema({
  targetType: { type: String, enum: ['Question', 'Answer'], required: true },
  targetId: { type: mongoose.Schema.Types.ObjectId, required: true, refPath: 'targetType' },
  reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  reason: { type: String, required: true, enum: ['spam', 'harassment', 'inappropriate', 'duplicate', 'other'] },
  details: { type: String, default: '' },
  status: { type: String, enum: ['pending', 'resolved', 'dismissed'], default: 'pending' }
}, { timestamps: true });

// Indexes
flagSchema.index({ status: 1 });
flagSchema.index({ targetId: 1 });
```

---

## 3. Slug Uniqueness Strategy

To prevent collisions when two questions have identical titles (e.g., *"React hooks help"*), slugs are generated with deterministic suffix collision resolution:

```javascript
import slugify from 'slugify';
import Question from '../models/Question.js';

export async function generateUniqueSlug(title) {
  const baseSlug = slugify(title, { lower: true, strict: true, trim: true }) || 'question';
  const existingWithBase = await Question.find({
    slug: new RegExp(`^${baseSlug}(-[0-9]+)?$`, 'i')
  }).select('slug');

  if (existingWithBase.length === 0) {
    return baseSlug;
  }

  const existingSlugs = new Set(existingWithBase.map(q => q.slug));
  let counter = 2;
  while (existingSlugs.has(`${baseSlug}-${counter}`)) {
    counter++;
  }
  return `${baseSlug}-${counter}`;
}
```

---

## 4. Reputation Rules & Constants

All point adjustments are defined in a centralized `constants/reputation.js` configuration module:

```javascript
export const REPUTATION_RULES = {
  QUESTION_UPVOTE_AUTHOR: 5,
  ANSWER_UPVOTE_AUTHOR: 10,
  DOWNVOTE_AUTHOR: -2,
  DOWNVOTE_VOTER: -1,
  ACCEPT_ANSWER_AUTHOR: 15,
  ACCEPT_ANSWER_ASKER: 2
};
```

### Detailed Balance Matrix

| Trigger Event | Target Author Impact | Voter / Asker Impact | Target `voteScore` Delta |
| :--- | :---: | :---: | :---: |
| **New Question Upvote (+1)** | `+5` | `0` | `+1` |
| **New Question Downvote (-1)** | `-2` | `-1` | `-1` |
| **New Answer Upvote (+1)** | `+10` | `0` | `+1` |
| **New Answer Downvote (-1)** | `-2` | `-1` | `-1` |
| **Flip Answer Up $\rightarrow$ Down** | `-(10) + (-2) = -12` | `-1` | `-2` |
| **Flip Answer Down $\rightarrow$ Up** | `-(-2) + (+10) = +12`| `+1` | `+2` |
| **Flip Question Up $\rightarrow$ Down**| `-(5) + (-2) = -7` | `-1` | `-2` |
| **Flip Question Down $\rightarrow$ Up**| `-(-2) + (+5) = +7` | `+1` | `+2` |
| **Withdraw Question Upvote** | `-5` | `0` | `-1` |
| **Withdraw Question Downvote** | `+2` | `+1` | `+1` |
| **Withdraw Answer Upvote** | `-10` | `0` | `-1` |
| **Withdraw Answer Downvote** | `+2` | `+1` | `+1` |
| **Mark Answer Accepted** | `+15` (Answer Author)| `+2` (Asker) | `0` |
| **Unmark Answer Accepted** | `-15` (Answer Author)| `-2` (Asker) | `0` |

---

## 5. Vote Engine State Machine & Compensation Logic

In v1, operations run without MongoDB multi-document transactions to maintain zero replica-set configuration dependencies on free-tier deployments. Concurrency and consistency are maintained via compound unique index constraints and atomic step-wise rollbacks.

```
       [No Vote]
       /        \
  Up (+1)      Down (-1)
     /            \
[Upvoted] <-----> [Downvoted]
 (Flip: ±2 delta, auth rep adjustment)
     \            /
   Withdraw (Cancel vote doc, reverse score & rep)
```

### Execution Flow: `PUT /api/votes`

1. **Pre-flight Validation & Self-Vote Guard:**
   * Fetch target document (`Question` or `Answer`). If missing, return `404`.
   * Check if `target.authorId.equals(req.user._id)`. If true, abort immediately with `403 Forbidden` (`"Cannot vote on your own post"`).
2. **Existing Vote Inspection:**
   * Query `Vote.findOne({ userId: req.user._id, targetType, targetId })`.
3. **Branch A: New Vote (Existing Vote is `null`)**
   * (a) Attempt `Vote.create({ userId, targetType, targetId, value })`.
   * *If error code `11000` (E11000 duplicate key)*: A parallel request won the race; re-fetch and handle as Flip/Withdraw or return error.
   * (b) Atomic `$inc`: Update target document's `voteScore` by `+value`.
   * (c) Atomic `$inc`: Update target author's `reputation` according to `REPUTATION_RULES`. If downvote, also atomic `$inc` voter's `reputation` by `-1`.
   * (d) **Compensating Rollback:** If step (b) or (c) throws an unhandled rejection, execute `Vote.deleteOne({ _id: voteDoc._id })` and restore any partially incremented values.
4. **Branch B: Vote Flip (Existing Vote Value $\neq$ New Value)**
   * Score delta = $\text{newValue} - \text{oldValue} = \pm 2$.
   * Calculate author and voter reputation adjustments.
   * Update Vote record: `Vote.updateOne({ _id: existingVote._id }, { $set: { value: newValue } })`.
   * Atomic `$inc` target `voteScore` by delta and `$inc` author/voter reputation.
5. **Branch C: Vote Withdrawal (Existing Vote Value $==$ New Value)**
   * Clicking an active upvote/downvote button again toggles it off.
   * Reverse score delta ($-\text{oldValue}$) and restore author/voter reputation.
   * Delete vote document: `Vote.deleteOne({ _id: existingVote._id })`.

---

## 6. Question Detail Response Shape (`GET /api/questions/:slug`)

To ensure the frontend reliably paints vote arrows and comments without ambiguity, the detail response is structured as follows:

```json
{
  "question": {
    "_id": "671e23...",
    "title": "How to handle atomic counter increments and concurrency in MongoDB without transactions?",
    "slug": "how-to-handle-atomic-counter-increments-and-concurrency-in-mongodb-without-transactions",
    "body": "Detailed markdown body...",
    "tags": ["mongodb", "nodejs", "concurrency"],
    "voteScore": 4,
    "answerCount": 2,
    "viewCount": 28,
    "acceptedAnswerId": "671e25...",
    "status": "open",
    "authorId": {
      "_id": "671e11...",
      "name": "You (Demo)",
      "avatarUrl": "https://api.dicebear.com/7.x/bottts/svg?seed=You",
      "reputation": 125
    },
    "createdAt": "2026-10-28T10:00:00.000Z",
    "myVote": 0
  },
  "answers": [
    {
      "_id": "671e25...",
      "questionId": "671e23...",
      "body": "Answer markdown body...",
      "voteScore": 6,
      "isAccepted": true,
      "authorId": {
        "_id": "671e12...",
        "name": "Priya Sharma",
        "avatarUrl": "https://api.dicebear.com/7.x/bottts/svg?seed=Priya",
        "reputation": 430
      },
      "createdAt": "2026-10-28T10:30:00.000Z",
      "myVote": 1,
      "comments": [
        {
          "_id": "671e31...",
          "body": "Great explanation of atomic operators!",
          "authorId": {
            "_id": "671e13...",
            "name": "Rahul Verma",
            "avatarUrl": "https://api.dicebear.com/7.x/bottts/svg?seed=Rahul"
          },
          "createdAt": "2026-10-28T11:00:00.000Z"
        }
      ]
    }
  ],
  "comments": [
    {
      "_id": "671e40...",
      "body": "Remember that $inc is thread-safe on a single document.",
      "authorId": {
        "_id": "671e14...",
        "name": "Arjun Mehta",
        "avatarUrl": "https://api.dicebear.com/7.x/bottts/svg?seed=Arjun"
      },
      "createdAt": "2026-10-28T10:15:00.000Z"
    }
  ]
}
```
*Note: `myVote` is populated dynamically on query based on `req.user._id`: returns `1` (upvoted), `-1` (downvoted), or `0` (no vote cast).*

---

## 7. Orphan Cleanup & Cascade Policy

To prevent orphaned documents and counter drift:

### 7.1 Answer Deletion (`DELETE /api/answers/:id`)
1. **Ownership Check:** Verify `answer.authorId.equals(req.user._id)`.
2. **Accepted Answer Rollback:** If `answer.isAccepted === true`:
   * Clear question accepted pointer: `Question.updateOne({ _id: answer.questionId }, { $set: { acceptedAnswerId: null } })`.
   * Deduct accepted reputation: `-15` from answer author, `-2` from question asker.
3. **Atomic Counter Decrement:** `$inc: { answerCount: -1 }` on parent Question.
4. **Delete Associated Votes:** `Vote.deleteMany({ targetType: 'Answer', targetId: answer._id })`.
5. **Delete Associated Comments:** `Comment.deleteMany({ targetType: 'Answer', targetId: answer._id })`.
6. **Remove Answer Document:** `Answer.deleteOne({ _id: answer._id })`.

### 7.2 Question Deletion (`DELETE /api/questions/:id`)
1. **Ownership Check:** Verify `question.authorId.equals(req.user._id)`.
2. **Find Child Answers:** Retrieve all `answerIds = await Answer.find({ questionId: question._id }).distinct('_id')`.
3. **Delete Question & Answer Votes:**
   * `Vote.deleteMany({ targetType: 'Question', targetId: question._id })`
   * `Vote.deleteMany({ targetType: 'Answer', targetId: { $in: answerIds } })`
4. **Delete Comments:**
   * `Comment.deleteMany({ targetType: 'Question', targetId: question._id })`
   * `Comment.deleteMany({ targetType: 'Answer', targetId: { $in: answerIds } })`
5. **Delete Answers:** `Answer.deleteMany({ questionId: question._id })`.
6. **Delete Notifications:** Remove notifications where `refId` is `question._id` or in `answerIds`.
7. **Remove Question Document:** `Question.deleteOne({ _id: question._id })`.

---

## 8. REST API Surface

All routes pass through `devAuth` middleware, which attaches `req.user`. Mutating routes are wrapped with `express-rate-limit` (100 requests per 15-minute window).

| Method | Endpoint | Query / Body Params | Description |
| :--- | :--- | :--- | :--- |
| **GET** | `/api/users/me` | None | Returns active demo identity ("You") with reputation & profile data |
| **GET** | `/api/users/:id/profile` | None | Public profile with user's questions, answers, and reputation |
| **GET** | `/api/questions` | `?search=&tag=&sort=newest\|votes\|unanswered&page=&limit=` | Filterable, searchable, paginated questions list |
| **POST** | `/api/questions` | `{ title, body, tags }` | Create question (generates unique slug, initial counters = 0) |
| **GET** | `/api/questions/:slug` | None | Question detail with populated author, `myVote`, answers, and comments |
| **PUT** | `/api/questions/:id` | `{ title, body, tags }` | Edit own question (`authorId` check required) |
| **DELETE** | `/api/questions/:id` | None | Delete own question with full cascading cleanup |
| **POST** | `/api/questions/:id/answers` | `{ body }` | Add answer (increments `answerCount`, generates notification) |
| **PUT** | `/api/answers/:id` | `{ body }` | Edit own answer (`authorId` check required) |
| **DELETE** | `/api/answers/:id` | None | Delete own answer with orphan cleanup and counter decrement |
| **POST** | `/api/answers/:id/accept`| None | Mark/unmark accepted answer (asker only; updates reputation) |
| **PUT** | `/api/votes` | `{ targetType, targetId, value }` | Cast, flip, or withdraw vote |
| **POST** | `/api/comments` | `{ targetType, targetId, body }` | Post a comment on question or answer |
| **DELETE** | `/api/comments/:id` | None | Remove own comment |
| **GET** | `/api/tags` | None | Returns top tags with associated question counts |
| **GET** | `/api/notifications` | None | Lists notifications for the active user ("You") |
| **PATCH** | `/api/notifications/:id/read` | None | Marks individual notification as read |
| **PATCH** | `/api/notifications/read-all` | None | Marks all notifications as read |
| **POST** | `/api/flags` | `{ targetType, targetId, reason, details }` | File a moderation flag on inappropriate content |

---

## 9. Secure Markdown & Code Rendering Pipeline

To guarantee complete immunity against Stored Cross-Site Scripting (XSS):

1. **Parser & Component Structure:**
   ```jsx
   import ReactMarkdown from 'react-markdown';
   import remarkGfm from 'remark-gfm';
   import rehypeHighlight from 'rehype-highlight';

   export function MarkdownRenderer({ content }) {
     return (
       <div className="prose prose-slate max-w-none dark:prose-invert">
         <ReactMarkdown
           remarkPlugins={[remarkGfm]}
           rehypePlugins={[rehypeHighlight]}
         >
           {content}
         </ReactMarkdown>
       </div>
     );
   }
   ```
2. **Security Guarantees:**
   * `react-markdown` operates on an Abstract Syntax Tree (AST) and does **not** interpret raw HTML strings unless the optional `rehype-raw` plugin is explicitly supplied.
   * If a user writes `<script>alert('pwned')</script>` or `<img src=x onerror=alert(1)>`, `react-markdown` escapes the HTML entities and renders them harmlessly as inert plain text.
   * The codebase contains **zero** instances of `dangerouslySetInnerHTML`.
   * DOMPurify remains reserved as a secondary defense layer if raw HTML rendering is ever reintroduced in future milestones.

---

## 10. Seed Dataset Specification

The seed script (`npm run seed`) populates a realistic, interactive testbed:

1. **Users (6 total):**
   * **You** (`email: process.env.DEV_USER_EMAIL || "developer@example.com"`, `reputation: 125`, `role: 'user'`, `name: 'You (Demo)'`, `avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=You'`)
   * **Arjun Mehta** (`reputation: 840`, `role: 'admin'`, `avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=Arjun'`)
   * **Priya Sharma** (`reputation: 430`, `role: 'moderator'`, `avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=Priya'`)
   * **Rahul Verma** (`reputation: 215`, `role: 'user'`, `avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=Rahul'`)
   * **Sara Khan** (`reputation: 180`, `role: 'user'`, `avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=Sara'`)
   * **Vikram Patel** (`reputation: 95`, `role: 'user'`, `avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=Vikram'`)
2. **Questions:**
   * **Target Demo Question:** Authored by **"You"**:
     * **Title:** *"How to handle atomic counter increments and concurrency in MongoDB without transactions?"*
     * **Body:** *"When building a high-throughput Q&A system, we need to handle atomic counter increments and concurrency for post vote scores and user reputation. How do we ensure consistency without falling back to heavy distributed multi-document transactions?"*
     * **Tags:** `["mongodb", "nodejs", "concurrency"]`
     * **Contains 2 answers:** Answer 1 from Priya Sharma and Answer 2 from Rahul Verma (ready for demonstrating answer acceptance).
   * 4 additional diverse technical questions authored by seeded peers covering React hooks, Docker networking, CSS Grid, and TypeScript generics.
3. **Notifications:**
   * 3 unread notifications seeded specifically for **"You"**:
     1. `message: "Priya Sharma posted an answer to your question."` (`type: 'answer'`)
     2. `message: "Rahul Verma posted an answer to your question."` (`type: 'answer'`)
     3. `message: "Arjun Mehta upvoted your question (+5 reputation)."` (`type: 'vote'`)

---

## 11. Verification & Acceptance Checklist

### Test 1: Concurrency & Double-Click Vote Test
* **Objective:** Verify that rapid, simultaneous voting requests cannot produce duplicate votes or score discrepancies.
* **Procedure:**
  1. Trigger 2 simultaneous HTTP `PUT /api/votes` requests using `Promise.all` targeting the same question/answer with `value: 1`.
  2. Verify that exactly one request succeeds (`200 OK`) and the concurrent request handles the unique compound index violation (`E11000`) without crashing or double-incrementing.
  3. Verify `voteScore` on the target document increased by exactly `1`.
  4. Verify the author's `reputation` increased by the exact single-award amount.

### Test 2: Stored XSS Neutralization Test
* **Objective:** Ensure injected script tags and malicious attributes cannot execute in the browser.
* **Payloads Tested:**
  * `<script>window.__xss_vulnerable = true;</script>`
  * `<img src="invalid-image" onerror="window.__xss_vulnerable = true;" />`
  * `[Click me](javascript:alert(1))`
* **Procedure:**
  1. Post a question and answer containing the above payloads in the body.
  2. Load the question detail page in the browser.
  3. Inspect `window.__xss_vulnerable` in the developer console (must remain `undefined`).
  4. Verify the script text appears escaped as visible code or inert text.

### Test 3: Text Search & Multi-Sort Validation
* **Objective:** Verify MongoDB text indexing, token stemming, and relevance ranking.
* **Procedure:**
  1. Query `GET /api/questions?search=atomic+concurrency`.
  2. Confirm the demo question appears in results with matched text score.
  3. Query `GET /api/questions?sort=unanswered` $\rightarrow$ Confirm questions with `answerCount: 0` are returned.
  4. Query `GET /api/questions?tag=mongodb` $\rightarrow$ Confirm accurate tag filtering.

### Test 4: Asker Acceptance & Reputation Flow
* **Objective:** Verify answer acceptance lifecycle.
* **Procedure:**
  1. As the demo identity ("You"), navigate to your seeded question with 2 answers.
  2. Click **"Accept Answer"** on Priya's answer.
  3. Confirm Priya's answer displays the green accepted badge and pins to the top of the answer list.
  4. Confirm Priya's reputation increments by `+15` and your reputation increments by `+2`.
  5. Toggle acceptance off $\rightarrow$ Confirm reputation deductions (`-15` and `-2`).
