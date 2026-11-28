# Contributing to VeilPaste

Thank you for your interest in contributing to **VeilPaste**!

## Development Setup

1. Fork the repository and clone your fork.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the dev server:
   ```bash
   npm run dev
   ```
4. Run tests and checks before submitting a PR:
   ```bash
   npx vitest run
   npm run build
   npm run lint
   ```

## Adding a New Detection Rule

1. Add the rule definition in `src/data/rules.ts` with a clear `id`, `name`, `tokenPrefix`, `category`, `severity`, and `description`.
2. Ensure the regex pattern cannot match empty strings and avoids catastrophic backtracking.
3. Add unit tests in `src/engine/sanitizer.test.ts` covering both true positives and false-positive edge cases.

## Code Style

- Keep functions small, typed, and pure where possible.
- Never introduce external network calls or telemetry.
- Ensure all interactive elements are keyboard-accessible and have appropriate ARIA attributes.

