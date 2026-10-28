# Design System Specification: DevQuery (Modern Developer Q&A)

**Source Project:** Stitch `projects/4106446678811818188` ("Modern Developer Q&A Platform")  
**Design Contract Version:** 1.0.0  
**Target Viewport:** Desktop-first (1440px primary canvas, 1280px container max-width, fluid down to 375px mobile)

---

## 1. Visual Theme & Atmosphere

The design system establishes a high-density, authoritative developer workspace that combines the razor-sharp utility of modern engineering documentation with the tactile polish of next-generation developer tooling (like Linear, Vercel, and Raycast). Anchored by crisp white surfaces on a soft slate canvas (`#F8FAFC`), the interface avoids chaotic, heavy drop shadows in favor of 1px hairline division borders (`#E2E8F0`), purposeful typography hierarchy using Inter and Space Grotesk, and radiant state signifiers—most notably an electric Indigo primary interactive tone (`#4F46E5`), vibrant Emerald verification pills (`#10B981`) for solved solutions, and pastel tag chips. Micro-animations, subtle button gradients, and tabular figure metrics give the entire community an alive, immediate, and premium feel.

### Brand Identity: DevASK [hub]
* **Brand Name:** **DevASK** in bold `Space Grotesk`.
* **Hub Badge:** Pill badge reading `hub` (`bg-indigo-50 text-indigo-700 text-[10px] font-mono font-bold border border-indigo-200/60`).
* **Logo Mark:** 36x36px rounded-xl gradient (`from-indigo-600 via-indigo-500 to-violet-500`) containing a terminal icon and a live status dot (`bg-emerald-400 ring-2 ring-white`).

---

## 1.1 Answers Pill Three-State Logic (Live Data Contract)
1. **State A — Solved / Accepted Answer Exists (`isAccepted === true` or `acceptedAnswerId != null`):**  
   Solid Emerald pill (`bg-emerald-500 text-white font-mono text-xs font-semibold shadow-xs shadow-emerald-500/20`) with check icon and `[N] ans`.
2. **State B — Answered / Unsolved (`answerCount > 0` and no accepted answer):**  
   Soft Indigo pill (`bg-indigo-50 border border-indigo-200 text-indigo-700 font-mono text-xs font-semibold`) with `[N] answers`.
3. **State C — Unanswered (`answerCount === 0`):**  
   Dashed Slate pill (`bg-slate-100/90 border border-dashed border-slate-300 text-slate-500 font-mono text-xs font-medium`) with `0 answers`.

---

## 1.2 Derived Views (Non-Stitch Screen Specifications)

### A. Mobile Question Detail View *(Derived)*
* **Derivation Rule:** Stitch provided only the desktop detail screen and mobile feed. For the mobile question detail view, all elements use the exact same tokens.
* **Layout Reflow:**
  * The vertical left vote column transforms into a **horizontal vote bar** positioned directly above the question body (`flex items-center gap-4 bg-slate-50/80 p-2.5 rounded-xl border border-slate-100`).
  * Comments stack full-width below each post with `100%` width instead of indented gutters.
  * Answer acceptance checkmark sits prominently at the top-right of each answer card.

### B. User Profile & Notifications Views *(Derived)*
* **Derivation Rule:** Profile and Notifications screens are derived strictly from existing Stitch tokens. No new colors, font sizes, or border radii are introduced.
* **Profile Layout:**
  * Header card with `Avatar` (large `64x64px` with `ring-2 ring-indigo-500/30`), user name in `Space Grotesk` (`text-2xl font-bold`), bio, and a gold reputation pill (`bg-amber-50 text-amber-800 border border-amber-200 font-mono font-bold`).
  * Two tabbed lists (`Questions`, `Answers`) reusing the standard `QuestionCard` and answer summary cards.
* **Notifications Layout:**
  * Clean card list utilizing 1px `#E2E8F0` hairline dividers.
  * Unread items highlighted with a subtle `bg-indigo-50/40` tint and left blue accent bar.
  * Action button to *"Mark all as read"*.

---

## 2. Color Palette & Token Role Mapping

Every color token is mapped to CSS variables for shadcn/ui and semantic utility tokens in `tailwind.config.js`.

