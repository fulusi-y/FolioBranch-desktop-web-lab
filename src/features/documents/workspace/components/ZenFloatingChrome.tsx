import React from 'react';
import { ListTree, Minimize2 } from 'lucide-react';
import type { NoteLayoutState } from '../useNoteLayout';

interface ZenFloatingChromeProps {
  zenMode: boolean;
  zenWideLayout: boolean;
  onToggleZenMode: () => void;
  rightDrawer: NoteLayoutState['rightDrawer'];
  setRightDrawer: NoteLayoutState['setRightDrawer'];
  outlineToggleLeft: number;
  outlinePanelTop: number;
  outlineLength: number;
}

export const ZenFloatingChrome: React.FC<ZenFloatingChromeProps> = ({
  zenMode,
  zenWideLayout,
  onToggleZenMode,
  rightDrawer,
  setRightDrawer,
  outlineToggleLeft,
  outlinePanelTop,
  outlineLength,
}) => {
  if (!zenMode || !zenWideLayout) return null;
  return (
    <>
    <button
      type="button"
      onClick={onToggleZenMode}
      title="退出专注 (⌘.)"
      aria-label="退出专注 (⌘.)"
      className="fixed right-4 top-6 z-40 inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]/95 text-[var(--color-text-muted)] shadow-lg backdrop-blur-md transition-colors hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)]"
    >
      <Minimize2 className="h-3.5 w-3.5" />
    </button>
    {rightDrawer !== 'outline' ? (
      <button
        type="button"
        onClick={() => setRightDrawer('outline')}
        aria-label="文档大纲"
        aria-expanded={false}
        title="显示文档大纲"
        style={{ left: outlineToggleLeft, top: outlinePanelTop }}
        className="fixed z-40 inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]/95 px-3 text-2xs font-medium text-[var(--color-text-muted)] shadow-lg backdrop-blur-md transition-colors hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)]"
      >
        <ListTree className="h-3.5 w-3.5" />
        <span>大纲</span>
        {outlineLength > 0 ? (
          <span className="rounded-full bg-[var(--color-surface-subtle)] px-1.5 text-2xs leading-[16px] tabular-nums text-[var(--color-text-muted)]">
            {outlineLength}
          </span>
        ) : null}
      </button>
    ) : null}
    </>
  );
};
