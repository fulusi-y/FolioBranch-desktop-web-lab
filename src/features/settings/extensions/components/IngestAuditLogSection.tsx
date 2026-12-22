import React from 'react';
import { Activity, Crown, Lock, RefreshCw } from 'lucide-react';
import { timeAgo, type IngestAuditLogDTO } from '../../../../lib/gitkeep';
import { cn } from '../../../../lib/utils';
import { Button } from '../../../../components/ui/Button';
import { ProTag } from './ProTag';
import { SectionHeader } from './SectionHeader';

interface IngestAuditLogSectionProps {
  unlocked: boolean;
  logs: IngestAuditLogDTO[];
  loading: boolean;
  onRefresh: () => void;
  onUpgrade: () => void;
}

export const IngestAuditLogSection: React.FC<IngestAuditLogSectionProps> = ({
  unlocked,
  logs,
  loading,
  onRefresh,
  onUpgrade,
}) => (
  <section className="space-y-4">
    <SectionHeader
      icon={Activity}
      title="写入日志"
      subtitle="追踪浏览器扩展与 MCP 的每次写入记录。"
      badge={<ProTag unlocked={unlocked} />}
      action={
        unlocked ? (
          <Button
            size="sm"
            disabled={loading}
            icon={<RefreshCw className={cn('h-3.5 w-3.5', loading && 'animate-spin')} />}
            onClick={onRefresh}
          >
            刷新
          </Button>
        ) : null
      }
    />

    {!unlocked ? (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[color-mix(in_srgb,var(--color-border)_72%,transparent)] bg-[color-mix(in_srgb,var(--color-surface)_82%,transparent)] px-4 py-3.5">
        <div className="flex items-center gap-2 text-xs text-[var(--color-text-muted)]">
          <Lock className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-faint)]" />
          <span>升级 Pro 后可查看每次写入的来源、工作区与时间。</span>
        </div>
        <Button
          variant="primary"
          size="sm"
          icon={<Crown className="h-3.5 w-3.5" />}
          onClick={onUpgrade}
        >
          解锁日志
        </Button>
      </div>
    ) : logs.length === 0 ? (
      <div className="rounded-2xl border border-dashed border-[var(--color-border-strong)] bg-[color-mix(in_srgb,var(--color-surface)_55%,transparent)] px-4 py-8 text-center text-xs text-[var(--color-text-faint)]">
        暂无写入记录。在「浏览器扩展」里的模拟网页中划词速记后，这里会实时显示记录。
      </div>
    ) : (
      <div className="divide-y divide-[var(--color-border-subtle)] overflow-hidden rounded-2xl border border-[color-mix(in_srgb,var(--color-border)_72%,transparent)] bg-[color-mix(in_srgb,var(--color-surface)_86%,transparent)]">
        {logs.map((log) => {
          const kind = log.sourceKind.toLowerCase();
          const sourceLabel =
            kind === 'browser-clipper' ? '扩展' : kind === 'mcp' ? 'MCP' : log.sourceKind;
          return (
            <div
              key={log.id}
              className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs"
            >
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    title={
                      log.tokenLabel
                        ? `令牌：${log.tokenLabel}${log.clientKind ? ` · ${log.clientKind}` : ''}`
                        : undefined
                    }
                    className="shrink-0 rounded border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-1.5 py-0.5 font-mono text-2xs text-[var(--color-text-secondary)]"
                  >
                    {sourceLabel}
                  </span>
                  <span className="truncate font-medium text-[var(--color-text)]">{log.title}</span>
                  <span className="shrink-0 text-2xs text-[var(--color-text-faint)]">
                    · {log.noteType === 'note' ? '笔记' : '小记'} · {log.workspaceName}
                  </span>
                </div>
                {log.sourceDomain || log.tokenLabel ? (
                  <div className="truncate font-mono text-2xs text-[var(--color-text-faint)]">
                    {[log.sourceDomain, log.tokenLabel ? `令牌 ${log.tokenLabel}` : null]
                      .filter(Boolean)
                      .join(' · ')}
                  </div>
                ) : null}
              </div>
              <span className="shrink-0 text-2xs text-[var(--color-text-faint)] tabular-nums">
                {timeAgo(log.createdAt)}
              </span>
            </div>
          );
        })}
      </div>
    )}
  </section>
);
