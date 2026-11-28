import type {
  DetectionMatch,
  DetectionRule,
  MaskingMode,
  RuleCategory,
  SanitizeResult,
  Severity,
  VaultEntry,
} from '../types/sanitizer';
import {
  compileSafeRegex,
  isBenignLocalIp,
  isValidLuhn,
  shannonEntropy,
} from '../utils/validators';

interface RawCandidate {
  ruleId: string;
  ruleName: string;
  tokenPrefix: string;
  category: RuleCategory;
  severity: Severity;
  original: string;
  start: number;
  end: number;
  priority: number;
}

const SYNTHETIC_DOMAINS = ['example.test', 'sample.invalid', 'demo.local'];

function generateSyntheticValue(
  prefix: string,
  index: number,
  original: string
): string {
  switch (prefix) {
    case 'EMAIL': {
      const domain = SYNTHETIC_DOMAINS[(index - 1) % SYNTHETIC_DOMAINS.length];
      return `user${index}@${domain}`;
    }
    case 'IP': {
      // RFC 5737 TEST-NET-1 documentation block 192.0.2.x
      const lastOctet = ((index * 17) % 240) + 10;
      return `192.0.2.${lastOctet}`;
    }
    case 'IPV6':
      return `2001:db8::${index.toString(16)}`;
    case 'PHONE':
      return `+1-555-010-${String(1000 + index).slice(-4)}`;
    case 'CARD':
      return `4111-XXXX-XXXX-${String(1000 + index).slice(-4)}`;
    case 'IBAN':
      return `XX00DEMO0000000000${String(1000 + index)}`;
    case 'UUID':
      return `00000000-0000-4000-8000-${String(index).padStart(12, '0')}`;
    default: {
      const len = Math.min(Math.max(original.length, 8), 16);
      return `${prefix.toLowerCase()}_demo_${String(index).padStart(2, '0')}_${'x'.repeat(Math.max(2, len - 12))}`;
    }
  }
}

function generateReplacement(
  mode: MaskingMode,
  token: string,
  prefix: string,
  index: number,
  original: string
): string {
  if (mode === 'token') return token;
  if (mode === 'synthetic') return generateSyntheticValue(prefix, index, original);
  // redact mode
  const dotsLength = Math.min(Math.max(original.length, 6), 14);
  return '•'.repeat(dotsLength);
}

export interface SanitizeOptions {
  rules: DetectionRule[];
  mode: MaskingMode;
  allowlist: string[];
  detectHighEntropy?: boolean;
}

/**
 * Runs all enabled detection rules (plus optional Shannon entropy pass) on `input`
 * and produces sanitized text, match positions, and a reversible token vault.
 */
