export type RuleCategory =
  | 'secrets'
  | 'pii'
  | 'network'
  | 'financial'
  | 'custom';

export type MaskingMode = 'token' | 'synthetic' | 'redact';

export type Severity = 'high' | 'medium' | 'low';

export interface DetectionRule {
  id: string;
  name: string;
  tokenPrefix: string;
  category: RuleCategory;
  severity: Severity;
  description: string;
  enabled: boolean;
  isCustom?: boolean;
  pattern: string;
  flags?: string;
}

export interface DetectionMatch {
  id: string;
  ruleId: string;
  ruleName: string;
  category: RuleCategory;
  severity: Severity;
  original: string;
  replacement: string;
  start: number;
  end: number;
}

export interface VaultEntry {
  token: string;
  original: string;
  ruleId: string;
  ruleName: string;
  category: RuleCategory;
  count: number;
}

export interface SanitizeResult {
  sanitizedText: string;
  matches: DetectionMatch[];
  vault: VaultEntry[];
  stats: {
    totalMatches: number;
    uniqueSecrets: number;
    byCategory: Record<RuleCategory, number>;
    bySeverity: Record<Severity, number>;
  };
}

export interface CustomRuleInput {
  name: string;
  tokenPrefix: string;
  pattern: string;
  flags?: string;
  severity?: Severity;
  description?: string;
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  maskingMode: MaskingMode;
  detectHighEntropy: boolean;
  preserveFormat: boolean;
  disabledRuleIds: string[];
  allowlist: string[];
  customRules: DetectionRule[];
}

export interface SamplePayload {
  id: string;
  title: string;
  subtitle: string;
  content: string;
}

