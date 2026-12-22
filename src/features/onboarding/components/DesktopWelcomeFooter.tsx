import React from 'react';
import { CheckCircle2 } from 'lucide-react';

interface DesktopWelcomeFooterProps {
  version: string;
}

export const DesktopWelcomeFooter: React.FC<DesktopWelcomeFooterProps> = ({ version }) => {
  return (
    <footer className="shrink-0 border-t border-[var(--color-border)] py-5">
      <div className="mx-auto flex max-w-[1040px] flex-wrap items-center justify-between gap-3 px-6 text-2xs text-[var(--color-text-muted)]">
        <span>FolioBranch v{version} · 桌面正式版 · 所有正文仅保存在本机</span>
        <span className="inline-flex items-center gap-1.5">
          <CheckCircle2 className="h-3.5 w-3.5 text-[var(--color-accent)]" />
          无云端账号也可完整写作
        </span>
      </div>
    </footer>
  );
};
