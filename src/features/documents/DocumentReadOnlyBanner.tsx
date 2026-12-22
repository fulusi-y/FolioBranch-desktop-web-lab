import React from 'react';
import { ArrowRight, Lock } from 'lucide-react';

export interface DocumentReadOnlyAction {
  label: string;
  onClick: () => void;
}

/**
 * Contextual copy for a document-level read-only state. The caller can tailor
 * the reason/CTA per source (sample workspace, shared link, missing edit
 * permission, locked version) while the banner keeps one consistent,
 * prominent presentation.
 */
export interface DocumentReadOnlyNotice {
  title?: string;
  badge?: string;
  description?: string;
  primaryAction?: DocumentReadOnlyAction;
  secondaryAction?: DocumentReadOnlyAction;
}

interface DocumentReadOnlyBannerProps {
  notice?: DocumentReadOnlyNotice;
}

/**
 * Persistent document-level read-only ribbon.
 *
 * Placement rationale: view/permission state belongs above the document canvas
 * rather than inside the editing toolbar (where it reads like a toolbar button
 * competing with save/mode controls). This mirrors the full-width read-only /
 * view-only notices used by Word, Confluence and viewer-mode products, keeps
 * the state visible while the document scrolls, and leaves room for the reason
 * and a contextual next step such as switching to an editable workspace or
 * requesting edit access.
 */
export const DocumentReadOnlyBanner: React.FC<DocumentReadOnlyBannerProps> = ({
  notice,
}) => {
  const title = notice?.title ?? '只读文档';
  const badge = notice?.badge ?? '只读';
  const description =
    notice?.description ??
    '当前文档处于只读模式，无法编辑；你仍可阅读、选择复制与导出内容。';
  const primaryAction = notice?.primaryAction;
  const secondaryAction = notice?.secondaryAction;
  const hasActions = Boolean(primaryAction || secondaryAction);

  return (
    <div
      role="status"
      aria-label="文档只读提示"
      data-testid="document-readonly-banner"
      className="flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-[color-mix(in_srgb,var(--color-info)_26%,var(--color-border))] bg-[var(--color-info-soft)] px-4 py-2"
    >
      <div className="flex min-w-0 flex-1 items-center gap-2.5">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--color-info)] text-[var(--color-inverse-text)] shadow-xs">
          <Lock className="h-3.5 w-3.5" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="text-xs font-semibold tracking-tight text-[var(--color-text)]">
              {title}
            </span>
            {badge ? (
              <span className="inline-flex items-center rounded-full border border-[color-mix(in_srgb,var(--color-info)_38%,transparent)] bg-[var(--color-surface)]/75 px-2 py-0.5 text-2xs font-semibold uppercase tracking-[0.08em] text-[var(--color-info)]">
                {badge}
              </span>
            ) : null}
            <span className="text-2xs leading-relaxed text-[var(--color-text-muted)]">
              {description}
            </span>
          </div>
        </div>
      </div>
      {hasActions ? (
        <div className="ml-auto flex shrink-0 flex-wrap items-center gap-1.5">
          {secondaryAction ? (
            <button
              type="button"
              onClick={secondaryAction.onClick}
              className="inline-flex h-7 items-center rounded-lg px-2.5 text-2xs font-medium text-[var(--color-text-muted)] transition-colors hover:bg-[color-mix(in_srgb,var(--color-info)_10%,transparent)] hover:text-[var(--color-text)]"
            >
              {secondaryAction.label}
            </button>
          ) : null}
          {primaryAction ? (
            <button
              type="button"
              onClick={primaryAction.onClick}
              className="inline-flex h-7 items-center gap-1 rounded-lg bg-[var(--color-info)] px-2.5 text-2xs font-semibold text-[var(--color-inverse-text)] transition-colors hover:bg-[color-mix(in_srgb,var(--color-info)_86%,var(--color-text))]"
            >
              <span>{primaryAction.label}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};
