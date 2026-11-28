import { Sparkles, Upload } from 'lucide-react';
import { useRef } from 'react';
import { SAMPLE_PAYLOADS } from '../data/samples';
import type { MaskingMode } from '../types/sanitizer';

interface MaskingToolbarProps {
  mode: MaskingMode;
  onModeChange: (mode: MaskingMode) => void;
  detectHighEntropy: boolean;
  onToggleHighEntropy: () => void;
  onLoadSample: (content: string, title: string) => void;
  onFileUpload: (file: File) => void;
}

const MODE_OPTIONS: { value: MaskingMode; label: string; hint: string }[] = [
  {
    value: 'token',
    label: 'Tokens',
    hint: '[EMAIL_1] — reversible',
  },
  {
    value: 'synthetic',
    label: 'Synthetic',
    hint: 'user1@example.test',
  },
  {
    value: 'redact',
    label: 'Redact',
    hint: '••••••••',
  },
];

export function MaskingToolbar({
  mode,
  onModeChange,
  detectHighEntropy,
  onToggleHighEntropy,
  onLoadSample,
  onFileUpload,
}: MaskingToolbarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-2xs dark:border-slate-800/90 dark:bg-slate-900/70 lg:flex-row lg:items-center lg:justify-between">
      {/* Left: Masking Style & High Entropy */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Mask style:
          </span>
          <div
            role="radiogroup"
            aria-label="Masking style"
            className="inline-flex rounded-xl border border-slate-200 bg-slate-100/80 p-0.5 dark:border-slate-800 dark:bg-slate-950"
          >
            {MODE_OPTIONS.map((opt) => {
              const active = mode === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  title={opt.hint}
                  onClick={() => onModeChange(opt.value)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                    active
                      ? 'bg-white text-indigo-600 shadow-2xs dark:bg-slate-800 dark:text-indigo-300'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200/80 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800/80">
          <input
            type="checkbox"
            checked={detectHighEntropy}
            onChange={onToggleHighEntropy}
            className="h-3.5 w-3.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          <span>High-entropy secrets</span>
        </label>
      </div>

      {/* Right: Samples & File Import */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400">
          <Sparkles className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
          Samples:
        </span>
        {SAMPLE_PAYLOADS.map((sample) => (
          <button
            key={sample.id}
            type="button"
            onClick={() => onLoadSample(sample.content, sample.title)}
            title={sample.subtitle}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50/70 hover:text-indigo-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:border-indigo-500/40 dark:hover:bg-indigo-500/10 dark:hover:text-indigo-300"
          >
            {sample.title}
          </button>
        ))}

        <input
          ref={fileInputRef}
          type="file"
          accept=".txt,.log,.json,.env,.md,.csv,.yml,.yaml,.xml"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) {
              onFileUpload(file);
              e.target.value = '';
            }
          }}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <Upload className="h-3.5 w-3.5" aria-hidden="true" />
          Import file
        </button>
      </div>
    </div>
  );
}

