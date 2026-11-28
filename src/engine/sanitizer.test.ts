import { describe, expect, it } from 'vitest';
import { BUILTIN_RULES } from '../data/rules';
import { sanitizeText, unmaskText } from './sanitizer';
import { compileSafeRegex, isValidLuhn } from '../utils/validators';

describe('VeilPaste sanitization engine', () => {
  it('replaces repeated PII consistently with indexed tokens and supports unmasking', () => {
    const input =
      'User alice@acme.io logged in from 203.0.113.5. Notifying alice@acme.io.';
    const result = sanitizeText(input, {
      rules: BUILTIN_RULES,
      mode: 'token',
      allowlist: [],
    });

    expect(result.sanitizedText).toBe(
      'User [EMAIL_1] logged in from [IP_1]. Notifying [EMAIL_1].'
    );
    expect(result.stats.totalMatches).toBe(3);
    expect(result.stats.uniqueSecrets).toBe(2);

    const reply = 'Please ask [EMAIL_1] to check IP [IP_1].';
    const unmasked = unmaskText(reply, result.vault);
    expect(unmasked.restoredText).toBe(
      'Please ask alice@acme.io to check IP 203.0.113.5.'
    );
    expect(unmasked.restoredCount).toBe(2);
  });

  it('validates credit cards with Luhn to avoid false positives on random numbers', () => {
    expect(isValidLuhn('4532 0151 1283 0366')).toBe(true);
    expect(isValidLuhn('4532 0151 1283 0367')).toBe(false);

    const input = 'Valid: 4532 0151 1283 0366, Tracking: 1234567890123456';
    const result = sanitizeText(input, {
      rules: BUILTIN_RULES,
      mode: 'token',
      allowlist: [],
    });

    expect(result.sanitizedText).toContain('[CARD_1]');
    expect(result.sanitizedText).toContain('1234567890123456');
  });

  it('respects allowlist entries and ignores benign local IPs', () => {
    const input =
      'Local: 127.0.0.1, Prod: 198.51.100.22, Support: support@veilpaste.dev';
    const result = sanitizeText(input, {
      rules: BUILTIN_RULES,
      mode: 'token',
      allowlist: ['support@veilpaste.dev'],
    });

    expect(result.sanitizedText).toBe(
      'Local: 127.0.0.1, Prod: [IP_1], Support: support@veilpaste.dev'
    );
  });

  it('supports synthetic and redact masking modes', () => {
    const input = 'Contact bob@company.org at 198.51.100.10';
    const synthetic = sanitizeText(input, {
      rules: BUILTIN_RULES,
      mode: 'synthetic',
      allowlist: [],
    });
    expect(synthetic.sanitizedText).toBe('Contact user1@example.test at 192.0.2.27');

    const redacted = sanitizeText(input, {
      rules: BUILTIN_RULES,
      mode: 'redact',
      allowlist: [],
    });
    expect(redacted.sanitizedText).not.toContain('bob@company.org');
    expect(redacted.sanitizedText).toContain('•');
  });

  it('rejects empty or invalid custom regex patterns safely', () => {
    expect(compileSafeRegex('').error).toBeTruthy();
    expect(compileSafeRegex('(a*)*$').error).toBeTruthy();
    expect(compileSafeRegex('[unclosed').error).toBeTruthy();
    expect(compileSafeRegex('CUST-\\d{4}', 'g').regex).toBeInstanceOf(RegExp);
  });
});