export function sanitizeText(
  input: string,
  options: SanitizeOptions
): SanitizeResult {
  if (!input) {
    return {
      sanitizedText: '',
      matches: [],
      vault: [],
      stats: {
        totalMatches: 0,
        uniqueSecrets: 0,
        byCategory: {
          secrets: 0,
          pii: 0,
          network: 0,
          financial: 0,
          custom: 0,
        },
        bySeverity: { high: 0, medium: 0, low: 0 },
      },
    };
  }

  const allowSet = new Set(
    options.allowlist.map((item) => item.trim()).filter(Boolean)
  );
  const candidates: RawCandidate[] = [];

  options.rules.forEach((rule, ruleIdx) => {
    if (!rule.enabled) return;
    const { regex } = compileSafeRegex(rule.pattern, rule.flags ?? 'g');
    if (!regex) return;

    const priority = rule.isCustom ? 1000 + (options.rules.length - ruleIdx) : options.rules.length - ruleIdx;
    let match: RegExpExecArray | null;
    let safetyCounter = 0;

    while ((match = regex.exec(input)) !== null) {
      safetyCounter++;
      if (safetyCounter > 10000) break;

      const value = match[0];
      if (!value) {
        regex.lastIndex++;
        continue;
      }

      if (allowSet.has(value)) continue;
      if (rule.id === 'credit-card' && !isValidLuhn(value)) continue;
      if (rule.id === 'ipv4' && isBenignLocalIp(value)) continue;

      candidates.push({
        ruleId: rule.id,
        ruleName: rule.name,
        tokenPrefix: rule.tokenPrefix,
        category: rule.category,
        severity: rule.severity,
        original: value,
        start: match.index,
        end: match.index + value.length,
        priority,
      });
    }
  });

  // Optional Shannon entropy pass for unlabelled high-entropy secrets (e.g., 24+ char random keys)
  if (options.detectHighEntropy) {
    const tokenRegex = /\b[A-Za-z0-9+/=_-]{24,}\b/g;
    let m: RegExpExecArray | null;
    while ((m = tokenRegex.exec(input)) !== null) {
      const value = m[0];
      if (allowSet.has(value)) continue;
      // Skip pure hex hashes or long camelCase/snake_case words with low entropy
      const hasMixedClasses =
        /[a-z]/.test(value) && /[A-Z]/.test(value) && /\d/.test(value);
      if (hasMixedClasses && shannonEntropy(value) >= 4.2) {
        candidates.push({
          ruleId: 'high-entropy-secret',
          ruleName: 'High-Entropy Secret',
          tokenPrefix: 'SECRET',
          category: 'secrets',
          severity: 'medium',
          original: value,
          start: m.index,
          end: m.index + value.length,
          priority: 0,
        });
      }
    }
  }

  // Sort by start ascending, then longer match first, then higher rule priority
  candidates.sort((a, b) => {
    if (a.start !== b.start) return a.start - b.start;
    const lenDiff = b.end - b.start - (a.end - a.start);
    if (lenDiff !== 0) return lenDiff;
    return b.priority - a.priority;
  });

  // Resolve overlaps greedily
  const accepted: RawCandidate[] = [];
  let lastEnd = -1;
  for (const cand of candidates) {
    if (cand.start >= lastEnd) {
      accepted.push(cand);
      lastEnd = cand.end;
    }
  }

  // Consistent replacement mapping per unique original value
  const prefixCounters = new Map<string, number>();
  const valueToVault = new Map<string, VaultEntry>();
  const valueToReplacement = new Map<string, string>();
  const matches: DetectionMatch[] = [];

  const byCategory: Record<RuleCategory, number> = {
    secrets: 0,
    pii: 0,
    network: 0,
    financial: 0,
    custom: 0,
  };
  const bySeverity: Record<Severity, number> = {
    high: 0,
    medium: 0,
    low: 0,
  };

  let output = '';
  let cursor = 0;

  accepted.forEach((cand, idx) => {
    output += input.slice(cursor, cand.start);

    let replacement = valueToReplacement.get(cand.original);
    let vaultEntry = valueToVault.get(cand.original);

    if (!replacement || !vaultEntry) {
      const nextCount = (prefixCounters.get(cand.tokenPrefix) ?? 0) + 1;
      prefixCounters.set(cand.tokenPrefix, nextCount);

      const token = `[${cand.tokenPrefix}_${nextCount}]`;
      replacement = generateReplacement(
        options.mode,
        token,
        cand.tokenPrefix,
        nextCount,
        cand.original
      );

      vaultEntry = {
        token,
        original: cand.original,
        ruleId: cand.ruleId,
        ruleName: cand.ruleName,
        category: cand.category,
        count: 1,
      };
      valueToVault.set(cand.original, vaultEntry);
      valueToReplacement.set(cand.original, replacement);
    } else {
      vaultEntry.count += 1;
    }

    output += replacement;
    cursor = cand.end;

    matches.push({
      id: `${cand.ruleId}-${idx}-${cand.start}`,
      ruleId: cand.ruleId,
      ruleName: cand.ruleName,
      category: cand.category,
      severity: cand.severity,
      original: cand.original,
      replacement,
      start: cand.start,
      end: cand.end,
    });

    byCategory[cand.category] += 1;
    bySeverity[cand.severity] += 1;
  });

  output += input.slice(cursor);

  return {
    sanitizedText: output,
    matches,
    vault: Array.from(valueToVault.values()),
    stats: {
      totalMatches: matches.length,
      uniqueSecrets: valueToVault.size,
      byCategory,
      bySeverity,
    },
  };
}

/**
 * Restores `[PREFIX_N]` tokens in a reply back to their original values using the local vault.
 */
export function unmaskText(text: string, vault: VaultEntry[]): {
  restoredText: string;
  restoredCount: number;
} {
  if (!text || vault.length === 0) {
    return { restoredText: text, restoredCount: 0 };
  }

  let restoredText = text;
  let restoredCount = 0;

  // Sort longest tokens first to avoid partial collisions
  const sorted = [...vault].sort((a, b) => b.token.length - a.token.length);

  for (const entry of sorted) {
    if (!restoredText.includes(entry.token)) continue;
    const parts = restoredText.split(entry.token);
    restoredCount += parts.length - 1;
    restoredText = parts.join(entry.original);
  }

  return { restoredText, restoredCount };
}

