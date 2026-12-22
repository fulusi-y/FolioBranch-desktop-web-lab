import React from 'react';
import { FileText } from 'lucide-react';
import { MarkdownView, toggleMarkdownTaskAtIndex } from '../../../components/ui/MarkdownView';
import type { EditorProps } from './editorTypes';

/**
 * Mode 3: Pure Reading Preview (HTML + Active CSS Theme)
 */
export const PreviewEditor: React.FC<EditorProps> = ({
  content,
  onContentChange,
  onRequestEdit,
  readOnly = false,
}) =>
  content.trim() ? (
    <MarkdownView
      content={content}
      onToggleCheckbox={
        readOnly
          ? undefined
          : (idx, checked) => onContentChange(toggleMarkdownTaskAtIndex(content, idx, checked))
      }
    />
  ) : (
    <div className="flex min-h-[52vh] flex-col items-center justify-center px-6 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-accent-soft)] text-[var(--color-accent-strong)]">
        <FileText className="h-5 w-5" />
      </span>
      <h2 className="mt-4 font-serif-editorial text-2xl font-medium text-[var(--color-text)]">
        这篇笔记还没有正文
      </h2>
      <p className="mt-2 max-w-sm text-xs leading-relaxed text-[var(--color-text-muted)]">
        切换到「文档」开始写作，或在文档模式下输入 / 从模板开始。
      </p>
      {onRequestEdit ? (
        <button
          type="button"
          onClick={onRequestEdit}
          className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-accent)] px-4 py-2 text-xs font-medium text-[var(--color-on-accent)] transition-colors hover:bg-[var(--color-accent-strong)]"
        >
          <FileText className="h-3.5 w-3.5" />
          开始写作
        </button>
      ) : null}
      <p className="mt-3 text-2xs text-[var(--color-text-faint)]">
        预览模式只读；勾选待办仍会写回 Markdown。
      </p>
    </div>
  );
