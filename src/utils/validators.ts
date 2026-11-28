/**
 * Validates a credit card number candidate using the Luhn checksum algorithm.
 * Rejects strings that are not 13-19 digits after stripping spaces/hyphens.
 */
export function isValidLuhn(raw: string): boolean {
  const digits = raw.replace(/[\s-]/g, '');
  if (!/^\d{13,19}$/.test(digits)) return false;

  // Reject obvious repeated digits like 0000000000000000 or 1111111111111111
  if (/^(\d)\1+$/.test(digits)) return false;

  let sum = 0;
  let shouldDouble = false;

  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = Number(digits[i]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }

  return sum % 10 === 0;
}

/**
 * Calculates Shannon entropy (bits per character) of a string.
 * Useful for catching unknown high-entropy API secrets.
 */
export function shannonEntropy(str: string): number {
  if (!str) return 0;
  const freq = new Map<string, number>();
  for (const ch of str) {
    freq.set(ch, (freq.get(ch) ?? 0) + 1);
  }
  let entropy = 0;
  const len = str.length;
  for (const count of freq.values()) {
    const p = count / len;
    entropy -= p * Math.log2(p);
  }
  return entropy;
}

/**
 * Checks whether an IPv4 address is a non-sensitive loopback/unspecified address
 * that users typically want to keep unless explicitly targeted.
 */
export function isBenignLocalIp(ip: string): boolean {
  return ip === '127.0.0.1' || ip === '0.0.0.0';
}

/**
 * Safely compiles a user-supplied regex string without throwing uncaught errors.
 */
export function compileSafeRegex(
  pattern: string,
  flags = 'g'
): { regex: RegExp | null; error: string | null } {
  if (!pattern.trim()) {
    return { regex: null, error: 'Pattern cannot be empty.' };
  }
  try {
    const normalizedFlags = flags.includes('g') ? flags : `${flags}g`;
    const regex = new RegExp(pattern, normalizedFlags);
    // Guard against zero-length infinite matches
    if (regex.test('')) {
      return {
        regex: null,
        error: 'Pattern must not match empty strings.',
      };
    }
    regex.lastIndex = 0;
    return { regex, error: null };
  } catch (err) {
    return {
      regex: null,
      error: err instanceof Error ? err.message : 'Invalid regular expression.',
    };
  }
}