| Semantic Token Role | Hex / Value | HSL Equivalent | Source / Citation | Purpose & Component Usage |
| :--- | :--- | :--- | :--- | :--- |
| **`background`** | `#F8FAFC` | `210 40% 98%` | Stitch `designMd: background` (`#faf8ff` / `#f8fafc`) | Global canvas body background |
| **`surface`** | `#FFFFFF` | `0 0% 100%` | Stitch `surface-container-lowest` (`#ffffff`) | Question cards, sidebar, navbar, modals |
| **`surface-subtle`**| `#F1F5F9` | `210 40% 96%` | Stitch `designMd` / Slate-100 | Tag chip backgrounds, metric containers, code pill |
| **`surface-hover`** | `#F8FAFC` | `210 40% 98%` | *Derived* (50% lighter than subtle) | Table / list item hover background |
| **`border`** | `#E2E8F0` | `214 32% 91%` | Stitch `feed-card` border / Slate-200 | 1px hairline dividers and container boundaries |
| **`border-hover`** | `rgba(99,102,241,0.45)` | `239 84% 67% / 45%` | Stitch `.feed-card:hover` | Card hover border glow |
| **`primary`** | `#4F46E5` | `239 84% 67%` | Stitch `primary-container` (`#4f46e5`) | Primary CTAs, active tab dots, active links |
| **`primary-hover`** | `#4338CA` | `243 75% 59%` | Stitch `.glow-primary-btn:hover` | Button hover and pressed states |
| **`primary-subtle`**| `#EEF2FF` | `226 100% 97%` | Stitch `indigo-50` / `designMd` | Active sidebar nav pill, tag hover tint |
| **`secondary`** | `#10B981` | `160 84% 39%` | Stitch `secondary` (`#10b981` / Emerald 500) | Verified solution badges, accepted checks, online dot |
| **`secondary-subtle`**| `#ECFDF5` | `152 76% 96%` | Stitch `emerald-50` / `designMd` | Solved state highlight background wash |
| **`text-primary`** | `#0F172A` | `222 47% 11%` | Stitch `on-surface` (`#131b2e` / Slate 900) | Main headlines, question titles, active tab text |
| **`text-secondary`**| `#334155` | `215 25% 27%` | Stitch `text-slate-700` / Slate 700 | Body paragraphs, excerpts, form labels |
| **`text-muted`** | `#64748B` | `215 16% 47%` | Stitch `outline` / Slate-500 | Relative timestamps, view counts, inactive tabs |
| **`danger`** | `#EF4444` | `0 84% 60%` | Stitch `error` (`#ba1a1a` / Red-500) | Destructive buttons, error alerts, downvote active |
| **`danger-subtle`** | `#FEF2F2` | `0 86% 97%` | Stitch `error-container` / Red-50 | Error toast background, delete confirmation tint |
| **`accent-gradient`**| `linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)` | — | Stitch `.glow-primary-btn` | "Ask Question" primary CTA and brand mark |
| **`accent-strip`** | `linear-gradient(90deg, #6366f1, #a855f7, #ec4899)` | — | Stitch Header Accent Strip | 2px decorative band directly under navbar |

---

## 3. Typography Hierarchy

Fonts loaded via Google Fonts CDN:
1. **Headlines & Display:** `Space Grotesk` (weights 600, 700) with `-0.03em` letter-spacing.
2. **Body & UI Labels:** `Inter` (weights 400, 500, 600) with standard tracking.
3. **Code & Metrics:** `JetBrains Mono` / `ui-monospace` with tabular figures (`tnum`).

### Size & Weight Scale

| Role / Tag | Font Family | Size | Weight | Line Height | Tracking | Source / Citation |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Display / H1** | Space Grotesk | `2rem` (32px) | Bold (700) | `2.5rem` (40px) | `-0.03em` | Stitch `headline-xl` |
| **Page Title / H2**| Space Grotesk | `1.5rem` (24px) | Bold (700) | `2rem` (32px) | `-0.02em` | Stitch `headline-lg` |
| **Card Title / H3**| Space Grotesk | `1.125rem` (18px) | SemiBold (600) | `1.5rem` (24px) | `-0.01em` | Stitch `headline-sm` / `.feed-card h2` |
| **Body Large** | Inter | `1rem` (16px) | Regular (400) | `1.625rem` (26px) | Normal | Stitch `body-lg` |
| **Body Default** | Inter | `0.875rem` (14px) | Regular (400) | `1.375rem` (22px) | Normal | Stitch `body-md` / `.feed-card p` |
| **Body Small** | Inter | `0.75rem` (12px) | Regular (400) | `1.125rem` (18px) | Normal | Stitch `body-sm` |
| **Label Bold** | Inter | `0.875rem` (14px) | SemiBold (600) | `1.25rem` (20px) | `0.01em` | Stitch `label-lg` |
| **Label Medium** | Inter | `0.75rem` (12px) | Medium (500) | `1rem` (16px) | `0.01em` | Stitch `label-md` |
| **Meta / Tag Code**| JetBrains Mono | `0.6875rem` (11px)| SemiBold (600) | `0.875rem` (14px) | `0.02em` | Stitch `font-mono-code` |

