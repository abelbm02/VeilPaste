# Changelog

All notable changes to **VeilPaste** will be documented in this file.

## [1.0.0] - 2026-11-28

### Added
- Core client-side sanitization engine with overlap resolution and consistent `[PREFIX_N]` tokenization.
- 17 built-in detection rules covering cloud keys, JWTs, DB URIs, emails, IPs, phone numbers, IBANs, and Luhn-validated credit cards.
- Optional Shannon entropy detector for unlabelled high-entropy secrets.
- Three masking modes: `Tokens` (reversible), `Synthetic` (RFC-reserved), and `Redact`.
- Reversible **Unmask Reply** workspace to restore original values from `[PREFIX_N]` tokens locally.
- Custom regex rule builder with safe compilation checks and allowlist management.
- Drag-and-drop file import, sanitized `.txt` export, JSON config import/export, and `localStorage` persistence.
- Responsive Light & Dark SaaS UI with `Ctrl+Enter` / `Cmd+Enter` copy shortcut.

