# Frontend Pre-Flight Verification Checklist & Quality Gate

This quality gate MUST be fully ticked and formally signed off before full page assembly begins.

---

## Pre-Flight Gate Items

- [ ] **1. Design System Approval**
  * `docs/design/DESIGN.md` and `docs/design/STITCH_SOURCE.md` reviewed and approved by the user.
- [ ] **2. Stitch Reference Media**
  * Stitch reference screenshot saved in `docs/design/questions_feed.png`.
- [ ] **3. Client Scaffolding**
  * `/client` directory scaffolded with Vite + React 18 + `react-router-dom` v6 + `zustand` + `react-hook-form` + `axios`.
  * Shared Axios instance created with baseURL `http://localhost:5000/api` and `withCredentials: true`.
- [ ] **4. shadcn/ui Initialized & Fully Re-Themed**
  * Components installed: `button`, `badge`, `card`, `avatar`, `dropdown-menu`, `dialog`, `tabs`, `tooltip`, `skeleton`, `sonner`.
  * Theme CSS custom variables in `index.css` completely overridden with `DESIGN.md` tokens (zero default shadcn zinc/slate leakage).
- [ ] **5. Tailwind Configuration Extended**
  * `tailwind.config.js` extended with semantic color tokens (`primary`, `surface`, `border`, etc.), Space Grotesk / Inter typography, and Stitch box-shadow elevations.
- [ ] **6. Typography & CDN Preconnect**
  * `index.html` loads Google Fonts for `Inter`, `Space Grotesk`, and `JetBrains Mono` with proper preconnect links.
- [ ] **7. Component Kit Built & Visualized**
  * All shared components in `COMPONENT_KIT.md` built.
  * Dedicated `/style-guide` route rendered displaying every component across all states (default, hover, focus, active, loading, disabled, error).
- [ ] **8. Safe MarkdownRenderer Built & Tested**
  * `react-markdown` + `remark-gfm` + `rehype-highlight` configured.
  * No `rehype-raw`, zero `dangerouslySetInnerHTML`.
  * Injected script payloads render safely as escaped plain text without execution.
- [ ] **9. Visual Review & Comparison**
  * Running dev server at 1440px viewport compared side-by-side against Stitch reference and approved by user.
- [ ] **10. Version Control Milestone Commit**
  * Clean git commit recorded once the style guide is approved.

---

> **QUALITY GATE STOP NOTICE:**  
> Development halts after completing items 1–6 and 7–8 for the `/style-guide` review. Full page construction (Questions feed, Question detail, Ask question, Tags, Profile, Notifications) will only begin once this gate is formally approved.
