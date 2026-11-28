import type { DetectionRule, UserPreferences } from '../types/sanitizer';

const STORAGE_KEY = 'veilpaste_preferences_v1';

export const DEFAULT_PREFERENCES: UserPreferences = {
  theme: 'system',
  maskingMode: 'token',
  detectHighEntropy: false,
  preserveFormat: true,
  disabledRuleIds: ['uuid'],
  allowlist: [],
  customRules: [],
};

export function loadPreferences(): UserPreferences {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    return {
      theme:
        parsed.theme === 'light' ||
        parsed.theme === 'dark' ||
        parsed.theme === 'system'
          ? parsed.theme
          : DEFAULT_PREFERENCES.theme,
      maskingMode:
        parsed.maskingMode === 'token' ||
        parsed.maskingMode === 'synthetic' ||
        parsed.maskingMode === 'redact'
          ? parsed.maskingMode
          : DEFAULT_PREFERENCES.maskingMode,
      detectHighEntropy: Boolean(parsed.detectHighEntropy),
      preserveFormat:
        typeof parsed.preserveFormat === 'boolean'
          ? parsed.preserveFormat
          : true,
      disabledRuleIds: Array.isArray(parsed.disabledRuleIds)
        ? parsed.disabledRuleIds.filter((id): id is string => typeof id === 'string')
        : DEFAULT_PREFERENCES.disabledRuleIds,
      allowlist: Array.isArray(parsed.allowlist)
        ? parsed.allowlist.filter((item): item is string => typeof item === 'string')
        : [],
      customRules: Array.isArray(parsed.customRules)
        ? parsed.customRules.filter(isValidCustomRule)
        : [],
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function savePreferences(prefs: UserPreferences): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

function isValidCustomRule(rule: unknown): rule is DetectionRule {
  if (!rule || typeof rule !== 'object') return false;
  const r = rule as Record<string, unknown>;
  return (
    typeof r.id === 'string' &&
    typeof r.name === 'string' &&
    typeof r.tokenPrefix === 'string' &&
    typeof r.pattern === 'string' &&
    typeof r.enabled === 'boolean'
  );
}

export function parseImportedConfig(
  jsonText: string
): { prefs: Partial<UserPreferences> | null; error: string | null } {
  try {
    const parsed = JSON.parse(jsonText) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') {
      return { prefs: null, error: 'Configuration must be a JSON object.' };
    }
    const result: Partial<UserPreferences> = {};
    if (Array.isArray(parsed.allowlist)) {
      result.allowlist = parsed.allowlist.filter(
        (x): x is string => typeof x === 'string' && x.trim().length > 0
      );
    }
    if (Array.isArray(parsed.disabledRuleIds)) {
      result.disabledRuleIds = parsed.disabledRuleIds.filter(
        (x): x is string => typeof x === 'string'
      );
    }
    if (Array.isArray(parsed.customRules)) {
      result.customRules = parsed.customRules.filter(isValidCustomRule);
    }
    if (
      parsed.maskingMode === 'token' ||
      parsed.maskingMode === 'synthetic' ||
      parsed.maskingMode === 'redact'
    ) {
      result.maskingMode = parsed.maskingMode;
    }
    if (typeof parsed.detectHighEntropy === 'boolean') {
      result.detectHighEntropy = parsed.detectHighEntropy;
    }
    return { prefs: result, error: null };
  } catch {
    return { prefs: null, error: 'Invalid JSON file format.' };
  }
}

