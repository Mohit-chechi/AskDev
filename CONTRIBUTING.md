# Contributing to AskDev

Thank you for contributing to AskDev.

## Local Development

1. Copy environment templates and configure your values:
   - `server/.env.example` -> `server/.env`
   - `client/.env.example` -> `client/.env`
2. Install dependencies:
   ```bash
   npm --prefix server install
   npm --prefix client install
   ```
3. Run the backend and frontend locally:
   ```bash
   npm --prefix server run dev
   npm --prefix client run dev
   ```

## Verification Before Committing

- **Server unit tests:** `npm --prefix server test`
- **Client production build:** `npm --prefix client run build`

## Commit Convention

Use Conventional Commits:
- `feat(scope): ...` for new features
- `fix(scope): ...` for bug or validation fixes
- `perf(scope): ...` for performance or build improvements
- `style(scope): ...` for CSS/theme adjustments
- `test(scope): ...` for tests
- `chore(scope): ...` for tooling, cleanup, or config
- `docs(scope): ...` for documentation
