import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FilePlus2, PanelLeftClose } from 'lucide-react';
import type { WorkspaceTabMeta } from '../../hooks/usePrefs';
import type { FolderDTO, NoteListItemDTO } from '../../lib/gitkeep';
import { cn } from '../../lib/utils';
import { WorkspaceExplorerTree } from '../folders/WorkspaceExplorerTree';

const EXPLORER_WIDTH_STORAGE_KEY = 'foliobranch:explorer-width';
const DEFAULT_EXPLORER_WIDTH = 256;
const MIN_EXPLORER_WIDTH = 196;
const MAX_EXPLORER_WIDTH = 420;
const COLLAPSE_DRAG_THRESHOLD = 132;

function getEffectiveMaxWidth(): number {
  if (typeof window === 'undefined') return MAX_EXPLORER_WIDTH;
  return Math.min(MAX_EXPLORER_WIDTH, Math.max(MIN_EXPLORER_WIDTH, Math.floor(window.innerWidth * 0.42)));
}

function clampExplorerWidth(width: number): number {
  return Math.round(Math.min(getEffectiveMaxWidth(), Math.max(MIN_EXPLORER_WIDTH, width)));
}

function loadSavedExplorerWidth(): number {
  try {
    const raw = localStorage.getItem(EXPLORER_WIDTH_STORAGE_KEY);
    if (!raw) return DEFAULT_EXPLORER_WIDTH;
    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) return DEFAULT_EXPLORER_WIDTH;
    return clampExplorerWidth(parsed);
  } catch {
    return DEFAULT_EXPLORER_WIDTH;
  }
}

function persistExplorerWidth(width: number): void {
  try {
    localStorage.setItem(EXPLORER_WIDTH_STORAGE_KEY, String(clampExplorerWidth(width)));
  } catch {
    // ignore storage errors
  }
}

interface FileExplorerPanelProps {
  folders: FolderDTO[];
  notes: NoteListItemDTO[];
  docTabs: WorkspaceTabMeta[];
  activeTab: string;
  dirtyMap: Record<string, boolean>;
  workspaceSwitcher?: React.ReactNode;
  onOpenNote: (noteId: string) => void;
  onActivateDocTab: (tabKey: string) => void;
  onCloseDocTab?: (tabKey: string) => void;
  onCreateDraftNote: () => void;
  onCreateDraftInFolder: (folderId: string | null) => void;
  onDropNoteToFolder: (noteId: string, folderId: string | null) => void;
  onTogglePin?: (note: NoteListItemDTO) => void;
  onToggleArchive?: (note: NoteListItemDTO) => void;
  onDelete?: (note: NoteListItemDTO) => void;
  onCollapse: () => void;
}

/**
 * Pure, full-height File & Folder Explorer Drawer for the Writing Studio mode.
 * Houses the full-width Workspace Switcher in its header and supports
 * VS Code / Linear style drag resizing with min/max bounds and drag-past-min auto-collapse.
 */
