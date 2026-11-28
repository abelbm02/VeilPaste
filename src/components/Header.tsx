import {
  Lock,
  Moon,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';

interface HeaderProps {
  activeTab: 'sanitize' | 'unmask';
  onTabChange: (tab: 'sanitize' | 'unmask') => void;
  vaultCount: number;
  resolvedTheme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenRules: () => void;
  activeRulesCount: number;
  totalRulesCount: number;
}

export function Header({
  activeTab,
  onTabChange,
  vaultCount,
  resolvedTheme,
  onToggleTheme,
  onOpenRules,
  activeRulesCount,
  totalRulesCount,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/85">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-600/25">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-semibold tracking-tight text-slate-900 dark:text-white sm:text-lg">
                VeilPaste
              </h1>
              <span
                className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                title="All processing happens locally in your browser. No data is ever sent to any server."
              >
                <Lock className="h-3 w-3" aria-hidden="true" />
                100% Local
              </span>
            </div>
            <p className="hidden text-xs text-slate-500 dark:text-slate-400 sm:block">
              Sanitize logs, JSON &amp; text before sharing — zero server uploads
            </p>
          </div>
        </div>

        {/* Center Mode Switcher */}
        <nav
          aria-label="Workspace mode"
          className="order-3 flex w-full items-center rounded-xl border border-slate-200 bg-slate-100/80 p-1 dark:border-slate-800 dark:bg-slate-900 sm:order-2 sm:w-auto"
        >
          <button
            type="button"
            onClick={() => onTabChange('sanitize')}
            aria-pressed={activeTab === 'sanitize'}
            className={`flex-1 rounded-lg px-3 py-1.5 text-xs font-medium transition-all sm:flex-initial sm:text-sm ${
              activeTab === 'sanitize'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            Sanitize
          </button>
          <button
            type="button"
            onClick={() => onTabChange('unmask')}
            aria-pressed={activeTab === 'unmask'}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all sm:flex-initial sm:text-sm ${
              activeTab === 'unmask'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Unmask Reply
            {vaultCount > 0 && (
              <span className="rounded-full bg-indigo-100 px-1.5 py-0.2 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                {vaultCount}
              </span>
            )}
          </button>
        </nav>

        {/* Right Controls */}
        <div className="order-2 flex items-center gap-2 sm:order-3">
          <button
            type="button"
            onClick={onOpenRules}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-2xs transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 sm:text-sm"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-indigo-500" aria-hidden="true" />
            <span>Rules</span>
            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {activeRulesCount}/{totalRulesCount}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode`}
            title={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode`}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-2xs transition hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white sm:h-9 sm:w-9"
          >
            {resolvedTheme === 'dark' ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

