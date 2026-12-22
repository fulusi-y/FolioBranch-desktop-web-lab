import React from 'react';
import {
  Columns3,
  Plus,
  Rows3,
  Trash2,
} from 'lucide-react';
import { noteColorOf } from '../../../../lib/gitkeep';
import { cn } from '../../../../lib/utils';
import type { FloatingTableBarProps } from './floatingEditorModel';

/**
 * Contextual Table Toolbar — appears cleanly only when the caret is inside a Markdown table.
 */
export const FloatingTableBar: React.FC<FloatingTableBarProps> = ({ editor, surfaceColor }) => {
  const colorDef = noteColorOf(surfaceColor);
  return (
    <div
      onMouseDown={(e) => e.preventDefault()}
      className={cn(
        'mb-3 inline-flex flex-wrap items-center gap-1 rounded-lg border px-2 py-1 text-2xs text-[var(--color-text-secondary)] shadow-xs transition-colors',
        colorDef.popoverSurface
      )}
    >
      <span className="mr-1 font-medium text-[var(--color-text-faint)]">表格</span>
      <button
        type="button"
        onClick={() => editor.chain().focus().addRowAfter().run()}
        className={cn(
          'inline-flex items-center gap-1 rounded px-1.5 py-0.5 hover:text-[var(--color-text)]',
          colorDef.popoverHover
        )}
      >
        <Plus className="h-3 w-3" />
        <Rows3 className="h-3 w-3" />
        <span>加行</span>
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().addColumnAfter().run()}
        className={cn(
          'inline-flex items-center gap-1 rounded px-1.5 py-0.5 hover:text-[var(--color-text)]',
          colorDef.popoverHover
        )}
      >
        <Plus className="h-3 w-3" />
        <Columns3 className="h-3 w-3" />
        <span>加列</span>
      </button>
      <span className={cn('mx-0.5 h-3.5 w-px border-r', colorDef.popoverDivider)} />
      <button
        type="button"
        onClick={() => editor.chain().focus().deleteRow().run()}
        className={cn('rounded px-1.5 py-0.5 hover:text-[var(--color-danger)] dark:hover:text-[var(--color-danger)]', colorDef.popoverHover)}
      >
        删行
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().deleteColumn().run()}
        className={cn('rounded px-1.5 py-0.5 hover:text-[var(--color-danger)] dark:hover:text-[var(--color-danger)]', colorDef.popoverHover)}
      >
        删列
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().deleteTable().run()}
        className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[color-mix(in_srgb,var(--color-danger)_85%,transparent)] dark:text-[color-mix(in_srgb,var(--color-danger)_85%,transparent)] hover:bg-[color-mix(in_srgb,var(--color-danger)_10%,transparent)]"
      >
        <Trash2 className="h-3 w-3" />
        <span>删表</span>
      </button>
    </div>
  );
};
