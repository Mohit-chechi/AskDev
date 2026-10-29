# Workspace Agent Directives & Constraints

## Strict UI Layout Freeze
- **Navbar (`client/src/components/layout/Navbar.jsx`)**: LOCKED. Never change or modify the navbar under any circumstances unless the user explicitly and specifically instructs to modify the navbar AND explicitly confirms the change.
- **Left Sidebar (`client/src/components/layout/Sidebar.jsx`)**: LOCKED. Never change or modify the sidebar under any circumstances unless the user explicitly and specifically instructs to modify the sidebar AND explicitly confirms the change.
- Even if the user shares a new design mockup, screenshot, code page, or template that includes a different navbar or sidebar, **DO NOT CHANGE** either component. Keep them exactly as implemented. Only work on page contents, components, or features requested outside of the locked navbar and sidebar.

## Backend Constraints
- **Zero Modifications to `server/`**: Backend code is strictly frozen unless an explicit backend task is requested.