---

## 4. Spacing, Curvature, Elevation & Shadows

### 4.1 Spacing Scale
* `space-xs`: `0.25rem` (4px) — micro gaps, inline badges
* `space-sm`: `0.5rem` (8px) — button padding Y, chip spacing
* `space-md`: `1rem` (16px) — standard card gaps, sidebar padding
* `space-lg`: `1.5rem` (24px) — card internal padding, grid gutters
* `space-xl`: `2rem` (32px) — page section vertical margin

### 4.2 Border Radii
* `rounded-sm`: `0.25rem` (4px) — tags, code pills, inline buttons
* `rounded-md`: `0.375rem` (6px) — inputs, tab trigger pills
* `rounded-lg`: `0.5rem` (8px) — dropdown menus, inner cards
* `rounded-xl`: `0.75rem` (12px) — feed cards, hero containers, sidebar pills
* `rounded-full`: `9999px` — avatars, online indicator dots, pill flairs

### 4.3 Elevation & Shadows (From Stitch CSS)
* **Feed Card Ambient Shadow:**  
  `box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04), 0 8px 24px -6px rgba(99, 102, 241, 0.07);`
* **Feed Card Hover Shadow:**  
  `box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05), 0 16px 32px -8px rgba(99, 102, 241, 0.15);`  
  `transform: translateY(-1px); transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);`
* **CTA Button Glow (`.glow-primary-btn`):**  
  `background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);`  
  `box-shadow: 0 2px 4px rgba(79, 70, 229, 0.2), 0 6px 20px -2px rgba(124, 58, 237, 0.35);`  
  `border-top: 1px solid rgba(255, 255, 255, 0.25);`
* **Dropdown / Modal Overlay:**  
  `box-shadow: 0 10px 25px -5px rgba(15, 23, 42, 0.1), 0 8px 10px -6px rgba(15, 23, 42, 0.05);`

---

## 5. Layout Architecture & Breakpoints

* **Container Max Width:** `1280px` (`max-w-7xl` centered with `mx-auto`).
* **Navbar:** Fixed `h-16` spanning `100vw`, `bg-white/95 backdrop-blur-md z-50`.
* **Sidebar:** Fixed `w-56` left rail starting at `top-[66px]`.
* **Main Content Area:** Padded left by `pl-56` on desktop; padded top by `pt-16`.
* **Desktop Grid (1440px primary target):**
  * Left Navigation: `w-56` (224px).
  * Main Column: `72%` flex-1 feed column.
  * Contextual Sidebar: `28%` column (community rules, trending tags, active users).
* **Tablet (768px - 1023px):** Collapses contextual sidebar; feed takes full width.
* **Mobile (< 768px):** Sidebar collapses into bottom/slide sheet; margins shrink to `1rem` (`px-4`).

---

## 6. Dark Mode Policy

* **Stitch Source Finding:** The Stitch project `projects/4106446678811818188` defines `colorMode: "LIGHT"` exclusively.
* **Contract Rule:** In compliance with Fidelity Rule 7 (*"If the Stitch design includes dark mode, implement both modes with a toggle. If it does not, note that in DESIGN.md and do NOT invent one"*), **Version 1 is strictly Light Mode**. No simulated or unverified dark palettes will be introduced.

---

## 7. Derivations & Screen Lineage

* **Desktop Question Detail (`/questions/:slug`):** Directly matched against Stitch screen `cb5ff5dfa59d4504a4e6dee7daf51b4f` ("Question Detail (Priya) — Modern DevHub").
* **Mobile Question Detail (`/questions/:slug`):** **DERIVED** per Condition 3. Stitch only provided desktop question detail and mobile feed. Mobile detail reflows the left vote column into a horizontal vote bar above post bodies, with comments stacking full-width.
* **User Profile Page (`/profile` & `/users/:id`):** Directly matched against official Stitch screen `72d749a75ba346ea9a9f61751f4cf9e8` ("Aarav Sharma — Profile (DevQuery)"), featuring profile hero, badges & achievements, streak tracking, and 8/4 grid layout.
* **Notifications Center (`/notifications`):** **DERIVED** per Condition 4 strictly using existing design tokens.
* **Ask Question Page (`/ask`):** Matched against Stitch screen `40f2160a6b364406af9040e1e7f3a0bf` ("Ask a Question — Stripe Editorial").
* **Tags Directory (`/tags`):** Matched against Stitch screen `7e9943d72b79480393ade1d61eb26099` ("Tags — Modern DevHub").
* **404 Not Found Page:** Matched against Stitch screen `ee4f661f62e84ee6961019355cb247ca` ("404 Not Found — Stripe Editorial").
