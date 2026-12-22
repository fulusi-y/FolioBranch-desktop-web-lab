import React from 'react';
import { Database } from 'lucide-react';
import { formatDateTime, type WorkspaceDTO } from '../../../lib/gitkeep';
import { isDesktopShell, useRuntimeMode } from '../../../lib/runtimeEngine';

interface WorkspaceFactsCardProps {
  activeWorkspace: WorkspaceDTO | null;
  workspaceCount: number;
  labelCount: number;
  latestActivityAt: string | null;
}

const KIND_LABEL: Record<WorkspaceDTO['kind'], string> = {
  sample: '只读示例',
  personal: '个人工作区',
  custom: '自定义工作区',
};

/**
 * Read-only workspace snapshot using fields already returned by the workspace,
 * label and timeline endpoints. No health score or synthetic metric is shown.
 */
export const WorkspaceFactsCard: React.FC<WorkspaceFactsCardProps> = ({
  activeWorkspace,
  workspaceCount,
  labelCount,
  latestActivityAt,
}) => {
  const { isSandbox } = useRuntimeMode();
  const desktopShell = isDesktopShell();
  const storageMode = isSandbox ? 'sandbox' : desktopShell ? 'desktop' : 'local-engine';
  const storageLabel =
    storageMode === 'sandbox'
      ? '浏览器沙盒存储'
      : storageMode === 'desktop'
        ? '桌面本地 SQLite'
        : '本地引擎 SQLite';
  const workspace = activeWorkspace;

  const metrics = workspace
    ? [
        { key: 'notes', label: '笔记', value: workspace.stats.noteCount, unit: '篇' },
        { key: 'memos', label: '小记', value: workspace.stats.memoCount, unit: '条' },
        { key: 'folders', label: '目录', value: workspace.stats.folderCount, unit: '个' },
        { key: 'labels', label: '标签', value: labelCount, unit: '个' },
      ]
    : [];

  return (
    <section data-workspace-facts className="ui-settings-block ui-facts-card">
      <div className="ui-facts-head">
        <div className="ui-facts-head-main">
          <div className="ui-facts-eyebrow-row">
            <span className="ui-facts-eyebrow">
              <Database aria-hidden="true" />
              当前工作区事实
            </span>
            <span className="ui-facts-count">{workspaceCount} 个工作区</span>
          </div>
          <h3 className="ui-facts-title font-serif-editorial">
            {workspace ? workspace.name : '尚未选择工作区'}
          </h3>
          <p className="ui-facts-description">
            {workspace?.description || '选择或创建工作区后，这里会显示来自本地存储的真实摘要。'}
          </p>
        </div>
        {workspace ? (
          <div className="ui-facts-badges">
            <span className="ui-facts-badge" data-fact-kind={workspace.kind}>
              {KIND_LABEL[workspace.kind]}
            </span>
            <span
              className="ui-facts-badge"
              data-tone="accent"
              data-fact-storage={storageMode}
            >
              {storageLabel}
            </span>
          </div>
        ) : null}
      </div>

      {workspace ? (
        <>
          <dl className="ui-facts-metrics" aria-label="工作区文档与目录统计">
            {metrics.map((metric) => (
              <div
                key={metric.key}
                className="ui-facts-metric"
                data-fact-metric={metric.key}
              >
                <dt className="ui-facts-metric-label">{metric.label}</dt>
                <dd className="ui-facts-metric-value">
                  {metric.value}
                  <span className="ui-facts-metric-unit">{metric.unit}</span>
                </dd>
              </div>
            ))}
          </dl>

          <dl className="ui-facts-details">
            <div className="ui-facts-detail" data-fact-detail="path">
              <dt>工作区路径</dt>
              <dd title={workspace.relativePath}>
                <code>{workspace.relativePath}</code>
              </dd>
            </div>
            <div className="ui-facts-detail" data-fact-detail="database">
              <dt>数据库位置</dt>
              <dd title={workspace.dbRelativePath}>
                <code>{workspace.dbRelativePath}</code>
              </dd>
            </div>
            <div className="ui-facts-detail" data-fact-detail="latest">
              <dt>最近动态</dt>
              <dd data-empty={latestActivityAt ? undefined : 'true'}>
                {latestActivityAt ? formatDateTime(latestActivityAt) : '暂无记录'}
              </dd>
            </div>
            <div className="ui-facts-detail" data-fact-detail="created">
              <dt>创建时间</dt>
              <dd>
                <code>{formatDateTime(workspace.createdAt)}</code>
              </dd>
            </div>
          </dl>
        </>
      ) : (
        <p className="ui-facts-description">从设置左侧选择一个工作区后即可查看事实摘要。</p>
      )}
    </section>
  );
};
