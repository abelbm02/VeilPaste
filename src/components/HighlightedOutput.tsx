import type { ReactNode } from 'react';
import type { DetectionMatch, RuleCategory } from '../types/sanitizer';

interface HighlightedOutputProps {
  originalText: string;
  sanitizedText: string;
  matches: DetectionMatch[];
  highlightEnabled: boolean;
}

const CATEGORY_BADGE: Record<RuleCategory, string> = {
  secrets:
    'bg-rose-500/15 text-rose-700 ring-1 ring-rose-500/30 dark:bg-rose-500/20 dark:text-rose-300',
  financial:
    'bg-amber-500/15 text-amber-800 ring-1 ring-amber-500/30 dark:bg-amber-500/20 dark:text-amber-300',
  pii: 'bg-indigo-500/15 text-indigo-700 ring-1 ring-indigo-500/30 dark:bg-indigo-500/20 dark:text-indigo-300',
  network:
    'bg-sky-500/15 text-sky-700 ring-1 ring-sky-500/30 dark:bg-sky-500/20 dark:text-sky-300',
  custom:
    'bg-emerald-500/15 text-emerald-700 ring-1 ring-emerald-500/30 dark:bg-emerald-500/20 dark:text-emerald-300',
};

export function HighlightedOutput({
  originalText,
  sanitizedText,
  matches,
  highlightEnabled,
}: HighlightedOutputProps) {
  if (!originalText) {
    return (
      <div className="flex h-full min-h-[260px] flex-col items-center justify-center p-6 text-center text-slate-400 dark:text-slate-500">
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
          Sanitized output will appear here
        </p>
        <p className="mt-1 max-w-xs text-xs">
          Paste logs, JSON, or text on the left — or pick a sample above to see
          instant detection.
        </p>
      </div>
    );
  }

  if (!highlightEnabled || matches.length === 0) {
    return (
      <pre className="whitespace-pre-wrap break-words font-mono text-[13px] leading-relaxed text-slate-800 dark:text-slate-200">
        {sanitizedText}
      </pre>
    );
  }

  const segments: ReactNode[] = [];
  let cursor = 0;

  matches.forEach((match, idx) => {
    if (match.start > cursor) {
      segments.push(originalText.slice(cursor, match.start));
    }
    segments.push(
      <mark
        key={`${match.id}-${idx}`}
        title={`${match.ruleName} (${match.category})`}
        className={`rounded px-1 py-0.5 font-semibold ${CATEGORY_BADGE[match.category]}`}
      >
        {match.replacement}
      </mark>
    );
    cursor = match.end;
  });

  if (cursor < originalText.length) {
    segments.push(originalText.slice(cursor));
  }

  return (
    <pre className="whitespace-pre-wrap break-words font-mono text-[13px] leading-relaxed text-slate-800 dark:text-slate-200">
      {segments}
    </pre>
  );
}

