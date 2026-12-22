import React from 'react';
import { Check } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '../../../components/ui/PageHeader';
import { SegmentedControl } from '../../../components/ui/SegmentedControl';
import { useRailLabelsPref, useWorkspaceShellPref } from '../../../hooks/usePrefs';
import { flushAllDocuments } from '../../../lib/documentFlush';
import { cn } from '../../../lib/utils';
import { listWorkspaceShells } from '../../../registries/workspaceShells';
import { WorkspaceShellPreview } from './WorkspaceShellPreview';

const RAIL_LABEL_OPTIONS = [
  { id: 'hide', label: '仅图标' },
  { id: 'show', label: '图标 + 文字' },
] as const;

export const ShellSettingsSection: React.FC = () => {
  const [shellId, setShellId] = useWorkspaceShellPref();
  const [showRailLabels, setShowRailLabels] = useRailLabelsPref();
  const workspaceShells = listWorkspaceShells();
  const isSidebarMode = shellId === 'sidebar';

  const handleSelectShell = async (nextId: string, label: string) => {
    if (nextId === shellId) return;
    const flushed = await flushAllDocuments();
    if (!flushed.ok) {
      toast.error('还有文档未保存成功，已取消切换布局');
      return;
    }
    setShellId(nextId as typeof shellId);
    toast.success(`已切换为「${label}」布局`);
  };

  return (
    <section className="space-y-6">
      <PageHeader
        title="界面布局"
        description="选择应用的主导航方式，切换时自动保留当前打开的文档与草稿。"
      />

      <div
        role="radiogroup"
        aria-label="界面布局"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
      >
        {workspaceShells.map((sh) => {
          const Icon = sh.icon;
          const active = shellId === sh.id;
          return (
            <button
              key={sh.id}
              type="button"
              role="radio"
              aria-checked={active}
              data-active={active}
              onClick={() => handleSelectShell(sh.id, sh.label)}
              className={cn(
                'flex flex-col items-start rounded-2xl border p-4 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)] active:scale-[0.985]',
                active
                  ? 'border-[color-mix(in_srgb,var(--color-accent)_32%,transparent)] bg-[color-mix(in_srgb,var(--color-accent)_7%,var(--color-surface))] shadow-[inset_0_1px_0_rgb(255_255_255_/_0.55),0_6px_20px_-12px_color-mix(in_srgb,var(--color-accent)_36%,transparent)]'
                  : 'border-[color-mix(in_srgb,var(--color-border)_72%,transparent)] bg-[color-mix(in_srgb,var(--color-surface)_88%,transparent)] hover:border-[var(--color-border-strong)] hover:bg-[var(--color-surface)]',
              )}
            >
              <WorkspaceShellPreview shellId={sh.id} />

              <div className="flex w-full items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Icon className="h-4 w-4 shrink-0 text-[var(--color-accent)]" />
                  <span className="text-sm font-semibold text-[var(--color-text)]">{sh.label}</span>
                  <span className="text-2xs text-[var(--color-text-faint)]">{sh.shortTag}</span>
                </div>
                {active ? (
                  <Check className="h-4 w-4 shrink-0 text-[var(--color-accent)]" strokeWidth={2.5} />
                ) : null}
              </div>
              <p className="mt-1.5 text-pretty text-xs leading-relaxed text-[var(--color-text-muted)]">
                {sh.hint}
              </p>
            </button>
          );
        })}
      </div>

      {/* Conditional sub-setting shown strictly when Left Sidebar layout is active */}
      {isSidebarMode ? (
        <div className="border-t border-[color-mix(in_srgb,var(--color-border)_65%,transparent)] pt-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <h3 className="text-sm font-medium text-[var(--color-text)]">侧栏标签</h3>
              <p className="mt-0.5 text-pretty text-xs text-[var(--color-text-muted)]">
                在左侧导航图标下方显示文字；隐藏时悬停依然会提示名称。
              </p>
            </div>
            <SegmentedControl
              ariaLabel="侧栏标签显示"
              value={showRailLabels ? 'show' : 'hide'}
              onChange={(next) => {
                const show = next === 'show';
                setShowRailLabels(show);
                toast.success(show ? '已显示侧栏文字标签' : '已切换为仅图标');
              }}
              options={RAIL_LABEL_OPTIONS}
            />
          </div>
        </div>
      ) : null}
    </section>
  );
};
