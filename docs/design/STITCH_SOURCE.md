# Stitch Design Source of Truth: Modern Developer Q&A Platform

**Stitch Project ID:** `projects/4106446678811818188`  
**Title:** Modern Developer Q&A Platform (DevQuery)  
**URL:** `https://stitch.withgoogle.com/u/4/projects/4106446678811818188?pli=1`  
**Target Device:** Desktop (1280px - 1440px baseline) with fluid responsive reflow  
**Export Timestamp:** 2026-10-28T19:32:00Z  

---

## 1. Screen Registry

| Screen ID | Label & Role | Dimensions | State / Type | Source Asset |
| :--- | :--- | :--- | :--- | :--- |
| `099dec9088c44a84883cb62cc0e7f4bf` | **Questions Feed (Primary Desktop)** | 1280x2036 | Favourite / Clean State | `screens/099dec9088c44a84883cb62cc0e7f4bf` |
| `0febfdbdd6c84e9bb1e81e1028e95251` | **Question Detail — DevQuery** | 1280x3879 | Favourite / Multi-answer + Comments | `screens/0febfdbdd6c84e9bb1e81e1028e95251` |
| `cb5ff5dfa59d4504a4e6dee7daf51b4f` | **Question Detail — Accepted (Priya)**| 1280x2862 | Favourite / Accepted Solved State | `screens/cb5ff5dfa59d4504a4e6dee7daf51b4f` |
| `40f2160a6b364406af9040e1e7f3a0bf` | **Ask a Question — DevQuery** | 1280x1334 | Favourite / Markdown Form View | `screens/40f2160a6b364406af9040e1e7f3a0bf` |
| `7e9943d72b79480393ade1d61eb26099` | **Tags Directory — DevQuery** | 1280x1024 | Favourite / Grid Catalog | `screens/7e9943d72b79480393ade1d61eb26099` |
| `ee4f661f62e84ee6961019355cb247ca` | **404 Not Found — DevQuery** | 1280x1024 | Favourite / Error State | `screens/ee4f661f62e84ee6961019355cb247ca` |
| `72d749a75ba346ea9a9f61751f4cf9e8` | **Aarav Sharma — Profile (DevQuery)** | 2560x2880 | Favourite / Full User Profile View | `screens/72d749a75ba346ea9a9f61751f4cf9e8` |
| `f651ae7fcf214586b73a61d33034ec2f` | **Questions Feed — Mobile** | 390x1297 | Favourite / Mobile Rail | `screens/f651ae7fcf214586b73a61d33034ec2f` |

---

## 2. Raw Stitch Design Tokens (`designMd`)

### 2.1 Colors
```yaml
colors:
  surface: '#faf8ff'
  surface-dim: '#d2d9f4'
  surface-bright: '#faf8ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f3ff'
  surface-container: '#eaedff'
  surface-container-high: '#e2e7ff'
  surface-container-highest: '#dae2fd'
  on-surface: '#131b2e'
  on-surface-variant: '#464555'
  inverse-surface: '#283044'
  inverse-on-surface: '#eef0ff'
  outline: '#777587'
  outline-variant: '#c7c4d8'
  surface-tint: '#4d44e3'
  primary: '#3525cd'              # Dark primary accent: #4338ca / #4f46e5 in CSS
  on-primary: '#ffffff'
  primary-container: '#4f46e5'    # Indigo-600
  on-primary-container: '#dad7ff'
  inverse-primary: '#c3c0ff'
  secondary: '#006c49'            # Emerald-600 / #10b981
  on-secondary: '#ffffff'
  secondary-container: '#6cf8bb'
  on-secondary-container: '#00714d'
  tertiary: '#3130c0'
  on-tertiary: '#ffffff'
  tertiary-container: '#4b4dd8'
  on-tertiary-container: '#d9d8ff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  background: '#faf8ff'           # Canvas fill: #f8fafc (Slate 50)
  on-background: '#131b2e'
  surface-variant: '#dae2fd'
```

