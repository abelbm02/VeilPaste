import { Check, Copy, RotateCcw, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { unmaskText } from '../engine/sanitizer';
import type { VaultEntry } from '../types/sanitizer';

interface UnmaskViewProps {
  vault: VaultEntry[];
  onCopy: (text: string, label?: string) => void;
}

export function UnmaskView({ vault, onCopy }: UnmaskViewProps) {
  const [replyInput, setReplyInput] = useState('');
  const [copied, setCopied] = useState(false);

  const { restoredText, restoredCount } = useMemo(
    () => unmaskText(replyInput, vault),
    [replyInput, vault]
  );

  function handleCopy() {
    if (!restoredText) return;
    onCopy(restoredText, 'Restored reply');
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-2 rounded-2xl border border-indigo-200/80 bg-indigo-50/60 p-4 dark:border-indigo-500/20 dark:bg-indigo-500/10 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-sm font-semibold text-indigo-950 dark:text-indigo-200">
            Reversible Token Unmasking
          </h2>
          <p className="text-xs text-indigo-800/80 dark:text-indigo-300/80">
            Paste a reply containing placeholders like{' '}
            <code className="rounded bg-white/70 px-1 py-0.5 font-mono dark:bg-slate-900/60">
              [EMAIL_1]
            </code>{' '}
            or{' '}
            <code className="rounded bg-white/70 px-1 py-0.5 font-mono dark:bg-slate-900/60">
              [IP_1]
            </code>{' '}
            to restore original values locally using your active session vault ({vault.length}{' '}
            {vault.length === 1 ? 'token' : 'tokens'}).
          </p>
        </div>

        {vault.length > 0 && !replyInput && (
          <button
            type="button"
            onClick={() =>
              setReplyInput(
                `Looks like ${vault[0].token} triggered the rate limit. Please verify ${
                  vault[1]?.token ?? vault[0].token
                } in your dashboard.`
              )
            }
            className="shrink-0 rounded-lg border border-indigo-300 bg-white px-3 py-1.5 text-xs font-medium text-indigo-700 transition hover:bg-indigo-50 dark:border-indigo-500/40 dark:bg-slate-900 dark:text-indigo-300 dark:hover:bg-slate-800"
          >
            Try Example Reply
          </button>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Input */}
        <section className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs dark:border-slate-800/90 dark:bg-slate-900/70">
          <div className="flex items-center justify-between border-b border-slate-200/80 px-4 py-2.5 dark:border-slate-800/80">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Masked Reply Input
            </span>
            {replyInput && (
              <button
                type="button"
                onClick={() => setReplyInput('')}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear
              </button>
            )}
          </div>
          <textarea
            value={replyInput}
            onChange={(e) => setReplyInput(e.target.value)}
            placeholder="Paste a response from an AI assistant, GitHub issue, or colleague..."
            aria-label="Masked reply input"
            className="min-h-[300px] w-full flex-1 resize-none bg-transparent p-4 font-mono text-[13px] leading-relaxed text-slate-800 placeholder:text-slate-400 focus:outline-none dark:text-slate-200 dark:placeholder:text-slate-500"
          />
        </section>

        {/* Output */}
        <section className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs dark:border-slate-800/90 dark:bg-slate-900/70">
          <div className="flex items-center justify-between border-b border-slate-200/80 px-4 py-2.5 dark:border-slate-800/80">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Restored Output
              </span>
              {restoredCount > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
                  <RotateCcw className="h-3 w-3" />
                  {restoredCount} restored
                </span>
              )}
            </div>
            <button
              type="button"
              disabled={!restoredText}
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy Restored
                </>
              )}
            </button>
          </div>

          <div className="min-h-[300px] flex-1 overflow-auto p-4">
            {restoredText ? (
              <pre className="whitespace-pre-wrap break-words font-mono text-[13px] leading-relaxed text-slate-800 dark:text-slate-200">
                {restoredText}
              </pre>
            ) : (
              <div className="flex h-full min-h-[260px] items-center justify-center text-center text-xs text-slate-400 dark:text-slate-500">
                Restored text will appear here automatically.
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

