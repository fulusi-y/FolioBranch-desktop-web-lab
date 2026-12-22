import React from 'react';

interface WorkspaceShellPreviewProps {
  shellId: string;
}

/**
 * Clean miniature layout preview reflecting the active theme's real colors
 * and corner radii, illustrating top-tab browsing vs. pinned left sidebar.
 */
export const WorkspaceShellPreview: React.FC<WorkspaceShellPreviewProps> = ({ shellId }) => (
  <div
    aria-hidden="true"
    className="mb-3.5 h-28 w-full overflow-hidden rounded-xl border border-[color-mix(in_srgb,var(--color-border)_72%,transparent)] bg-[var(--color-bg)] shadow-[inset_0_1px_0_rgb(255_255_255_/_0.45)]"
  >
    {shellId === 'tabs' ? (
      <div className="flex h-full flex-col">
        {/* Top browser-like tab bar */}
        <div className="flex h-7 items-center gap-1.5 border-b border-[color-mix(in_srgb,var(--color-border)_65%,transparent)] bg-[color-mix(in_srgb,var(--color-surface-subtle)_85%,transparent)] px-2.5">
          <span className="flex items-center gap-1 pr-1">
            <span className="h-1.5 w-1.5 rounded-full bg-[color-mix(in_srgb,var(--color-text)_24%,transparent)]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[color-mix(in_srgb,var(--color-text)_18%,transparent)]" />
          </span>
          <span className="flex h-4.5 items-center rounded-md border border-[color-mix(in_srgb,var(--color-border)_70%,transparent)] bg-[var(--color-surface)] px-2 shadow-[0_1px_1px_rgb(0_0_0_/_0.04)]">
            <span className="h-1.5 w-8 rounded-full bg-[color-mix(in_srgb,var(--color-accent)_68%,transparent)]" />
          </span>
          <span className="flex h-4 items-center rounded-md px-1.5">
            <span className="h-1.5 w-6 rounded-full bg-[color-mix(in_srgb,var(--color-text)_16%,transparent)]" />
          </span>
          <span className="flex h-4 items-center rounded-md px-1.5">
            <span className="h-1.5 w-7 rounded-full bg-[color-mix(in_srgb,var(--color-text)_12%,transparent)]" />
          </span>
          <span className="h-3 w-3 rounded border border-dashed border-[color-mix(in_srgb,var(--color-text)_22%,transparent)]" />
        </div>

        {/* Full-width calm canvas */}
        <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6">
          <div className="h-5 w-full rounded-lg border border-[color-mix(in_srgb,var(--color-border)_72%,transparent)] bg-[var(--color-surface)]" />
          <div className="grid w-full grid-cols-3 gap-1.5">
            <div className="h-7 rounded-md border border-[color-mix(in_srgb,var(--color-border)_68%,transparent)] bg-[var(--color-surface)]" />
            <div className="h-7 rounded-md border border-[color-mix(in_srgb,var(--color-border)_68%,transparent)] bg-[var(--color-surface)]" />
            <div className="h-7 rounded-md border border-[color-mix(in_srgb,var(--color-border)_68%,transparent)] bg-[var(--color-surface)]" />
          </div>
        </div>
      </div>
    ) : (
      <div className="flex h-full">
        {/* Slim vertical navigation rail */}
        <div className="flex w-6 flex-col items-center gap-1.5 border-r border-[color-mix(in_srgb,var(--color-border)_65%,transparent)] bg-[color-mix(in_srgb,var(--color-surface-subtle)_90%,transparent)] py-2.5">
          <span className="h-2.5 w-2.5 rounded-[4px] bg-[var(--color-accent)]" />
          <span className="h-2 w-2 rounded-[3px] bg-[color-mix(in_srgb,var(--color-text)_20%,transparent)]" />
          <span className="h-2 w-2 rounded-[3px] bg-[color-mix(in_srgb,var(--color-text)_16%,transparent)]" />
          <span className="mt-auto h-2 w-2 rounded-full bg-[color-mix(in_srgb,var(--color-text)_16%,transparent)]" />
        </div>

        {/* Folder tree panel */}
        <div className="flex w-16 flex-col gap-1.5 border-r border-[color-mix(in_srgb,var(--color-border)_62%,transparent)] bg-[color-mix(in_srgb,var(--color-surface)_76%,transparent)] p-2">
          <div className="h-1.5 w-8 rounded-full bg-[color-mix(in_srgb,var(--color-text)_30%,transparent)]" />
          <div className="mt-0.5 flex h-3.5 items-center rounded bg-[color-mix(in_srgb,var(--color-accent)_14%,transparent)] px-1">
            <span className="h-1.5 w-8 rounded-full bg-[color-mix(in_srgb,var(--color-accent)_75%,transparent)]" />
          </div>
          <div className="h-1.5 w-10 rounded-full bg-[color-mix(in_srgb,var(--color-text)_14%,transparent)]" />
          <div className="h-1.5 w-7 rounded-full bg-[color-mix(in_srgb,var(--color-text)_12%,transparent)]" />
          <div className="h-1.5 w-9 rounded-full bg-[color-mix(in_srgb,var(--color-text)_12%,transparent)]" />
        </div>

        {/* Document reading/writing canvas */}
        <div className="flex flex-1 flex-col bg-[var(--color-surface)]">
          <div className="flex h-6 items-center gap-1.5 border-b border-[color-mix(in_srgb,var(--color-border)_58%,transparent)] px-2.5">
            <span className="h-1.5 w-9 rounded-full bg-[color-mix(in_srgb,var(--color-text)_34%,transparent)]" />
            <span className="h-1.5 w-6 rounded-full bg-[color-mix(in_srgb,var(--color-text)_14%,transparent)]" />
          </div>
          <div className="flex flex-1 flex-col gap-2 p-3">
            <div className="h-2.5 w-3/5 rounded-full bg-[color-mix(in_srgb,var(--color-text)_28%,transparent)]" />
            <div className="space-y-1.5">
              <div className="h-1.5 w-full rounded-full bg-[color-mix(in_srgb,var(--color-text)_12%,transparent)]" />
              <div className="h-1.5 w-11/12 rounded-full bg-[color-mix(in_srgb,var(--color-text)_10%,transparent)]" />
              <div className="h-1.5 w-4/5 rounded-full bg-[color-mix(in_srgb,var(--color-text)_10%,transparent)]" />
            </div>
          </div>
        </div>
      </div>
    )}
  </div>
);
