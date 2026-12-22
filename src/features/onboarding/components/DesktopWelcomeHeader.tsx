import React from 'react';
import { ArrowRight, Moon, ShieldCheck, Sun } from 'lucide-react';
import { BrandLogo } from '../../../components/ui/BrandLogo';

interface DesktopWelcomeHeaderProps {
  version: string;
  isDark: boolean;
  onToggleQuick: () => void;
  onFinish: () => void;
}

export const DesktopWelcomeHeader: React.FC<DesktopWelcomeHeaderProps> = ({
  version,
  isDark,
  onToggleQuick,
  onFinish,
}) => {
  return (
    <header className="z-30 shrink-0 border-b border-[var(--color-border)] bg-[var(--color-bg)]/92 bg-[var(--color-bg)]/92 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-[1040px] items-center justify-between gap-6 px-6">
        <div className="flex min-w-0 items-center gap-3">
          <BrandLogo variant="lockup" size="md" />
          <span className="hidden rounded-full border border-[color-mix(in_srgb,var(--color-accent)_25%,transparent)] bg-[color-mix(in_srgb,var(--color-accent)_8%,transparent)] px-2.5 py-1 text-2xs font-medium text-[var(--color-accent-strong)] sm:inline-flex">
            桌面正式版 v{version}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-2.5">
          <span className="hidden items-center gap-1.5 text-2xs text-[var(--color-text-muted)] md:inline-flex">
            <ShieldCheck className="h-3.5 w-3.5 text-[var(--color-accent)]" />
            数据仅保存在本机
          </span>
          <button
            type="button"
            onClick={onToggleQuick}
            title={isDark ? '切换到浅色模式' : '切换到夜间模式'}
            aria-label={isDark ? '切换到浅色模式' : '切换到夜间模式'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)]"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={onFinish}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--color-accent)] px-4 text-xs font-medium text-[var(--color-on-accent)] transition-colors hover:bg-[var(--color-accent-strong)] whitespace-nowrap"
          >
            <span>进入本地工作台</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
};