### 2.2 Typography Scale
```yaml
typography:
  headline-xl:
    fontFamily: Space Grotesk / Inter
    fontSize: 2rem (32px)
    fontWeight: '700'
    lineHeight: 2.5rem (40px)
    letterSpacing: -0.03em
  headline-lg:
    fontFamily: Space Grotesk / Inter
    fontSize: 1.5rem (24px)
    fontWeight: '600'
    lineHeight: 2rem (32px)
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Space Grotesk / Inter
    fontSize: 1.25rem (20px)
    fontWeight: '600'
    lineHeight: 1.75rem (28px)
  headline-sm:
    fontFamily: Space Grotesk / Inter
    fontSize: 1.125rem (18px)
    fontWeight: '600'
    lineHeight: 1.5rem (24px)
  body-lg:
    fontFamily: Inter
    fontSize: 1rem (16px)
    fontWeight: '400'
    lineHeight: 1.625rem (26px)
  body-md:
    fontFamily: Inter
    fontSize: 0.875rem (14px)
    fontWeight: '400'
    lineHeight: 1.375rem (22px)
  body-sm:
    fontFamily: Inter
    fontSize: 0.75rem (12px)
    fontWeight: '400'
    lineHeight: 1.125rem (18px)
  label-lg:
    fontFamily: Inter
    fontSize: 0.875rem (14px)
    fontWeight: '600'
    lineHeight: 1.25rem (20px)
  label-md:
    fontFamily: Inter
    fontSize: 0.75rem (12px)
    fontWeight: '500'
    lineHeight: 1rem (16px)
  label-sm:
    fontFamily: Inter
    fontSize: 0.6875rem (11px)
    fontWeight: '500'
    lineHeight: 0.875rem (14px)
  mono:
    fontFamily: JetBrains Mono / ui-monospace
```

### 2.3 Curvature (`roundedness`) & Spacing
```yaml
rounded:
  sm: 0.125rem (2px)
  DEFAULT: 0.25rem (4px)
  md: 0.375rem (6px)
  lg: 0.5rem (8px)
  xl: 0.75rem (12px)
  full: 9999px (pill)
spacing:
  space-xs: 0.25rem (4px)
  space-sm: 0.5rem (8px)
  space-md: 1rem (16px)
  space-lg: 1.5rem (24px)
  space-xl: 2rem (32px)
  gutter: 1.5rem (24px)
  margin: 1.5rem (24px)
```

---

## 3. Screen-by-Screen Component Inventory

### Screen A: Questions Feed (`099dec9088c44a84883cb62cc0e7f4bf`)
* **Header / Navbar:**
  * Fixed top container: `h-16`, `bg-white/95 backdrop-blur-md`, `border-b border-slate-200/80`.
  * Logo mark: 36x36px rounded-xl gradient (`from-indigo-600 via-indigo-500 to-violet-500`), white terminal icon, live online dot (`bg-emerald-400 ring-2 ring-white`).
  * App Name: `DevQuery` in `Space Grotesk` font-bold text-xl, pill badge `hub` (`bg-indigo-50 text-indigo-700 text-[10px] font-mono font-bold`).
  * Search bar: `max-w-2xl`, input `bg-slate-100/80` with `/` keyboard shortcut badge (`kbd` tag in JetBrains Mono).
  * CTA: `Ask Question` with `.glow-primary-btn` (`bg-gradient-to-tr from-indigo-600 to-violet-600`, shadow `0 6px 20px -2px rgba(124, 58, 237, 0.35)`).
  * Notifications bell: `text-slate-500 hover:text-slate-900`, pink unread badge dot (`bg-pink-500`).
  * User profile pill / avatar: `32x32px` rounded-full with `ring-2 ring-indigo-500/30`.
  * Accent separator: `h-[2px] w-full bg-gradient-to-r from-indigo-500 via-violet-500 to-pink-500`.
* **Sidebar (`w-56 fixed left-0 top-[66px]`):**
  * `Feeds` group: Questions (active item has `bg-indigo-50 text-indigo-700 font-semibold border border-indigo-100` and right-hand active dot `w-1.5 h-1.5 rounded-full bg-indigo-600`).
  * `Community` group: Tags, Users, Bookmarks (neutral `text-slate-600 hover:bg-slate-50`).
  * Activity widget card: `rounded-xl bg-gradient-to-br from-indigo-50/70 to-violet-50/70 border border-indigo-100/80`, pulsing green live indicator dot.
