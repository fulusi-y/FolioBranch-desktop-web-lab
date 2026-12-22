import React, { useMemo, useState } from 'react';
import { Download, Sparkles, Store } from 'lucide-react';
import { Tabs } from '../../components/ui/Tabs';
import { listCatalogEntries } from '../catalog';
import type { ExtensionCatalogEntry } from '../catalog/types';
import type { ExtensionType } from '../contracts/common';
import type { ExtensionRecord } from '../host/types';
import { CatalogDetailDialog } from './CatalogDetailDialog';
import {
  EXTENSION_TYPE_LABELS,
  EXTENSION_TYPE_HINTS,
} from './labels';

interface ExtensionCatalogPanelProps {
  records: ExtensionRecord[];
  onInstall: (entry: ExtensionCatalogEntry) => void;
  onOpenGuide: () => void;
  onOpenUsage: (type: ExtensionType) => void;
}

type Filter = 'all' | ExtensionType;

const TYPE_ORDER: ExtensionType[] = ['appearance', 'content', 'view', 'ai'];

export const ExtensionCatalogPanel: React.FC<
  ExtensionCatalogPanelProps
> = ({ records, onInstall, onOpenGuide, onOpenUsage }) => {
  const entries = useMemo(() => listCatalogEntries(), []);
  const [filter, setFilter] = useState<Filter>('all');
  const [detailEntry, setDetailEntry] =
    useState<ExtensionCatalogEntry | null>(null);
  const installedIds = useMemo(
    () => new Set(records.map((record) => record.manifest.id)),
    [records],
  );
  const counts = useMemo(() => {
    const next: Record<ExtensionType, number> = {
      appearance: 0,
      content: 0,
      view: 0,
      ai: 0,
    };
    for (const entry of entries) next[entry.manifest.type] += 1;
    return next;
  }, [entries]);

  const available = TYPE_ORDER.filter((type) => counts[type] > 0);
  const active: Filter = available.includes(filter as ExtensionType)
    ? filter
    : 'all';
  const visible =
    active === 'all'
      ? entries
      : entries.filter((entry) => entry.manifest.type === active);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          ariaLabel="扩展目录分类"
          value={active}
          onChange={(id) => setFilter(id as Filter)}
          items={[
            { id: 'all', label: `全部 ${entries.length}` },
            ...available.map((type) => ({
              id: type,
              label: `${EXTENSION_TYPE_LABELS[type]} ${counts[type]}`,
            })),
          ]}
        />
        <span className="inline-flex items-center gap-1 text-2xs text-[var(--color-text-faint)]">
          <Store className="h-3 w-3" />
          官方目录 · 本地离线
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {visible.map((entry) => {
          const manifest = entry.manifest;
          const installed = installedIds.has(manifest.id);
          const sameType = records.filter(
            (record) => record.manifest.type === manifest.type,
          ).length;
          const displayName = manifest.preview.label ?? manifest.name;
          return (
            <div
              key={manifest.id}
              data-catalog-entry={manifest.id}
              onClick={() => setDetailEntry(entry)}
              className="ui-settings-block flex cursor-pointer flex-col gap-2 transition-colors hover:border-[var(--color-border-strong)]"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-sm font-semibold text-[var(--color-text)]">
                      {displayName}
                    </span>
                    <span className="rounded-full border border-[var(--color-border)] px-1.5 py-0.5 text-2xs text-[var(--color-text-muted)]">
                      {EXTENSION_TYPE_LABELS[manifest.type]}
                    </span>
                    <span className="rounded-full bg-[var(--color-accent-soft)] px-1.5 py-0.5 text-2xs font-medium text-[var(--color-accent-strong)]">
                      官方
                    </span>
                    {entry.featured ? (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-[var(--color-highlight-soft)] px-1.5 py-0.5 text-2xs font-medium text-[var(--color-highlight-strong)]">
                        <Sparkles className="h-2.5 w-2.5" />
                        精选
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-2xs leading-relaxed text-[var(--color-text-muted)]">
                    {manifest.description}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-2xs text-[var(--color-text-faint)]">
                <span className="font-mono">v{manifest.version}</span>
                <span>·</span>
                <span>{manifest.permissions.length} 项权限</span>
                <span>·</span>
                <span>同类已安装 {sameType}</span>
              </div>

              <p className="text-2xs leading-relaxed text-[var(--color-text-faint)]">
                {EXTENSION_TYPE_HINTS[manifest.type]}
                {manifest.type === 'appearance'
                  ? ' 安装后到「外观」中替换同类维度值。'
                  : ' 与同类扩展并存，可单独启停。'}
              </p>

              <div className="mt-auto flex justify-end gap-2">
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    setDetailEntry(entry);
                  }}
                  className="rounded-lg border border-[var(--color-border-strong)] px-2.5 py-1.5 text-2xs font-medium text-[var(--color-text)] hover:bg-[var(--color-surface-subtle)]"
                >
                  详情
                </button>
                <button
                  type="button"
                  disabled={installed}
                  onClick={(event) => {
                    event.stopPropagation();
                    onInstall(entry);
                  }}
                  className={
                    installed
                      ? 'inline-flex items-center gap-1 rounded-lg border border-[var(--color-border)] px-2.5 py-1.5 text-2xs font-medium text-[var(--color-text-faint)]'
                      : 'inline-flex items-center gap-1 rounded-lg bg-[var(--color-accent)] px-2.5 py-1.5 text-2xs font-medium text-[var(--color-on-accent)] hover:bg-[var(--color-accent-strong)]'
                  }
                >
                  <Download className="h-3 w-3" />
                  {installed ? '已安装' : '安装'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="ui-settings-block ui-settings-block-muted space-y-2">
        <div className="flex items-center gap-1.5 text-2xs font-medium text-[var(--color-text)]">
          <Store className="h-3.5 w-3.5 text-[var(--color-accent)]" />
          社区扩展
        </div>
        <p className="text-2xs leading-relaxed text-[var(--color-text-muted)]">
          在线社区市场尚未接入。当前可以通过「已安装」页的本地 JSON 导入社区包；后续会接入签名、审核、版本更新与权限变更通道。
        </p>
        <button
          type="button"
          onClick={onOpenGuide}
          className="text-2xs font-medium text-[var(--color-accent-strong)] hover:underline"
        >
          查看扩展开发指南 →
        </button>
      </div>

      {detailEntry ? (
        <CatalogDetailDialog
          entry={detailEntry}
          installed={installedIds.has(detailEntry.manifest.id)}
          sameTypeCount={
            records.filter(
              (record) =>
                record.manifest.type === detailEntry.manifest.type,
            ).length
          }
          onClose={() => setDetailEntry(null)}
          onInstall={onInstall}
          onOpenUsage={onOpenUsage}
        />
      ) : null}
    </div>
  );
};
