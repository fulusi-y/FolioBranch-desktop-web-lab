import React from 'react';
import { Plus } from 'lucide-react';
import type { Editor } from '@tiptap/react';
import { EditorContent } from '@tiptap/react';
import { EditorActionsSlot } from '../../../../registries/editorActions';
import { cn } from '../../../../lib/utils';
import { FloatingTableBar } from '../FloatingEditorBars';

interface RichEditorWritingSurfaceProps {
  editable: boolean;
  compact: boolean;
  enableDictation: boolean;
  editor: Editor | null;
  surfaceColor: string;
  inTable: boolean;
  gutterTop: number | null;
  openQuickInsert: () => void;
  handleSurfaceMouseDown: (e: React.MouseEvent<HTMLDivElement>) => void;
  handleContextMenu: (e: React.MouseEvent<HTMLDivElement>) => void;
  assetDragOver: boolean;
  themeClassName: string;
  minHeightClass?: string;
}

export const RichEditorWritingSurface: React.FC<RichEditorWritingSurfaceProps> = ({
  editable,
  compact,
  enableDictation,
  editor,
  surfaceColor,
  inTable,
  gutterTop,
  openQuickInsert,
  handleSurfaceMouseDown,
  handleContextMenu,
  assetDragOver,
  themeClassName,
  minHeightClass,
}) => (
  <>
  {editable && editor && inTable ? <FloatingTableBar editor={editor} surfaceColor={surfaceColor} /> : null}

  {/* Quiet Active-Line Gutter `+` Block Inserter (desktop full canvas) */}
  {editable && !compact && editor && gutterTop !== null ? (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={openQuickInsert}
      style={{ top: `${Math.max(0, gutterTop - 2)}px` }}
      title="插入内容（或直接键入 /）"
      aria-label="插入内容"
      className="hidden md:flex absolute -left-8 z-10 h-6 w-6 items-center justify-center rounded-md text-[var(--color-text-faint)] opacity-50 transition-all hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)] hover:opacity-100 text-[var(--color-text-muted)] dark:hover:bg-[var(--color-surface-subtle)] dark:hover:text-[var(--color-text)]"
    >
      <Plus className="h-3.5 w-3.5" />
    </button>
  ) : null}

  {/* Themed WYSIWYG writing surface — uses exact same `.gk-markdown` + CSS theme as MarkdownView */}
  <div
    onMouseDown={handleSurfaceMouseDown}
    onContextMenu={handleContextMenu}
    className={cn(
      'gk-markdown',
      editable ? 'cursor-text' : 'cursor-default select-text',
      assetDragOver &&
        'cursor-copy outline outline-2 outline-dashed outline-offset-4 outline-[var(--color-accent)]',
      themeClassName,
      compact && 'gk-markdown-compact pl-6',
      compact && editable && enableDictation && 'pr-12',
      minHeightClass ?? (compact ? 'min-h-[180px]' : 'min-h-[64vh]')
    )}
  >
    <EditorContent editor={editor} />
  </div>

  {editable && editor && enableDictation ? (
    <EditorActionsSlot
      slot="floating-actions"
      context={{ editor, editable, compact }}
      className={cn(
        'pointer-events-none absolute right-2 z-20 flex items-center gap-1.5',
        compact ? 'bottom-2' : 'bottom-3',
      )}
    />
  ) : null}
  </>
);
