<div align="center">

# VeilPaste

**Privacy-first PII, secret & log sanitizer — 100% client-side with zero server uploads.**

[![License: MIT](https://img.shields.io/badge/License-MIT-indigo.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-blue.svg)](https://www.typescriptlang.org/)
[![Privacy](https://img.shields.io/badge/Privacy-100%25%20Local-emerald.svg)](#privacy-architecture)

</div>

---

## Why VeilPaste?

Every day, developers, support engineers, and analysts paste **stack traces, JSON payloads, `.env` snippets, and customer tickets** into Slack, GitHub Issues, Jira, or AI assistants. Doing so risks leaking API keys, JWTs, database URIs, customer emails, credit cards, or internal IP addresses.

Generic redaction tools replace everything with `***`, destroying the context needed to debug. **VeilPaste** solves both problems:

- **Consistent Tokenization (`[EMAIL_1]`, `[IP_1]`, `[API_KEY_1]`):** Preserves relationships across logs and payloads so debugging still makes sense.
- **100% Local & Offline:** Everything runs in your browser. Zero network requests, zero telemetry, zero accounts.
- **Reversible Unmasking:** Paste back a colleague's or AI's reply referencing `[EMAIL_1]` and restore the original values locally in one click.

---

## Key Features

- **17+ Built-in Detectors:** AWS keys (`AKIA...`), GitHub tokens (`ghp_`, `github_pat_`), Stripe keys, Slack tokens, `sk-` API keys, PEM private keys, JWTs, DB connection URIs, URL query secrets, `.env` secret assignments, Emails, IPv4/IPv6, Phone numbers, IBANs, UUIDs, and **Luhn-validated** credit card numbers.
- **Optional Shannon Entropy Pass:** Catch unknown high-entropy secrets that don't match known prefixes.
- **Three Masking Modes:**
  - **Tokens:** `[EMAIL_1]` (consistent & reversible)
  - **Synthetic:** `user1@example.test`, `192.0.2.27` (RFC-reserved documentation values)
  - **Redact:** `••••••••`
- **Interactive Inspector & Allowlist:** Review every detected entity, toggle value visibility against shoulder-surfing, or click **Allow** to ignore false positives.
- **Custom Regex Rules:** Add, test, and persist your own patterns (e.g., `CUST-\d{6}`) with built-in ReDoS/empty-match safety checks.
- **Import / Export & Persistence:** Drag & drop `.txt`, `.log`, `.json`, `.env`, or `.csv` files; export sanitized output; import/export rulebooks as JSON; preferences saved in `localStorage`.
- **Modern SaaS UX:** Light & Dark mode, responsive layout (mobile, tablet, desktop), keyboard shortcut (`Ctrl+Enter` / `Cmd+Enter` to copy), and WCAG-friendly controls.

---

## Screenshots

> To capture fresh screenshots for your fork or release notes:
> 1. Run `npm run dev` and open `http://localhost:5173`.
> 2. Click **Samples → API Error & Stack Trace** to populate realistic test data.
> 3. Capture both Light and Dark mode views using your browser DevTools (`Ctrl+Shift+P` → *Capture full size screenshot*) and save them under `docs/screenshots/`.

---

## Getting Started

### Prerequisites

- **Node.js** 20+ and **npm** 10+

### Installation

```bash
git clone https://github.com/your-username/veilpaste.git
cd veilpaste
npm install
```

### Running Locally

```bash
# Start development server
npm run dev

# Run unit tests
npx vitest run

# Type-check and build for production
npm run build

# Preview production build
npm run preview
```

---

## Tech Stack

- **Framework:** [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **Build Tool:** [Vite](https://vite.dev/)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/)
- **Icons:** [Lucide React](https://lucide.dev/)
- **Testing:** [Vitest](https://vitest.dev/)

---

## Project Structure

```text
├── src/
│   ├── components/
│   │   ├── DetectionsPanel.tsx   # Live entity inspector & allowlist actions
│   │   ├── Header.tsx            # Navigation, privacy badge & theme toggle
│   │   ├── HighlightedOutput.tsx # Color-coded sanitized preview
│   │   ├── MaskingToolbar.tsx    # Mode selector, samples & file upload
│   │   ├── RulesModal.tsx        # Built-in rules, custom regex & config I/O
│   │   └── UnmaskView.tsx        # Reversible token restoration workspace
│   ├── data/
│   │   ├── rules.ts              # Built-in secret & PII detection rules
│   │   └── samples.ts            # 1-click sample payloads
│   ├── engine/
│   │   ├── sanitizer.ts          # Core detection, overlap & masking engine
│   │   └── sanitizer.test.ts     # Vitest unit test suite
│   ├── types/
│   │   └── sanitizer.ts          # TypeScript domain types
│   ├── utils/
│   │   ├── storage.ts            # localStorage persistence & config parser
│   │   └── validators.ts         # Luhn check, Shannon entropy & safe regex
│   ├── App.tsx                   # Main application shell
│   └── index.css                 # Tailwind CSS configuration
├── CHANGELOG.md
├── CONTRIBUTING.md
├── LICENSE
└── package.json
```

---

## Privacy Architecture

VeilPaste has **no backend**. All regex matching, Luhn validation, entropy scoring, and token vaulting run synchronously in your browser's memory. Preferences (theme, custom rules, allowlist) are stored exclusively in your browser's `localStorage`.

---

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.

## License

MIT License — Copyright (c) 2026 **Abel Blanco Muñoz**. See [LICENSE](LICENSE) for details.
