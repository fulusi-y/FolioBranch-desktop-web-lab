import React from 'react';
import { ListTree, Minimize2 } from 'lucide-react';
import { cn } from '../../../../lib/utils';
import type { DocumentReadOnlyNotice } from '../../DocumentReadOnlyBanner';
import type { NoteDocumentState } from '../noteWorkspaceTypes';
import type { NoteEditorModeState } from '../useNoteEditorMode';
import type { NoteLayoutState } from '../useNoteLayout';
import type { NoteSaveActionsState } from '../useNoteSaveActions';
import {
  ZenExpandedControls,
  ZenReadOnlyPill,
  ZenTriggerButton,
} from './ZenToolbarControls';

interface ZenToolbarProps {
  doc: NoteDocumentState;
  readOnly: boolean;
  readOnlyNotice?: DocumentReadOnlyNotice;
  editor: NoteEditorModeState;
  save: NoteSaveActionsState;
  layout: NoteLayoutState;
  outlineLength: number;
  onToggleZenMode: () => void;
}

export const ZenToolbar: React.FC<ZenToolbarProps> = ({
  doc,
  readOnly,
  readOnlyNotice,
  editor,
  save,
  layout,
  outlineLength,
  onToggleZenMode,
}) => {
  const {
    zenWideLayout,
    zenToolbarRef,
    zenToolbarLeft,
    zenToolbarMaxWidth,
    zenBarExpanded,
    setZenBarHovered,
    setZenBarFocused,
    rightDrawer,
    setRightDrawer,
  } = layout;

  const zenReadOnlyPill = (
    <ZenReadOnlyPill readOnly={readOnly} readOnlyNotice={readOnlyNotice} />
  );
  const zenTriggerButton = (
    <ZenTriggerButton
      doc={doc}
      zenModeLabel={editor.zenModeLabel}
      ZenModeIcon={editor.ZenModeIcon}
      zenBarExpanded={zenBarExpanded}
      setZenBarFocused={setZenBarFocused}
    />
  );
  const zenExpandedControls = (
    <ZenExpandedControls
      doc={doc}
      writingModes={editor.writingModes}
      activeWritingMode={editor.activeWritingMode}
      selectWritingMode={editor.selectWritingMode}
      canPreviewNotes={editor.canPreviewNotes}
      toggleReadingMode={editor.toggleReadingMode}
      editorId={editor.editorId}
      executeQuickSave={save.executeQuickSave}
    />
  );

  return zenWideLayout ? (
    <div
      ref={zenToolbarRef}
      data-testid="zen-toolbar"
      style={{ left: zenToolbarLeft, maxWidth: zenToolbarMaxWidth }}
      className="fixed top-6 z-40 max-w-[calc(100vw-2rem)]"
      onMouseEnter={() => setZenBarHovered(true)}
      onMouseLeave={() => setZenBarHovered(false)}
      onFocus={() => setZenBarFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setZenBarFocused(false);
        }
      }}
    >
      <div
        className={cn(
          'flex flex-wrap items-center gap-0.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]/95 p-1 text-2xs shadow-lg backdrop-blur-md transition-opacity duration-200',
          zenBarExpanded ? 'opacity-100' : 'opacity-80 hover:opacity-100'
        )}
      >
        {zenTriggerButton}
        {zenReadOnlyPill}
        {zenBarExpanded ? (
          <>
            <span className="mx-0.5 h-4 w-px bg-[var(--color-border)]" aria-hidden="true" />
            {zenExpandedControls}
          </>
        ) : null}
      </div>
    </div>
  ) : (
    <div
      data-testid="zen-compact-bar"
      className="relative z-30 flex h-12 shrink-0 items-center justify-between gap-2 border-b border-[var(--color-border)]/70 bg-[var(--color-bg)]/95 px-3 backdrop-blur-md"
    >
      <div
        ref={zenToolbarRef}
        data-testid="zen-toolbar"
        className="relative flex min-w-0 items-center"
        onMouseEnter={() => setZenBarHovered(true)}
        onMouseLeave={() => setZenBarHovered(false)}
        onFocus={() => setZenBarFocused(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            setZenBarFocused(false);
          }
        }}
      >
        <div
          className={cn(
            'flex items-center gap-0.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]/95 p-1 text-2xs shadow-sm transition-colors',
            zenBarExpanded && 'border-[var(--color-border-strong)]'
          )}
        >
          {zenTriggerButton}
          {zenReadOnlyPill}
        </div>
        {zenBarExpanded ? (
          <div className="absolute top-full left-0 z-50 pt-1.5">
            <div
              data-testid="zen-toolbar-popover"
              className="flex max-w-[min(22rem,calc(100vw-1.5rem))] flex-wrap items-center gap-0.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-1 text-2xs shadow-xl"
            >
              {zenExpandedControls}
            </div>
          </div>
        ) : null}
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        {rightDrawer !== 'outline' ? (
          <button
            type="button"
            onClick={() => setRightDrawer('outline')}
            aria-label="文档大纲"
            aria-expanded={false}
            title="显示文档大纲"
            className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)]/90 px-2.5 text-2xs font-medium text-[var(--color-text-muted)] shadow-xs transition-colors hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)]"
          >
            <ListTree className="h-3.5 w-3.5" />
            <span>大纲</span>
            {outlineLength > 0 ? (
              <span className="rounded-full bg-[var(--color-surface-subtle)] px-1.5 py-0.5 text-2xs leading-none tabular-nums text-[var(--color-text-muted)]">
                {outlineLength}
              </span>
            ) : null}
          </button>
        ) : null}
        <button
          type="button"
          onClick={onToggleZenMode}
          title="退出专注 (⌘.)"
          aria-label="退出专注 (⌘.)"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)]/90 text-[var(--color-text-muted)] shadow-xs transition-colors hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)]"
        >
          <Minimize2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};
