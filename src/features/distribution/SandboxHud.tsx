import React, { useState } from 'react';
import { ArrowUpLeft, Download, RotateCcw, X } from 'lucide-react';
import { useRuntimeMode } from '../../lib/runtimeEngine';
import { openDesktopDownloadModal } from './DesktopDownloadDialog';

interface SandboxHudProps {
  /** Return to the website home (the parent surface of the demo sandbox). */
  onReturnToSite: () => void;
  /** Flush dirty editors and reset the sandbox through the workspace controller. */
  onResetDemo: () => Promise<boolean>;
}

/**
 * Quiet inline sandbox strip.
 *
 * Lives cleanly above the workspace shell instead of floating over the tab bar,
 * avoiding pill collisions, backdrop-blur over tabs, and clipped underlines.
 */
export const SandboxHud: React.FC<SandboxHudProps> = ({ onReturnToSite, onResetDemo }) => {
  const { isSandbox } = useRuntimeMode();
  const [resetting, setResetting] = useState(false);
  const [hidden, setHidden] = useState(false);

  if (!isSandbox) return null;

  const handleReset = async () => {
    if (resetting) return;
    setResetting(true);
    try {
      await onResetDemo();
    } finally {
      setResetting(false);
    }
  };

  if (hidden) {
    return (
      <button
        type="button"
        onClick={() => setHidden(false)}
        title="显示 Web 演示栏"
        aria-label="显示 Web 演示栏"
        className="fixed bottom-3 right-4 z-30 inline-flex h-7 items-center gap-1.5 rounded-md border border-[color-mix(in_srgb,var(--color-border)_68%,transparent)] bg-[var(--color-surface)] px-2.5 text-2xs font-medium text-[var(--color-text-muted)] shadow-xs transition-colors hover:text-[var(--color-text)]"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-info)]" />
        <span>Web 演示</span>
      </button>
    );
  }

  return (
    <div
      role="status"
      className="flex h-8 shrink-0 items-center justify-between gap-2 border-b border-[color-mix(in_srgb,var(--color-border)_50%,transparent)] bg-[color-mix(in_srgb,var(--color-surface-muted)_88%,transparent)] px-3.5 text-2xs text-[var(--color-text-muted)] backdrop-blur-md"
    >
      <div className="flex min-w-0 items-center gap-2">
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-info)]" aria-hidden="true" />
        <span className="font-medium text-[var(--color-text-secondary)] whitespace-nowrap">Web 演示模式</span>
        <span className="hidden truncate text-[var(--color-text-faint)] sm:inline">
          · 数据仅暂存当前浏览器，真实磁盘工作区请使用桌面版
        </span>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={handleReset}
          disabled={resetting}
          className="inline-flex h-6 items-center gap-1 rounded px-2 font-medium text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-surface)] hover:text-[var(--color-text)] disabled:opacity-50"
        >
          <RotateCcw className="h-3 w-3" />
          <span>{resetting ? '重置中…' : '重置演示'}</span>
        </button>
        <button
          type="button"
          onClick={() => openDesktopDownloadModal()}
          className="inline-flex h-6 items-center gap-1 rounded px-2 font-medium text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-surface)] hover:text-[var(--color-text)]"
        >
          <Download className="h-3 w-3" />
          <span>桌面版</span>
        </button>
        <button
          type="button"
          onClick={onReturnToSite}
          className="inline-flex h-6 items-center gap-1 rounded px-2 font-medium text-[var(--color-accent-strong)] transition-colors hover:bg-[var(--color-surface)]"
        >
          <ArrowUpLeft className="h-3 w-3" />
          <span>返回官网</span>
        </button>
        <button
          type="button"
          onClick={() => setHidden(true)}
          aria-label="收起演示栏"
          title="收起演示栏"
          className="inline-flex h-6 w-6 items-center justify-center rounded text-[var(--color-text-faint)] transition-colors hover:bg-[var(--color-surface)] hover:text-[var(--color-text)]"
        >
          <X className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
};
