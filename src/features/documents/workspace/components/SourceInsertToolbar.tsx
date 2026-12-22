import React from 'react';
import { Columns2 } from 'lucide-react';
import { cn } from '../../../../lib/utils';
import { SOURCE_SNIPPETS } from '../sourceSnippets';

interface SourceInsertToolbarProps {
  readOnly: boolean;
  splitPreview: boolean;
  insertSnippet: (snippet: string) => void;
  handleSelectSourceLayout: (layout: 'source' | 'split') => void;
}

export const SourceInsertToolbar: React.FC<SourceInsertToolbarProps> = ({
  readOnly,
  splitPreview,
  insertSnippet,
  handleSelectSourceLayout,
}) => (
    <div
      role="toolbar"
      aria-label="源码编辑工具条"
      data-testid="source-insert-toolbar"
      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--color-border)]/70 bg-[var(--color-bg-subtle)]/70 p-1.5"
    >
      <div className="flex min-w-0 flex-wrap items-center gap-1">
        {!readOnly ? (
          <>
            <span className="px-1.5 text-2xs font-medium tracking-[0.08em] text-[var(--color-text-faint)]">
              插入
            </span>
            {SOURCE_SNIPPETS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => insertSnippet(item.snippet)}
                  className="inline-flex h-7 items-center gap-1 rounded-lg px-2 text-2xs font-medium text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-surface)] hover:text-[var(--color-text)]"
                >
                  <Icon className="h-3 w-3" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </>
        ) : (
          <span className="px-1.5 text-2xs font-medium text-[var(--color-text-faint)]">
            源码只读
          </span>
        )}
      </div>
      <button
        type="button"
        onClick={() => handleSelectSourceLayout(splitPreview ? 'source' : 'split')}
        aria-pressed={splitPreview}
        title={splitPreview ? '关闭分屏预览' : '分屏预览：左侧源码、右侧实时排版'}
        className={cn(
          'inline-flex h-7 shrink-0 items-center gap-1 rounded-lg border px-2 text-2xs font-medium transition-colors',
          splitPreview
            ? 'border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-text)] shadow-xs'
            : 'border-transparent text-[var(--color-text-muted)] hover:bg-[var(--color-surface)] hover:text-[var(--color-text)]'
        )}
      >
        <Columns2 className="h-3 w-3" />
        <span>分屏</span>
      </button>
    </div>
);
