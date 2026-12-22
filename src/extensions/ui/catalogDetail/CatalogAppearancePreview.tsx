import React from 'react';
import type { AppearanceExtension } from '../../contracts/appearance';
import { CatalogChip } from './CatalogDetailPrimitives';

interface CatalogAppearancePreviewProps {
  manifest: AppearanceExtension;
}

export const CatalogAppearancePreview: React.FC<CatalogAppearancePreviewProps> = ({
  manifest,
}) => {
  const tokens = manifest.tokens ?? {};
  const values = manifest.values ?? {};
  const radius =
    tokens['--radius-lg'] ?? tokens['--radius-card'] ?? '0.75rem';
  const colorTokens = Object.entries(tokens).filter(
    ([key, value]) =>
      key.startsWith('--color-') &&
      !value.includes('var(') &&
      value.trim().length > 0,
  );
  const tokenEntries = Object.entries(tokens).slice(0, 8);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {Object.entries(values).map(([key, value]) => (
          <CatalogChip key={key}>
            {key}: {String(value)}
          </CatalogChip>
        ))}
      </div>
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4">
        <div
          className="border border-[var(--color-border)] bg-[var(--color-surface)] p-3"
          style={{ borderRadius: radius }}
        >
          <div className="text-xs font-semibold text-[var(--color-text)]">
            预览卡片
          </div>
          <p className="mt-1 text-2xs leading-relaxed text-[var(--color-text-muted)]">
            容器、按钮和输入框会使用新的外观维度值。
          </p>
          <div className="mt-2 flex items-center gap-2">
            <span
              className="inline-flex items-center rounded-md bg-[var(--color-accent)] px-2.5 py-1 text-2xs font-medium text-[var(--color-on-accent)]"
              style={{ borderRadius: radius }}
            >
              示例按钮
            </span>
            <span
              className="inline-flex items-center border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-2.5 py-1 text-2xs text-[var(--color-text-muted)]"
              style={{ borderRadius: radius }}
            >
              示例输入
            </span>
          </div>
        </div>
      </div>
      {colorTokens.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {colorTokens.slice(0, 8).map(([key, value]) => (
            <span
              key={key}
              title={key}
              className="h-7 w-7 rounded-full border border-[var(--color-border)]"
              style={{ backgroundColor: value }}
            />
          ))}
        </div>
      ) : null}
      {tokenEntries.length > 0 ? (
        <div className="overflow-hidden rounded-lg border border-[var(--color-border)]">
          {tokenEntries.map(([key, value]) => (
            <div
              key={key}
              className="flex items-center justify-between gap-2 border-b border-[var(--color-border-subtle)] px-2.5 py-1.5 last:border-b-0"
            >
              <code className="font-mono text-2xs text-[var(--color-text-muted)]">
                {key}
              </code>
              <code className="truncate font-mono text-2xs text-[var(--color-text-faint)]">
                {value}
              </code>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
};
