import React, { useCallback, useEffect, useState } from 'react';
import { HardDrive, Info, RefreshCw, ShieldCheck, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '../../../components/ui/Button';
import { api } from '../../../lib/api';
import type { AssetOverviewDTO } from '../../../lib/gitkeep';
import { isTauriRuntime } from '../../../lib/runtimeEngine';
import { cn } from '../../../lib/utils';

function formatBytes(bytes: number): string {
  if (bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${unit === 0 || value >= 10 ? Math.round(value) : value.toFixed(1)} ${units[unit]}`;
}

interface AssetStoragePanelProps {
  /** Sample workspaces can be scanned but never cleaned. */
  readOnly?: boolean;
  /** Skip the outer settings card when nested inside an accordion panel. */
  embedded?: boolean;
}

/**
 * Desktop-only asset storage summary. Cleanup is always explicit, and the
 * Rust scanner keeps any file referenced by a current note or commit snapshot.
 */
export const AssetStoragePanel: React.FC<AssetStoragePanelProps> = ({
  readOnly = false,
  embedded = false,
}) => {
  const desktop = isTauriRuntime();
  const [overview, setOverview] = useState<AssetOverviewDTO | null>(null);
  const [loading, setLoading] = useState(false);
  const [cleaning, setCleaning] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const load = useCallback(async () => {
    if (!desktop) return;
    setLoading(true);
    try {
      setOverview(await api.assetOverview());
      setConfirming(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '扫描工作区资源失败');
    } finally {
      setLoading(false);
    }
  }, [desktop]);

  useEffect(() => {
    void load();
  }, [load]);

  const cleanup = async () => {
    if (cleaning) return;
    setCleaning(true);
    try {
      const result = await api.cleanupAssets();
      setConfirming(false);
      if (result.failedCount > 0) {
        toast.warning(
          `已清理 ${result.deletedCount} 个资源，${result.failedCount} 个文件被占用未能删除`
        );
      } else {
        toast.success(
          `已清理 ${result.deletedCount} 个未引用资源（${formatBytes(result.deletedBytes)}）`
        );
      }
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '清理资源失败');
    } finally {
      setCleaning(false);
    }
  };

  if (!desktop) {
    return (
      <div
        className={cn(
          'flex gap-3 text-xs leading-relaxed text-[var(--color-text-secondary)]',
          !embedded && 'ui-settings-block'
        )}
      >
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-text-faint)]" />
        <p>
          资源扫描与清理只针对桌面版工作区的本地 <code className="font-mono">assets/</code>{' '}
          目录；Web 演示没有真实文件资源。
        </p>
      </div>
    );
  }

  return (
    <div className={cn('space-y-3', !embedded && 'ui-settings-block')}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-2 text-sm font-medium text-[var(--color-text)]">
            <HardDrive className="h-4 w-4 text-[var(--color-accent)]" />
            工作区资源
          </p>
          <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
            统计 <code className="font-mono">assets/</code>{' '}
            下的图片、音频与视频。清理只删除未被当前笔记正文或任何历史版本引用的文件。
          </p>
        </div>
        <Button
          size="sm"
          disabled={loading || cleaning}
          onClick={() => void load()}
          icon={<RefreshCw className={cn('h-3.5 w-3.5', loading && 'animate-spin')} />}
        >
          {loading ? '扫描中…' : '重新扫描'}
        </Button>
      </div>

      {overview ? (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            { label: '资源文件', value: `${overview.totalCount} 个` },
            { label: '占用空间', value: formatBytes(overview.totalBytes) },
            { label: '被引用', value: `${overview.referencedCount} 个` },
            { label: '未引用', value: `${overview.unusedCount} 个` },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2"
            >
              <div className="text-2xs text-[var(--color-text-faint)]">{item.label}</div>
              <div className="mt-0.5 text-sm font-medium text-[var(--color-text)] tabular-nums">
                {item.value}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-[var(--color-text-faint)]">
          {loading ? '正在扫描当前工作区资源…' : '尚未获取资源统计。'}
        </p>
      )}

      {overview && overview.unusedCount > 0 ? (
        readOnly ? (
          <p className="flex items-center gap-1.5 text-xs text-[var(--color-text-faint)]">
            <ShieldCheck className="h-3.5 w-3.5" />
            示例工作区只读，不能清理资源。
          </p>
        ) : confirming ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[color-mix(in_srgb,var(--color-danger)_32%,transparent)] bg-[color-mix(in_srgb,var(--color-danger)_6%,transparent)] p-3">
            <p className="text-xs text-[var(--color-text-secondary)]">
              将删除 {overview.unusedCount} 个文件（{formatBytes(overview.unusedBytes)}）。
              此操作不可撤销，但不会删除仍被正文或历史版本引用的资源。
            </p>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => setConfirming(false)}>
                取消
              </Button>
              <Button
                variant="danger"
                size="sm"
                disabled={cleaning}
                onClick={() => void cleanup()}
              >
                {cleaning ? '清理中…' : '确认删除'}
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex justify-end">
            <Button
              variant="danger-subtle"
              size="sm"
              icon={<Trash2 className="h-3.5 w-3.5" />}
              onClick={() => setConfirming(true)}
            >
              清理未引用资源
            </Button>
          </div>
        )
      ) : null}

      {overview && overview.unusedCount === 0 ? (
        <p className="flex items-center gap-1.5 text-xs text-[var(--color-accent-strong)]">
          <ShieldCheck className="h-3.5 w-3.5" />
          当前工作区没有未引用资源。
        </p>
      ) : null}
    </div>
  );
};
