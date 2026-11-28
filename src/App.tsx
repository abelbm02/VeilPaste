import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  Highlighter,
  Info,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { DetectionsPanel } from './components/DetectionsPanel';
import { Header } from './components/Header';
import { HighlightedOutput } from './components/HighlightedOutput';
import { MaskingToolbar } from './components/MaskingToolbar';
import { RulesModal } from './components/RulesModal';
import { UnmaskView } from './components/UnmaskView';
import { BUILTIN_RULES } from './data/rules';
import { sanitizeText } from './engine/sanitizer';
import type { DetectionRule, UserPreferences } from './types/sanitizer';
import {
  DEFAULT_PREFERENCES,
  loadPreferences,
  parseImportedConfig,
  savePreferences,
} from './utils/storage';

interface ToastState {
  type: 'success' | 'error' | 'info';
  message: string;
}

const MAX_FILE_BYTES = 2 * 1024 * 1024; // 2 MB client-side safety limit

export function App() {
  const [prefs, setPrefs] = useState<UserPreferences>(() => loadPreferences());
  const [inputText, setInputText] = useState('');
  const [activeTab, setActiveTab] = useState<'sanitize' | 'unmask'>('sanitize');
  const [highlightEnabled, setHighlightEnabled] = useState(true);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback(
    (type: ToastState['type'], message: string) => {
      setToast({ type, message });
    },
    []
  );

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(id);
  }, [toast]);

  // Persist preferences
  useEffect(() => {
    savePreferences(prefs);
  }, [prefs]);

  // Resolve and apply theme
  const [systemDark, setSystemDark] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const resolvedTheme: 'light' | 'dark' =
    prefs.theme === 'system' ? (systemDark ? 'dark' : 'light') : prefs.theme;

  useEffect(() => {
    document.documentElement.classList.toggle('dark', resolvedTheme === 'dark');
  }, [resolvedTheme]);

  // Combine built-in + custom rules with persisted enable/disable state
  const allRules: DetectionRule[] = useMemo(() => {
    const disabledSet = new Set(prefs.disabledRuleIds);
    const builtins = BUILTIN_RULES.map((rule) => ({
      ...rule,
      enabled: !disabledSet.has(rule.id),
    }));
    return [...prefs.customRules, ...builtins];
  }, [prefs.customRules, prefs.disabledRuleIds]);

  const activeRulesCount = useMemo(
    () => allRules.filter((r) => r.enabled).length,
    [allRules]
  );

  // Run sanitization locally in real time
  const result = useMemo(
    () =>
      sanitizeText(inputText, {
        rules: allRules,
        mode: prefs.maskingMode,
        allowlist: prefs.allowlist,
        detectHighEntropy: prefs.detectHighEntropy,
      }),
    [
      inputText,
      allRules,
      prefs.maskingMode,
      prefs.allowlist,
      prefs.detectHighEntropy,
    ]
  );

  const copyToClipboard = useCallback(
    async (text: string, label = 'Sanitized output') => {
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
        showToast('success', `${label} copied to clipboard.`);
      } catch {
        showToast('error', 'Clipboard permission denied. Select and copy manually.');
      }
    },
    [showToast]
  );

  // Ctrl+Enter / Cmd+Enter shortcut to copy sanitized output
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && activeTab === 'sanitize') {
        if (result.sanitizedText) {
          e.preventDefault();
          copyToClipboard(result.sanitizedText);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, result.sanitizedText, copyToClipboard]);

  function handleFileImport(file: File) {
    if (file.size > MAX_FILE_BYTES) {
      showToast('error', 'File is larger than 2 MB. Please paste a smaller excerpt.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      setInputText(content);
      setActiveTab('sanitize');
      showToast('info', `Loaded "${file.name}" locally.`);
    };
    reader.onerror = () => {
      showToast('error', `Could not read "${file.name}".`);
    };
    reader.readAsText(file);
  }

  function handleDownloadSanitized() {
    if (!result.sanitizedText) return;
    const blob = new Blob([result.sanitizedText], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sanitized-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('success', 'Downloaded sanitized output.');
  }

  function handleExportConfig() {
    const blob = new Blob([JSON.stringify(prefs, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'veilpaste-config.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('success', 'Exported rules & allowlist config.');
  }

  function handleImportConfig(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const { prefs: imported, error } = parseImportedConfig(text);
      if (error || !imported) {
        showToast('error', error ?? 'Invalid config file.');
        return;
      }
      setPrefs((prev) => ({ ...prev, ...imported }));
      showToast('success', 'Configuration imported successfully.');
    };
    reader.readAsText(file);
  }

  function handleToggleRule(ruleId: string) {
    const isCustom = prefs.customRules.some((r) => r.id === ruleId);
    if (isCustom) {
      setPrefs((prev) => ({
        ...prev,
        customRules: prev.customRules.map((r) =>
          r.id === ruleId ? { ...r, enabled: !r.enabled } : r
        ),
      }));
      return;
    }

    setPrefs((prev) => {
      const exists = prev.disabledRuleIds.includes(ruleId);
      return {
        ...prev,
        disabledRuleIds: exists
          ? prev.disabledRuleIds.filter((id) => id !== ruleId)
          : [...prev.disabledRuleIds, ruleId],
      };
    });
  }

  function handleAllowlistValue(value: string) {
    setPrefs((prev) => {
      if (prev.allowlist.includes(value)) return prev;
      return { ...prev, allowlist: [...prev.allowlist, value] };
    });
    showToast('info', `Added "${value}" to allowlist.`);
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        vaultCount={result.vault.length}
        resolvedTheme={resolvedTheme}
        onToggleTheme={() =>
          setPrefs((prev) => ({
            ...prev,
            theme: resolvedTheme === 'dark' ? 'light' : 'dark',
          }))
        }
        onOpenRules={() => setRulesOpen(true)}
        activeRulesCount={activeRulesCount}
        totalRulesCount={allRules.length}
      />

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 px-4 py-5 sm:px-6">
        {activeTab === 'sanitize' ? (
          <>
            <MaskingToolbar
              mode={prefs.maskingMode}
              onModeChange={(mode) =>
                setPrefs((prev) => ({ ...prev, maskingMode: mode }))
              }
              detectHighEntropy={prefs.detectHighEntropy}
              onToggleHighEntropy={() =>
                setPrefs((prev) => ({
                  ...prev,
                  detectHighEntropy: !prev.detectHighEntropy,
                }))
              }
              onLoadSample={(content, title) => {
                setInputText(content);
                showToast('info', `Loaded sample: ${title}`);
              }}
              onFileUpload={handleFileImport}
            />

            <div className="grid flex-1 gap-4 lg:grid-cols-12">
              {/* Editors: Input + Output */}
              <div className="grid gap-4 md:grid-cols-2 lg:col-span-9">
                {/* Raw Input */}
                <section
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    const file = e.dataTransfer.files?.[0];
                    if (file) handleFileImport(file);
                  }}
                  className={`flex flex-col overflow-hidden rounded-2xl border bg-white shadow-2xs transition dark:bg-slate-900/70 ${
                    isDragging
                      ? 'border-indigo-500 ring-2 ring-indigo-500/30'
                      : 'border-slate-200/90 dark:border-slate-800/90'
                  }`}
                >
                  <div className="flex items-center justify-between border-b border-slate-200/80 px-4 py-2.5 dark:border-slate-800/80">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Original Input
                      </span>
                      {inputText && (
                        <span className="text-[11px] text-slate-400 dark:text-slate-500">
                          {inputText.length.toLocaleString()} chars
                        </span>
                      )}
                    </div>
                    {inputText && (
                      <button
                        type="button"
                        onClick={() => setInputText('')}
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Clear
                      </button>
                    )}
                  </div>

                  <textarea
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Paste logs, stack traces, JSON, .env snippets, or drag & drop a file here..."
                    aria-label="Original text to sanitize"
                    spellCheck={false}
                    className="min-h-[340px] w-full flex-1 resize-none bg-transparent p-4 font-mono text-[13px] leading-relaxed text-slate-800 placeholder:text-slate-400 focus:outline-none dark:text-slate-200 dark:placeholder:text-slate-500 lg:min-h-[460px]"
                  />
                </section>

                {/* Sanitized Output */}
                <section className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs dark:border-slate-800/90 dark:bg-slate-900/70">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 px-4 py-2 dark:border-slate-800/80">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Sanitized Output
                      </span>
                      <button
                        type="button"
                        onClick={() => setHighlightEnabled((v) => !v)}
                        aria-pressed={highlightEnabled}
                        title="Toggle inline token highlights"
                        className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium transition ${
                          highlightEnabled
                            ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                            : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
                        }`}
                      >
                        <Highlighter className="h-3 w-3" aria-hidden="true" />
                        Highlights
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={!result.sanitizedText}
                        onClick={handleDownloadSanitized}
                        title="Download sanitized .txt"
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        <span className="hidden sm:inline">Export</span>
                      </button>

                      <button
                        type="button"
                        disabled={!result.sanitizedText}
                        onClick={() => copyToClipboard(result.sanitizedText)}
                        title="Copy sanitized output (Ctrl+Enter)"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white shadow-2xs transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {copied ? (
                          <>
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            Copy Safe
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="min-h-[340px] flex-1 overflow-auto p-4 lg:min-h-[460px]">
                    <HighlightedOutput
                      originalText={inputText}
                      sanitizedText={result.sanitizedText}
                      matches={result.matches}
                      highlightEnabled={highlightEnabled}
                    />
                  </div>
                </section>
              </div>

              {/* Detections Inspector */}
              <div className="lg:col-span-3">
                <DetectionsPanel
                  result={result}
                  onAllowlistValue={handleAllowlistValue}
                  hasInput={Boolean(inputText)}
                />
              </div>
            </div>
          </>
        ) : (
          <UnmaskView vault={result.vault} onCopy={copyToClipboard} />
        )}
      </main>

      <footer className="border-t border-slate-200/80 py-3 text-center text-xs text-slate-500 dark:border-slate-800/80 dark:text-slate-400">
        VeilPaste runs 100% offline in your browser. Tip: press{' '}
        <kbd className="rounded border border-slate-300 bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] dark:border-slate-700 dark:bg-slate-800">
          Ctrl
        </kbd>{' '}
        +{' '}
        <kbd className="rounded border border-slate-300 bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] dark:border-slate-700 dark:bg-slate-800">
          Enter
        </kbd>{' '}
        to copy sanitized output.
      </footer>

      <RulesModal
        isOpen={rulesOpen}
        onClose={() => setRulesOpen(false)}
        rules={allRules}
        onToggleRule={handleToggleRule}
        onAddCustomRule={(rule) => {
          setPrefs((prev) => ({
            ...prev,
            customRules: [rule, ...prev.customRules],
          }));
          showToast('success', `Added custom rule "${rule.name}".`);
        }}
        onDeleteCustomRule={(ruleId) => {
          setPrefs((prev) => ({
            ...prev,
            customRules: prev.customRules.filter((r) => r.id !== ruleId),
          }));
          showToast('info', 'Custom rule deleted.');
        }}
        allowlist={prefs.allowlist}
        onAddAllowlist={handleAllowlistValue}
        onRemoveAllowlist={(val) =>
          setPrefs((prev) => ({
            ...prev,
            allowlist: prev.allowlist.filter((item) => item !== val),
          }))
        }
        onExportConfig={handleExportConfig}
        onImportConfig={handleImportConfig}
        onResetDefaults={() => {
          setPrefs(DEFAULT_PREFERENCES);
          showToast('info', 'Preferences reset to defaults.');
        }}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-4 z-50 flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-800 shadow-lg dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        >
          {toast.type === 'success' && (
            <CheckCircle2 className="h-4 w-4 text-emerald-500" aria-hidden="true" />
          )}
          {toast.type === 'error' && (
            <XCircle className="h-4 w-4 text-rose-500" aria-hidden="true" />
          )}
          {toast.type === 'info' && (
            <Info className="h-4 w-4 text-indigo-500" aria-hidden="true" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}

export default App;