export const FileExplorerPanel: React.FC<FileExplorerPanelProps> = ({
  folders,
  notes,
  docTabs,
  activeTab,
  dirtyMap,
  workspaceSwitcher,
  onOpenNote,
  onActivateDocTab,
  onCloseDocTab,
  onCreateDraftNote,
  onCreateDraftInFolder,
  onDropNoteToFolder,
  onTogglePin,
  onToggleArchive,
  onDelete,
  onCollapse,
}) => {
  const [width, setWidth] = useState<number>(loadSavedExplorerWidth);
  const [dragging, setDragging] = useState(false);
  const [nearCollapse, setNearCollapse] = useState(false);

  const widthRef = useRef(width);
  widthRef.current = width;
  const cleanupDragRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const onResize = () => {
      setWidth((prev) => clampExplorerWidth(prev));
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      cleanupDragRef.current?.();
    };
  }, []);

  const handleResetWidth = useCallback(() => {
    setWidth(DEFAULT_EXPLORER_WIDTH);
    persistExplorerWidth(DEFAULT_EXPLORER_WIDTH);
  }, []);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    event.preventDefault();
    cleanupDragRef.current?.();

    const startX = event.clientX;
    const startWidth = widthRef.current;
    let lastValidWidth = startWidth;
    let inCollapseZone = false;

    setDragging(true);
    setNearCollapse(false);
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';

    const finishDrag = (shouldPersist: boolean) => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      cleanupDragRef.current = null;
      setDragging(false);
      setNearCollapse(false);

      if (shouldPersist) {
        if (inCollapseZone) {
          setWidth(MIN_EXPLORER_WIDTH);
          persistExplorerWidth(MIN_EXPLORER_WIDTH);
        } else {
          persistExplorerWidth(lastValidWidth);
        }
      }
    };

    const onPointerMove = (moveEvent: PointerEvent) => {
      const rawWidth = startWidth + (moveEvent.clientX - startX);

      if (rawWidth < COLLAPSE_DRAG_THRESHOLD) {
        // Restore pre-collapse valid width before closing so re-opening resumes nicely.
        persistExplorerWidth(lastValidWidth);
        finishDrag(false);
        onCollapse();
        return;
      }

      if (rawWidth < MIN_EXPLORER_WIDTH) {
        inCollapseZone = true;
        setNearCollapse(true);
        const damped = Math.round(
          MIN_EXPLORER_WIDTH - (MIN_EXPLORER_WIDTH - rawWidth) * 0.18
        );
        setWidth(Math.max(182, damped));
        return;
      }

      inCollapseZone = false;
      setNearCollapse(false);
      const next = clampExplorerWidth(rawWidth);
      lastValidWidth = next;
      setWidth(next);
    };

    const onPointerUp = () => finishDrag(true);

    cleanupDragRef.current = () => finishDrag(false);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
  };

  const handleSeparatorKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      if (width <= MIN_EXPLORER_WIDTH) {
        persistExplorerWidth(DEFAULT_EXPLORER_WIDTH);
        onCollapse();
      } else {
        const next = clampExplorerWidth(width - 16);
        setWidth(next);
        persistExplorerWidth(next);
      }
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      const next = clampExplorerWidth(width + 16);
      setWidth(next);
      persistExplorerWidth(next);
    } else if (event.key === 'Enter' || event.key === 'Home') {
      event.preventDefault();
      handleResetWidth();
    }
  };

  return (
    <aside
      style={{ width }}
      className={cn(
        'ui-frosted-panel relative flex h-full shrink-0 flex-col border-r border-[color-mix(in_srgb,var(--color-border)_58%,transparent)] select-none',
        !dragging && 'transition-[width,opacity] duration-150',
        nearCollapse && 'opacity-75'
      )}
    >
      {/* Slim Header aligned with Editor TabStrip (h-11) */}
      <div className="flex h-11 shrink-0 items-center justify-between gap-1.5 border-b border-[color-mix(in_srgb,var(--color-border)_52%,transparent)] px-3">
        {workspaceSwitcher ? (
          <div className="min-w-0 flex-1">{workspaceSwitcher}</div>
        ) : (
          <div className="flex min-w-0 items-center gap-2 px-0.5">
            <span className="truncate text-xs font-semibold tracking-tight text-[var(--color-text)]">
              笔记目录
            </span>
            <span className="text-2xs text-[var(--color-text-faint)] tabular-nums">{notes.length}</span>
          </div>
        )}
        <button
          type="button"
          onClick={onCollapse}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] text-[var(--color-text-muted)] transition-colors hover:bg-[color-mix(in_srgb,var(--color-text)_5%,transparent)] hover:text-[var(--color-text)]"
          title="收起目录栏 (⌘\)"
          aria-label="收起目录栏"
        >
          <PanelLeftClose className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Elevated Studio Action Button */}
      <div className="shrink-0 px-3 pt-3 pb-2">
        <button
          type="button"
          onClick={onCreateDraftNote}
          className="group flex h-9 w-full items-center justify-between rounded-[10px] border border-[color-mix(in_srgb,var(--color-accent)_20%,var(--color-border))] bg-[color-mix(in_srgb,var(--color-accent)_8%,var(--color-surface))] px-3 text-xs font-medium text-[var(--color-accent-strong)] shadow-[inset_0_1px_0_rgb(255_255_255_/_0.65),0_1px_3px_rgb(0_0_0_/_0.04)] transition-all duration-150 hover:-translate-y-px hover:border-[color-mix(in_srgb,var(--color-accent)_36%,transparent)] hover:bg-[color-mix(in_srgb,var(--color-accent)_13%,var(--color-surface))] active:translate-y-0 active:scale-[0.99] dark:text-[var(--color-accent)] dark:shadow-[inset_0_1px_0_rgb(255_255_255_/_0.07),0_4px_12px_-6px_rgb(0_0_0_/_0.45)] whitespace-nowrap"
        >
          <span className="flex items-center gap-2">
            <FilePlus2 className="h-3.5 w-3.5 transition-transform duration-150 group-hover:scale-105" />
            <span>新建笔记</span>
          </span>
          <span className="rounded-[5px] bg-[color-mix(in_srgb,var(--color-accent)_11%,transparent)] px-1.5 py-0.5 font-mono text-[10px] leading-none text-[var(--color-accent-strong)] opacity-75 dark:text-[var(--color-accent)]">
            +
          </span>
        </button>
      </div>

      {/* Full-Height Scrollable Explorer Tree */}
      <div className="flex-1 overflow-y-auto px-2.5 pb-4 pt-1">
        <WorkspaceExplorerTree
          folders={folders}
          notes={notes}
          docTabs={docTabs}
          activeTab={activeTab}
          dirtyMap={dirtyMap}
          onOpenNote={onOpenNote}
          onActivateDocTab={onActivateDocTab}
          onCloseDocTab={onCloseDocTab}
          onCreateDraftInFolder={onCreateDraftInFolder}
          onDropNoteToFolder={onDropNoteToFolder}
          onTogglePin={onTogglePin}
          onToggleArchive={onToggleArchive}
          onDelete={onDelete}
        />
      </div>

      {/* Interactive Right-Edge Drag Resizer (supports min/max clamp, drag-to-collapse, & double-click reset) */}
      <div
        role="separator"
        tabIndex={0}
        aria-orientation="vertical"
        aria-label="拖拽调整目录栏宽度（双击恢复默认，左拖过窄自动收起）"
        aria-valuemin={MIN_EXPLORER_WIDTH}
        aria-valuemax={MAX_EXPLORER_WIDTH}
        aria-valuenow={width}
        title="拖拽调整宽度 · 双击恢复默认 · 继续左拖收起"
        onPointerDown={handlePointerDown}
        onDoubleClick={handleResetWidth}
        onKeyDown={handleSeparatorKeyDown}
        className="group/resize absolute inset-y-0 -right-[5px] z-30 flex w-[10px] cursor-col-resize touch-none items-center justify-center focus:outline-none"
      >
        <span
          aria-hidden="true"
          className={cn(
            'h-full w-[2px] rounded-full transition-colors duration-150',
            nearCollapse
              ? 'bg-[var(--color-highlight)]'
              : dragging
                ? 'bg-[var(--color-accent)]'
                : 'bg-transparent group-hover/resize:bg-[color-mix(in_srgb,var(--color-accent)_55%,transparent)] group-focus-visible/resize:bg-[var(--color-accent)]'
          )}
        />
        <span
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute h-8 w-[3px] rounded-full transition-opacity duration-150',
            nearCollapse
              ? 'bg-[var(--color-highlight)] opacity-100'
              : dragging
                ? 'bg-[var(--color-accent)] opacity-100'
                : 'bg-[var(--color-accent)] opacity-0 group-hover/resize:opacity-90'
          )}
        />
        {nearCollapse ? (
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 whitespace-nowrap rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 text-2xs font-medium text-[var(--color-text)] shadow-md">
            继续左拖收起目录
          </span>
        ) : null}
      </div>
    </aside>
  );
};
