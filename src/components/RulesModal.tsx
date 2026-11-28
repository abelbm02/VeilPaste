import {
  Download,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { DetectionRule } from '../types/sanitizer';
import { compileSafeRegex } from '../utils/validators';

interface RulesModalProps {
  isOpen: boolean;
  onClose: () => void;
  rules: DetectionRule[];
  onToggleRule: (ruleId: string) => void;
  onAddCustomRule: (rule: DetectionRule) => void;
  onDeleteCustomRule: (ruleId: string) => void;
  allowlist: string[];
  onAddAllowlist: (value: string) => void;
  onRemoveAllowlist: (value: string) => void;
  onExportConfig: () => void;
  onImportConfig: (file: File) => void;
  onResetDefaults: () => void;
}

export function RulesModal({
  isOpen,
  onClose,
  rules,
  onToggleRule,
  onAddCustomRule,
  onDeleteCustomRule,
  allowlist,
  onAddAllowlist,
  onRemoveAllowlist,
  onExportConfig,
  onImportConfig,
  onResetDefaults,
}: RulesModalProps) {
  const [tab, setTab] = useState<'rules' | 'custom' | 'allowlist'>('rules');
  const [ruleName, setRuleName] = useState('');
  const [tokenPrefix, setTokenPrefix] = useState('CUSTOM');
  const [pattern, setPattern] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [allowInput, setAllowInput] = useState('');
  const importRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const builtinRules = rules.filter((r) => !r.isCustom);
  const customRules = rules.filter((r) => r.isCustom);

  function handleCreateRule(e: React.FormEvent) {
    e.preventDefault();
    const trimmedName = ruleName.trim();
    const trimmedPrefix = tokenPrefix
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9_]/g, '_');

    if (!trimmedName) {
      setFormError('Please provide a rule name.');
      return;
    }
    if (!trimmedPrefix) {
      setFormError('Token prefix must contain letters or numbers.');
      return;
    }

    const { error } = compileSafeRegex(pattern, 'g');
    if (error) {
      setFormError(error);
      return;
    }

    onAddCustomRule({
      id: `custom-${Date.now()}`,
      name: trimmedName,
      tokenPrefix: trimmedPrefix,
      category: 'custom',
      severity: 'medium',
      description: `Custom regex: /${pattern}/g`,
      enabled: true,
      isCustom: true,
      pattern,
      flags: 'g',
    });

    setRuleName('');
    setTokenPrefix('CUSTOM');
    setPattern('');
    setFormError(null);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rules-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div>
            <h2
              id="rules-modal-title"
              className="text-base font-semibold text-slate-900 dark:text-white"
            >
              Detection Rules &amp; Allowlist
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Saved automatically in your browser&apos;s localStorage.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 border-b border-slate-200 bg-slate-50/70 px-5 py-2 dark:border-slate-800 dark:bg-slate-950/50">
          {(
            [
              ['rules', `Built-in (${builtinRules.length})`],
              ['custom', `Custom Regex (${customRules.length})`],
              ['allowlist', `Allowlist (${allowlist.length})`],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                tab === key
                  ? 'bg-white text-indigo-600 shadow-2xs dark:bg-slate-800 dark:text-indigo-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {tab === 'rules' && (
            <ul className="space-y-2">
              {builtinRules.map((rule) => (
                <li
                  key={rule.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 p-3 dark:border-slate-800"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-slate-900 dark:text-white">
                        {rule.name}
                      </span>
                      <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        [{rule.tokenPrefix}_N]
                      </code>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {rule.description}
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    aria-label={`Toggle ${rule.name}`}
                    checked={rule.enabled}
                    onChange={() => onToggleRule(rule.id)}
                    className="h-4 w-4 shrink-0 cursor-pointer rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                </li>
              ))}
            </ul>
          )}

          {tab === 'custom' && (
            <div className="space-y-5">
              <form
                onSubmit={handleCreateRule}
                className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/50"
              >
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Add Custom Regex Rule
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Rule Name
                    </label>
                    <input
                      type="text"
                      value={ruleName}
                      onChange={(e) => setRuleName(e.target.value)}
                      placeholder="e.g. Internal Customer ID"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Token Prefix
                    </label>
                    <input
                      type="text"
                      value={tokenPrefix}
                      onChange={(e) => setTokenPrefix(e.target.value)}
                      placeholder="e.g. CUST_ID"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Regex Pattern (JavaScript syntax)
                  </label>
                  <input
                    type="text"
                    value={pattern}
                    onChange={(e) => {
                      setPattern(e.target.value);
                      if (formError) setFormError(null);
                    }}
                    placeholder="e.g. CUST-\d{6}"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                {formError && (
                  <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                    {formError}
                  </p>
                )}
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-500"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Rule
                </button>
              </form>

              {customRules.length === 0 ? (
                <p className="py-4 text-center text-xs text-slate-500 dark:text-slate-400">
                  No custom regex rules yet. Create one above to mask internal IDs or hostnames.
                </p>
              ) : (
                <ul className="space-y-2">
                  {customRules.map((rule) => (
                    <li
                      key={rule.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-slate-900 dark:text-white">
                            {rule.name}
                          </span>
                          <code className="rounded bg-emerald-50 px-1.5 py-0.5 text-[11px] text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
                            [{rule.tokenPrefix}_N]
                          </code>
                        </div>
                        <p className="mt-0.5 truncate font-mono text-xs text-slate-500 dark:text-slate-400">
                          /{rule.pattern}/g
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          aria-label={`Toggle ${rule.name}`}
                          checked={rule.enabled}
                          onChange={() => onToggleRule(rule.id)}
                          className="h-4 w-4 cursor-pointer rounded border-slate-300 text-indigo-600"
                        />
                        <button
                          type="button"
                          onClick={() => onDeleteCustomRule(rule.id)}
                          aria-label={`Delete ${rule.name}`}
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {tab === 'allowlist' && (
            <div className="space-y-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const val = allowInput.trim();
                  if (!val) return;
                  onAddAllowlist(val);
                  setAllowInput('');
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={allowInput}
                  onChange={(e) => setAllowInput(e.target.value)}
                  placeholder="Exact value to ignore (e.g. support@company.com)"
                  className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-500"
                >
                  Add
                </button>
              </form>

              {allowlist.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                  Allowlist is empty. Click &ldquo;Allow&rdquo; on any detected entity or add one above.
                </p>
              ) : (
                <ul className="flex flex-wrap gap-2">
                  {allowlist.map((val) => (
                    <li
                      key={val}
                      className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-mono text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      <span>{val}</span>
                      <button
                        type="button"
                        onClick={() => onRemoveAllowlist(val)}
                        aria-label={`Remove ${val} from allowlist`}
                        className="rounded-full p-0.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Footer: Config Import/Export & Reset */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50/70 px-5 py-3 dark:border-slate-800 dark:bg-slate-950/60">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onExportConfig}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Download className="h-3.5 w-3.5" />
              Export Config
            </button>

            <input
              ref={importRef}
              type="file"
              accept=".json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  onImportConfig(file);
                  e.target.value = '';
                }
              }}
            />
            <button
              type="button"
              onClick={() => importRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Upload className="h-3.5 w-3.5" />
              Import Config
            </button>
          </div>

          <button
            type="button"
            onClick={onResetDefaults}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 transition hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Defaults
          </button>
        </div>
      </div>
    </div>
  );
}

