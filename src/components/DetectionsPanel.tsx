import { Eye, EyeOff, ShieldAlert, ShieldCheck, Unlock } from 'lucide-react';
import { useState } from 'react';
import type { RuleCategory, SanitizeResult } from '../types/sanitizer';

interface DetectionsPanelProps {
  result: SanitizeResult;
  onAllowlistValue: (value: string) => void;
  hasInput: boolean;
}

const CATEGORY_DOT: Record<RuleCategory, string> = {
  secrets: 'bg-rose-500',
  financial: 'bg-amber-500',
  pii: 'bg-indigo-500',
  network: 'bg-sky-500',
  custom: 'bg-emerald-500',
};

export function DetectionsPanel({
  result,
  onAllowlistValue,
  hasInput,
}: DetectionsPanelProps) {
  const [revealOriginals, setRevealOriginals] = useState(false);

  return (
    <aside
      aria-label="Detected sensitive entities"
      className="flex flex-col rounded-2xl border border-slate-200/90 bg-white shadow-2xs dark:border-slate-800/90 dark:bg-slate-900/70"
    >
      <div className="flex items-center justify-between border-b border-slate-200/80 px-4 py-3 dark:border-slate-800/80">
        <div className="flex items-center gap-2">
          {result.stats.totalMatches > 0 ? (
            <ShieldAlert className="h-4 w-4 text-rose-500" aria-hidden="true" />
          ) : (
            <ShieldCheck className="h-4 w-4 text-emerald-500" aria-hidden="true" />
          )}
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Detections
          </h2>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            {result.stats.totalMatches}
          </span>
        </div>

        {result.vault.length > 0 && (
          <button
            type="button"
            onClick={() => setRevealOriginals((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            {revealOriginals ? (
              <>
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                Hide values
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                Reveal values
              </>
            )}
          </button>
        )}
      </div>

      {/* Stats Strip */}
      {hasInput && (
        <div className="grid grid-cols-3 divide-x divide-slate-200/80 border-b border-slate-200/80 bg-slate-50/70 text-center dark:divide-slate-800/80 dark:border-slate-800/80 dark:bg-slate-950/40">
          <div className="px-2 py-2">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Unique
            </div>
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              {result.stats.uniqueSecrets}
            </div>
          </div>
          <div className="px-2 py-2">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              High Risk
            </div>
            <div className="text-sm font-semibold text-rose-600 dark:text-rose-400">
              {result.stats.bySeverity.high}
            </div>
          </div>
          <div className="px-2 py-2">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              PII / Net
            </div>
            <div className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
              {result.stats.byCategory.pii + result.stats.byCategory.network}
            </div>
          </div>
        </div>
      )}

      {/* Vault List */}
      <div className="max-h-[460px] overflow-y-auto p-3">
        {result.vault.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {hasInput
                ? 'No sensitive data detected with current rules.'
                : 'Nothing scanned yet.'}
            </p>
            {hasInput && (
              <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">
                Try enabling High-Entropy detection or adding a custom regex rule.
              </p>
            )}
          </div>
        ) : (
          <ul className="space-y-2">
            {result.vault.map((entry) => (
              <li
                key={entry.token}
                className="group rounded-xl border border-slate-200/80 bg-slate-50/70 p-2.5 transition hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950/60 dark:hover:border-slate-700"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${CATEGORY_DOT[entry.category]}`}
                        aria-hidden="true"
                      />
                      <span className="truncate font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {entry.token}
                      </span>
                      {entry.count > 1 && (
                        <span className="rounded bg-slate-200/80 px-1.5 py-0.2 text-[10px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          ×{entry.count}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      {entry.ruleName}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onAllowlistValue(entry.original)}
                    title="Allowlist this value (stop masking it)"
                    className="inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-600 transition hover:border-amber-300 hover:bg-amber-50 hover:text-amber-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-amber-500/40 dark:hover:bg-amber-500/10 dark:hover:text-amber-300"
                  >
                    <Unlock className="h-3 w-3" aria-hidden="true" />
                    Allow
                  </button>
                </div>

                <div className="mt-1.5 truncate rounded-md bg-white px-2 py-1 font-mono text-[11px] text-slate-600 dark:bg-slate-900 dark:text-slate-400">
                  {revealOriginals
                    ? entry.original
                    : `${entry.original.slice(0, 3)}${'•'.repeat(
                        Math.min(Math.max(entry.original.length - 5, 4), 16)
                      )}${entry.original.slice(-2)}`}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}