* **Feed Hero / Controls:**
  * Card container: `bg-white rounded-xl border border-slate-200/80 p-6 shadow-sm`.
  * Title: `All Questions` with total count pill (`bg-slate-100 text-slate-700 font-mono text-[11px] font-semibold`).
  * Sort Tabs: `bg-slate-200/60 p-1 rounded-xl` containing `Newest`, `Active`, `Most Voted`, `Unanswered` (Active tab has white pill background + pulsing dot indicator).
  * Filter Trigger button: `bg-white border border-slate-200 text-slate-700 text-xs shadow-2xs`.
* **Feed Item Card (`.feed-card`):**
  * Border: `border border-slate-200/90 rounded-xl p-5 sm:p-6 bg-white`.
  * Metrics Column (`w-28 p-2.5 rounded-xl bg-slate-50/80 border border-slate-100`):
    * Votes: Big bold number (`text-xl font-bold text-slate-900`) + label `votes`.
    * Answers Pill:
      * If Solved: `bg-emerald-500 text-white font-mono text-xs font-semibold` with checkmark.
      * If Unsolved but has answers: `bg-indigo-50 border border-indigo-200 text-indigo-700 font-mono text-xs`.
      * If 0 answers: `bg-slate-100/90 border border-dashed border-slate-300 text-slate-500 font-mono text-xs`.
    * Views: `text-slate-400 font-mono text-[11px]`.
  * Content Body:
    * Status flair: `🔥 Trending` (`bg-amber-50 text-amber-700`), `✔ Solved` (`bg-emerald-50 text-emerald-700`).
    * Title: `font-bold text-lg text-slate-900 hover:text-indigo-600`.
    * Excerpt: `text-slate-600 text-sm line-clamp-2`.
    * Tags: pastel pills with `#` prefix (e.g. `#react` `bg-cyan-50 text-cyan-800`, `#next.js` `bg-purple-50 text-purple-800`, `#typescript` `bg-blue-50 text-blue-800`).
    * Author metadata: avatar, username, reputation pill (`✦ 14.2k` in `bg-amber-50 text-amber-800`), relative timestamp (`3h ago`).

### Screen B: Question Detail (`0febfdbdd6c84e9bb1e81e1028e95251`) & Accepted (`cb5ff5dfa59d4504a4e6dee7daf51b4f`)
* **Vote Control Column (Left of post):**
  * Chevron Up / Chevron Down buttons (`w-10 h-10 rounded-xl bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600`).
  * Big central score: `font-mono text-xl font-bold text-slate-900`.
  * Bookmark button + share icon.
* **Accepted Answer Card:**
  * Container styling: `bg-emerald-50/20 border-2 border-emerald-500/80 rounded-xl p-6 relative`.
  * Pinned Accepted Badge: `inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500 text-white font-mono text-xs font-bold rounded-lg`.
  * Asker "Accepted Solution" checkmark button.
* **Answers Section:**
  * Header: `[N] Answers` with sort dropdown (`Highest score`, `Date created`).
  * Code blocks: `bg-[#0F172A]` dark slate background with syntax highlighted tokens, copy button in top-right.
  * Inline comments list: indented, `text-xs text-slate-600 border-t border-slate-100 py-2`.

### Screen C: Ask Question Form (`40f2160a6b364406af9040e1e7f3a0bf`)
* **Card Container:** `bg-white border border-slate-200/90 rounded-xl p-8`.
* **Title Input:** `font-semibold text-lg text-slate-900 border border-slate-200 focus:border-indigo-500 rounded-xl p-3.5`.
* **Markdown Editor Toolbar:** Tabs for `Write` and `Preview`, formatting action icons (bold, italic, code block, quote, bullet, link).
* **Tag Input:** Auto-suggest chip input with pill tags.
* **Side Guidance Card:** `bg-indigo-50/60 border border-indigo-100 rounded-xl p-5 text-sm text-indigo-900`.

### Screen D: Tags Directory (`7e9943d72b79480393ade1d61eb26099`)
* **Grid:** 4-column responsive grid (`grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4`).
* **Tag Card:** `bg-white border border-slate-200 rounded-xl p-4 hover:border-indigo-400 hover:shadow-sm`.
  * Tag chip at top (`#tagname`), brief description, question count pill at bottom (`[N] questions`).
