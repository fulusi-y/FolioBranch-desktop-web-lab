import React from 'react';
import { Puzzle } from 'lucide-react';

interface DesktopDownloadFooterProps {
  extUrl: string;
  isSandbox: boolean;
  onClose: () => void;
  onEnterDemoWorkspace?: () => void;
}

export const DesktopDownloadFooter: React.FC<DesktopDownloadFooterProps> = ({
  extUrl,
  isSandbox,
  onClose,
  onEnterDemoWorkspace,
}) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] bg-[var(--color-bg-subtle)]/70 bg-[var(--color-surface)] px-6 py-3.5 text-xs">
      <a
        href={extUrl}
        download="foliobranch-browser-clipper.zip"
        className="inline-flex items-center gap-1.5 font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text)] whitespace-nowrap"
      >
        <Puzzle className="h-3.5 w-3.5 text-[var(--color-highlight)]" />
        <span>同步下载浏览器扩展包 (.zip)</span>
      </a>

      <div className="flex items-center gap-2">
        {onEnterDemoWorkspace ? (
          <button
            type="button"
            onClick={() => {
              onClose();
              onEnterDemoWorkspace();
            }}
            className="inline-flex h-8 items-center rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 font-medium text-[var(--color-text)] hover:bg-[var(--color-border-subtle)] dark:hover:bg-[var(--color-surface-subtle)] whitespace-nowrap"
          >
            {isSandbox ? '继续进入 Web 在线演示' : '返回本地工作台'}
          </button>
        ) : null}
      </div>
    </div>
  );
};
