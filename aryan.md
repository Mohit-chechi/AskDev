# Aryan's Contribution Report — Authentication, Guest Popups, Security & Onboarding in AskDev

> **Task Summary:** *"I handled guest popups, secure login/registration, password scrambling, 12 avatars, and login spam limits."* → **Hands off once the user is signed in.**

## 1. Overview & Ownership Boundary

In the **AskDev** developer Q&A and community platform, I owned the end-to-end pre-authentication and onboarding pipeline—everything a visitor experiences from their first guest interaction until they are securely signed in and handed off to the main app. My work lets unauthenticated guests browse content freely, triggers contextual sign-in popups on protected actions, secures registration and login with password scrambling and anti-spam limits, lets newcomers pick from 12 built-in avatars, and transitions cleanly into an authenticated session.

Once login or registration completes and session state is hydrated, my module hands control over to the rest of the application—unlocking interactive features in place, navigating to any pending destination, or routing administrators into the isolated admin console.

## 2. Guest Popups & Contextual Sign-In Prompts

AskDev uses a browse-first guest model: visitors can read threads, discussions, communities, tags, and profiles without hitting a login wall, while write or social actions require an account. Instead of forcing jarring redirects that break reading context, I implemented a global **Guest Popup (`AuthModal`)** driven by Zustand.

- **Modal State Store (`client/src/store/useAuthModalStore.js`):** `useAuthModalStore` manages `isOpen`, `mode` (`'login'` or `'register'`), a contextual `reason` banner, and an optional `redirectTo` path. Any component can invoke `openAuthModal({ mode, reason, redirectTo })` whenever a guest triggers a protected action.
