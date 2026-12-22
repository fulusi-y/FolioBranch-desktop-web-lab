import React from 'react';
import { Lock, Zap } from 'lucide-react';
import type { FolderTreeNode, WorkspaceDTO } from '../../../../lib/gitkeep';
import { cn } from '../../../../lib/utils';
import { FIELD_INPUT_CLASS } from '../constants';
import type { ExtensionSimulatorState } from '../hooks/useExtensionSimulator';

interface SimulatorControlsProps {
  simulator: ExtensionSimulatorState;
  workspaces: WorkspaceDTO[];
  flatFolders: FolderTreeNode[];
  extensionVersion: string;
  canClipNote: boolean;
  onUpgradeNote: () => void;
}

export const SimulatorControls: React.FC<SimulatorControlsProps> = ({
  simulator,
  workspaces,
  flatFolders,
  extensionVersion,
  canClipNote,
  onUpgradeNote,
}) => {
  const {
    floatingEnabled,
    handleToggleFloating,
    simClipType,
    setSimClipType,
    simWorkspaceId,
    setSimWorkspaceId,
    simFolderId,
    setSimFolderId,
    simLabels,
    setSimLabels,
  } = simulator;

  return (
    <div className="flex flex-col rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 lg:col-span-4">
      <div className="flex items-center justify-between border-b border-[var(--color-border-subtle)] pb-2.5">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--color-text)]">
          <Zap className="h-3.5 w-3.5 text-[var(--color-highlight)]" />
          <span>扩展弹窗</span>
        </div>
        <span className="font-mono text-2xs text-[var(--color-text-faint)]">
          v{extensionVersion}
        </span>
      </div>

      <div className="mt-3.5 flex-1 space-y-3.5">
        <div
          role="tablist"
          aria-label="剪藏模式"
          className="grid grid-cols-2 gap-1 rounded-lg bg-[var(--color-surface-subtle)] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={simClipType === 'memo'}
            onClick={() => setSimClipType('memo')}
            className={cn(
              'flex items-center justify-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium transition-colors',
              simClipType === 'memo'
                ? 'bg-[var(--color-surface)] text-[var(--color-text)] shadow-[var(--shadow-sm)]'
                : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
            )}
          >
            <span>快速小记</span>
            <span className="rounded bg-[var(--color-accent-soft)] px-1 py-px text-2xs font-semibold text-[var(--color-accent-strong)]">
              Free
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={simClipType === 'note'}
            onClick={() => setSimClipType('note')}
            className={cn(
              'flex items-center justify-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium transition-colors',
              simClipType === 'note'
                ? 'bg-[var(--color-surface)] text-[var(--color-text)] shadow-[var(--shadow-sm)]'
                : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
            )}
          >
            <span>剪藏笔记</span>
            <span className="rounded bg-[var(--color-highlight-soft)] px-1 py-px text-2xs font-semibold text-[var(--color-highlight-strong)]">
              Pro
            </span>
          </button>
        </div>

        <div className="flex items-center justify-between gap-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2.5">
          <div className="min-w-0">
            <div className="text-xs font-medium text-[var(--color-text)]">网页悬浮捕捉</div>
            <div className="mt-0.5 text-2xs text-[var(--color-text-muted)]">
              {floatingEnabled ? '划词条与右下角入口' : '已关闭，网页零注入'}
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={floatingEnabled}
            aria-label="网页悬浮捕捉"
            onClick={() => handleToggleFloating(!floatingEnabled)}
            className={cn(
              'relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors',
              floatingEnabled
                ? 'border-[var(--color-accent)] bg-[var(--color-accent)]'
                : 'border-[var(--color-border-strong)] bg-[var(--color-surface-subtle)]'
            )}
          >
            <span
              className={cn(
                'block h-3.5 w-3.5 rounded-full shadow-sm transition-transform',
                floatingEnabled
                  ? 'translate-x-[17px] bg-[var(--color-on-accent)]'
                  : 'translate-x-[3px] bg-[var(--color-surface-raised)]'
              )}
            />
          </button>
        </div>

        <label className="block space-y-1.5">
          <span className="block text-2xs font-medium text-[var(--color-text-muted)]">
            写入目标工作区
          </span>
          <select
            value={simWorkspaceId}
            onChange={(e) => setSimWorkspaceId(e.target.value)}
            className={FIELD_INPUT_CLASS}
          >
            {workspaces.map((ws) => (
              <option key={ws.id} value={ws.id}>
                {ws.name}
              </option>
            ))}
          </select>
        </label>

        {simClipType === 'note' ? (
          <div className="space-y-2.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-2xs font-medium text-[var(--color-text-muted)]">
                目标归档文件夹
              </span>
              <span className="text-2xs font-semibold uppercase tracking-wide text-[var(--color-highlight-strong)]">
                Pro
              </span>
            </div>
            <select
              value={simFolderId}
              onChange={(e) => setSimFolderId(e.target.value)}
              className={cn(FIELD_INPUT_CLASS, 'bg-[var(--color-surface)]')}
            >
              <option value="">根目录（不归档）</option>
              {flatFolders.map((f) => (
                <option key={f.id} value={f.id}>
                  {'　'.repeat(f.depth)}
                  {f.name}
                </option>
              ))}
            </select>
            {!canClipNote ? (
              <div className="flex items-center justify-between gap-2 text-2xs leading-snug text-[var(--color-highlight-strong)]">
                <span className="flex items-center gap-1">
                  <Lock className="h-3 w-3 shrink-0" />
                  正文与原图剪藏为 Pro 功能
                </span>
                <button
                  type="button"
                  onClick={onUpgradeNote}
                  className="shrink-0 rounded-md border border-[color-mix(in_srgb,var(--color-highlight)_35%,transparent)] bg-[var(--color-highlight-soft)] px-2 py-0.5 text-2xs font-medium transition-colors hover:border-[var(--color-highlight)]"
                >
                  解锁 Pro
                </button>
              </div>
            ) : null}
          </div>
        ) : null}

        <label className="block space-y-1.5">
          <span className="block text-2xs font-medium text-[var(--color-text-muted)]">
            默认标签
          </span>
          <input
            type="text"
            value={simLabels}
            onChange={(e) => setSimLabels(e.target.value)}
            placeholder="网页摘录, 灵感"
            className={FIELD_INPUT_CLASS}
          />
        </label>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[var(--color-border-subtle)] pt-2.5 text-2xs text-[var(--color-text-faint)]">
        <span className="inline-flex items-center gap-1">
          弹窗
          <kbd className="rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-1 py-px font-mono text-2xs text-[var(--color-text-muted)]">
            Alt+G
          </kbd>
        </span>
        <span className="inline-flex items-center gap-1">
          悬浮
          <kbd className="rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-1 py-px font-mono text-2xs text-[var(--color-text-muted)]">
            Alt+Shift+G
          </kbd>
        </span>
      </div>
    </div>
  );
};
