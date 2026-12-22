import React from 'react';
import { Check } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import type { WorkspaceDTO } from '../../../lib/gitkeep';
import { cn } from '../../../lib/utils';

interface WorkspaceListViewProps {
  workspaces: WorkspaceDTO[];
  activeWorkspaceId: string | null;
  switchingWsId: string | null;
  isSandbox: boolean;
  isEditorial?: boolean;
  embedded?: boolean;
  onSwitchWorkspace: (workspaceId: string) => void;
}

export const WorkspaceListView: React.FC<WorkspaceListViewProps> = ({
  workspaces,
  activeWorkspaceId,
  switchingWsId,
  isSandbox,
  isEditorial = false,
  embedded = false,
  onSwitchWorkspace,
}) => (
  <div
    className={cn(
      'divide-y divide-[var(--color-border-subtle)]',
      embedded
        ? 'border-t border-[var(--color-border-subtle)]'
        : isEditorial
          ? 'border-y border-[var(--color-border)]'
          : 'overflow-hidden rounded-xl border border-[color-mix(in_srgb,var(--color-border)_68%,transparent)] bg-[var(--color-surface)]'
    )}
  >
    {workspaces.map((ws) => {
      const isCurrent = ws.id === activeWorkspaceId;
      const kindText =
        ws.kind === 'sample'
          ? '只读示例'
          : ws.kind === 'personal'
            ? '默认个人'
            : '自定义';

      return (
        <div key={ws.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0 flex-1 space-y-0.5">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="truncate font-medium text-[var(--color-text)]">{ws.name}</span>
              <span className="text-2xs text-[var(--color-text-faint)]">· {kindText}</span>
              <span className="text-2xs text-[var(--color-text-faint)] tabular-nums">
                · {ws.stats.folderCount} 目录 / {ws.stats.noteCount + ws.stats.memoCount} 文档
              </span>
            </div>
            {!isSandbox ? (
              <div className="truncate font-mono text-2xs text-[var(--color-text-faint)]">
                {ws.relativePath}
              </div>
            ) : null}
          </div>
          {isCurrent ? (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-accent-strong)]">
              <Check className="h-3.5 w-3.5" />
              <span>使用中</span>
            </span>
          ) : (
            <Button
              variant="secondary"
              size="sm"
              disabled={Boolean(switchingWsId)}
              onClick={() => onSwitchWorkspace(ws.id)}
              title={isSandbox ? '在 Web 演示的两个示例库之间切换' : undefined}
            >
              {switchingWsId === ws.id ? '切换中…' : isSandbox ? '切换演示库' : '切换'}
            </Button>
          )}
        </div>
      );
    })}
  </div>
);
