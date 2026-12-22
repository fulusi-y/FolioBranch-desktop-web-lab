import React, { useEffect, useState } from 'react';
import { ChevronDown, Database, FolderGit2, FolderPlus, HardDrive, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { useAppearance } from '../../../appearance';
import { Button } from '../../../components/ui/Button';
import { useAuthEntitlements } from '../../../hooks/useAuthEntitlements';
import type { WorkspaceDTO } from '../../../lib/gitkeep';
import { useRuntimeMode } from '../../../lib/runtimeEngine';
import { cn } from '../../../lib/utils';
import { NewWorkspaceForm } from './NewWorkspaceForm';
import { WorkspaceListView } from './WorkspaceListView';

interface WorkspaceSettingsPanelProps {
  activeWorkspace: WorkspaceDTO | null;
  workspaces: WorkspaceDTO[];
  onSwitchWorkspace: (workspaceId: string) => Promise<void>;
  onCreateWorkspace: (name: string, slug?: string) => Promise<boolean>;
  openCreatorRequest?: number;
  onCreatorRequestHandled?: () => void;
}

export const WorkspaceSettingsPanel: React.FC<WorkspaceSettingsPanelProps> = ({
  activeWorkspace,
  workspaces,
  onSwitchWorkspace,
  onCreateWorkspace,
  openCreatorRequest = 0,
  onCreatorRequestHandled,
}) => {
  const { chrome } = useAppearance();
  const isEditorial = chrome === 'editorial';
  const sampleReadOnly = activeWorkspace?.kind === 'sample';
  const { entitlements, guardProFeature } = useAuthEntitlements();
  const { isSandbox } = useRuntimeMode();

  const [switchingWsId, setSwitchingWsId] = useState<string | null>(null);
  const [newWsOpen, setNewWsOpen] = useState(false);
  const [newWsName, setNewWsName] = useState('');
  const [newWsSlug, setNewWsSlug] = useState('');
  const [creatingWs, setCreatingWs] = useState(false);
  const [pathsOpen, setPathsOpen] = useState(false);

  useEffect(() => {
    if (!openCreatorRequest) return;
    setNewWsOpen(true);
    onCreatorRequestHandled?.();
  }, [openCreatorRequest, onCreatorRequestHandled]);

  const handleSwitchWs = async (wsId: string) => {
    if (switchingWsId || activeWorkspace?.id === wsId) return;
    setSwitchingWsId(wsId);
    try {
      await onSwitchWorkspace(wsId);
    } finally {
      setSwitchingWsId(null);
    }
  };

  const handleCreateWs = async () => {
    if (!newWsName.trim() || creatingWs) return;
    if (isSandbox) {
      toast.info('Web 演示使用固定示例库；创建自定义工作区请使用桌面版');
      return;
    }
    setCreatingWs(true);
    try {
      const ok = await onCreateWorkspace(newWsName.trim(), newWsSlug.trim() || undefined);
      if (ok) {
        setNewWsName('');
        setNewWsSlug('');
        setNewWsOpen(false);
      }
    } finally {
      setCreatingWs(false);
    }
  };

  const showStorageDetails = !isSandbox || pathsOpen;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-[0.9375rem] font-semibold tracking-[-0.01em] text-[var(--color-text)]">
            工作区与目录存储
          </h3>
          {!isSandbox ? (
            <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
              个人工作区可自由写作；示例工作区只读，用于浏览目录、分支与历史。账户与扩展 Token 跨工作区共享。
            </p>
          ) : null}
        </div>
        {isSandbox ? (
          <span className="text-2xs text-[var(--color-text-faint)]">新建工作区 · 桌面版 Pro</span>
        ) : (
          <Button
            icon={<FolderPlus className="h-3.5 w-3.5 text-[var(--color-accent)]" />}
            onClick={() => {
              if (!guardProFeature('customWorkspaces')) return;
              setNewWsOpen((v) => !v);
            }}
          >
            <span>新建工作区</span>
            {!entitlements.features.customWorkspaces ? (
              <span className="text-2xs font-semibold text-[var(--color-info)]">Pro</span>
            ) : null}
          </Button>
        )}
      </div>

      {newWsOpen ? (
        <NewWorkspaceForm
          name={newWsName}
          slug={newWsSlug}
          creating={creatingWs}
          onNameChange={setNewWsName}
          onSlugChange={setNewWsSlug}
          onSubmit={() => void handleCreateWs()}
          onCancel={() => setNewWsOpen(false)}
        />
      ) : null}

      <div className="ui-preference-list">
        {activeWorkspace ? (
          <div
            className={cn(
              'ui-preference-row space-y-2.5',
              !isEditorial && 'bg-[color-mix(in_srgb,var(--color-accent)_4%,var(--color-surface))]'
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <HardDrive className="h-4 w-4 shrink-0 text-[var(--color-accent)]" />
                <span className="truncate text-sm font-semibold text-[var(--color-text)]">
                  {activeWorkspace.name}
                </span>
                <span className="text-2xs font-medium text-[var(--color-accent-strong)]">
                  · 当前工作区
                </span>
                {sampleReadOnly ? (
                  <span className="inline-flex items-center gap-1 text-2xs text-[var(--color-text-muted)]">
                    <Lock className="h-3 w-3" />
                    只读
                  </span>
                ) : null}
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-[var(--color-text-muted)] tabular-nums">
                  {activeWorkspace.stats.noteCount} 篇笔记 · {activeWorkspace.stats.memoCount} 条小记 ·{' '}
                  {activeWorkspace.stats.folderCount} 个目录
                </span>
                {isSandbox ? (
                  <button
                    type="button"
                    onClick={() => setPathsOpen((v) => !v)}
                    aria-expanded={pathsOpen}
                    className="inline-flex items-center gap-0.5 text-2xs text-[var(--color-text-faint)] transition-colors hover:text-[var(--color-text)]"
                  >
                    <span>存储详情</span>
                    <ChevronDown
                      className={cn('h-3 w-3 transition-transform', pathsOpen && 'rotate-180')}
                    />
                  </button>
                ) : null}
              </div>
            </div>

            {showStorageDetails ? (
              <div className="grid grid-cols-1 gap-1.5 border-t border-[var(--color-border-subtle)] pt-2.5 text-2xs sm:grid-cols-2">
                <div className="flex min-w-0 items-center gap-1.5 text-[var(--color-text-muted)]">
                  <FolderGit2 className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-faint)]" />
                  <span className="shrink-0">根目录：</span>
                  <code className="truncate font-mono text-[var(--color-text)]">
                    {activeWorkspace.relativePath}
                  </code>
                </div>
                <div className="flex min-w-0 items-center gap-1.5 text-[var(--color-text-muted)]">
                  <Database className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-faint)]" />
                  <span className="shrink-0">数据库：</span>
                  <code className="truncate font-mono text-[var(--color-text)]">
                    {activeWorkspace.dbRelativePath}
                  </code>
                </div>
              </div>
            ) : null}
          </div>
        ) : null}

        <WorkspaceListView
          workspaces={workspaces}
          activeWorkspaceId={activeWorkspace?.id ?? null}
          switchingWsId={switchingWsId}
          isSandbox={isSandbox}
          embedded
          onSwitchWorkspace={(wsId) => void handleSwitchWs(wsId)}
        />
      </div>
    </div>
  );
};
