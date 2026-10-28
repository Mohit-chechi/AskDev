# UI Standards & Quality Enforcement Rules

These standards apply to **ALL** frontend engineering within DevQuery. Any deviation constitutes an automatic build defect.

---

## 1. Color & Token Discipline

* **Zero Hardcoded Hex Codes:** Never write `#4F46E5`, `#10B981`, or `rgb(...)` directly inside component JSX/TSX. Use semantic Tailwind utility classes (`text-primary`, `bg-surface`, `border-border`, `bg-emerald-500`) or defined CSS custom variables.
* **FORBIDDEN Color Leakage:**
  * Do **not** use default Tailwind palette names casually (`bg-blue-500`, `text-slate-400`, `border-gray-200`) when a semantic token exists.
  * Default `shadcn/ui` zinc/slate starter variables must be completely overridden by `DESIGN.md` tokens.
* **One Accent Principle:** Indigo (`#4F46E5`) is the sole primary action color. Emerald (`#10B981`) is reserved exclusively for verified/accepted states. Neutrals are strictly for structure and typography contrast.

---

## 2. Interactive States & Motion Guidelines

* **Mandatory Triple State:** Every interactive button, link, and tab must declare:
  1. Default idle state.
  2. Hover state with `150ms cubic-bezier(0.16, 1, 0.3, 1)` ease transition.
  3. Focus-visible state with `ring-2 ring-primary ring-offset-2`.
  4. Active pressed state (e.g. `translate-y-[1px]` or slight scale/tone shift).
* **Hover Elevation Lift:** Feed cards lift by `-1px` on hover with a diffused colored shadow (`shadow-md shadow-indigo-500/10`) and border transition (`border-indigo-300`).

---

## 3. The Four-State Async List Lifecycle

Every data-driven container (Questions Feed, Question Answers, Comments, Tags, Notifications) must implement all four lifecycle states without exception:
1. **Skeleton Loading:** Shimmering layout-accurate placeholders (custom skeleton loader matching actual item dimensions, never generic spinning circles).
2. **Populated Content:** Clean, rendered content with proper keys and zero layout shift.
3. **Empty State:** Distinct, centered container with an informative icon, title, encouraging helper copy, and an actionable CTA button (e.g., *"No questions found. Be the first to ask!"*).
4. **Error State:** Friendly failure alert with retry button wired to the fetch action.

---

## 4. Typography & Icons

* **Typography Pairing:**
  * `Space Grotesk`: Page titles, card headlines, and brand logos (`font-display`).
  * `Inter`: Body copy, UI labels, buttons, navigation pills.
  * `JetBrains Mono`: Code blocks, inline code, tags, vote counts, view counts, and timestamps (`font-mono`).
* **Icons:**
  * Use `lucide-react` exclusively.
  * Icon dimensions: strictly `16px` (`w-4 h-4`) to `20px` (`w-5 h-5`).
  * Stroke width: strictly `2` (`strokeWidth={2}`).
* **Relative Timestamps:**
  * Display all timestamps relatively (`"asked 3 hours ago"`, `"answered yesterday"`), using a lightweight date utility or `date-fns`.

---

## 5. Responsive Target & Viewport Priorities

* **Desktop-First (1440px Primary):** Desktop 1440px is the primary visual benchmark. The layout must feel generous, expansive, and high-density with three columns (sidebar, feed, contextual rail).
* **Tablet (1024px / 768px):** Collapses contextual sidebar cleanly below feed; navigation rail remains accessible.
* **Mobile (375px):** Stacked single-column layout, zero horizontal overflow (`overflow-x-hidden`), touch targets $\ge 44\text{px}$.

---

## 6. Single-Identity (`devAuth`) State Integrity

* You are logged in as **"You (Demo)"** (`developer@example.com`).
* Never render disabled or dummy buttons on interactive actions: voting, answering, commenting, and answer acceptance are active and live.
* **Optimistic UI:** When voting, update the count and arrow color instantly; if the server rejects with an error, roll back smoothly and display a toast alert.
* **Self-Vote Protection:** If the user attempts to vote on their own post, intercept or display a helpful toast explanation (`"You cannot vote on your own post"`).
