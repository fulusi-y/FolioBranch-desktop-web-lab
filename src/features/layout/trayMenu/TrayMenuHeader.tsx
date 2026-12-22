import React from 'react';
import { BrandMark } from '../../../components/ui/BrandLogo';

interface TrayMenuHeaderProps {
  version?: string;
}

export const TrayMenuHeader: React.FC<TrayMenuHeaderProps> = ({ version }) => {
  return (
    <>
      <div className="flex items-center gap-2.5 px-3.5 pb-2.5 pt-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] bg-[color-mix(in_srgb,var(--color-bg)_65%,var(--color-surface))] ring-1 ring-[var(--color-border-subtle)]">
          <BrandMark size={24} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-xs font-semibold tracking-tight text-[var(--color-text)]">
            FolioBranch
          </span>
          <span className="block truncate text-2xs text-[var(--color-text-faint)]">
            本地优先 · 写作工作台
          </span>
        </span>
        {version ? (
          <span className="shrink-0 rounded-full border border-[var(--color-border)] px-1.5 py-0.5 font-mono text-2xs leading-none text-[var(--color-text-faint)]">
            v{version}
          </span>
        ) : null}
      </div>

      <div className="mx-3 h-px bg-[var(--color-border-subtle)]" />
    </>
  );
};
