import React from 'react';
import { MarkdownView, toggleMarkdownTaskAtIndex } from '../../../components/ui/MarkdownView';
import type { EditorProps } from './editorTypes';

/**
 * Mode 2: Raw Markdown Source Editor (supports optional Split Preview controlled by workspace dock)
 * Zero redundant headers — starts directly at line 1 of the note content.
 */
export const SourceEditor: React.FC<EditorProps> = ({
  content,
  onContentChange,
  textareaRef,
  onSubmitRequest,
  splitPreview = false,
  readOnly = false,
  toolbar,
}) => {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (readOnly) return;
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      onSubmitRequest();
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const el = e.currentTarget;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const next = `${content.slice(0, start)}  ${content.slice(end)}`;
      onContentChange(next);
      requestAnimationFrame(() => {
        el.setSelectionRange(start + 2, start + 2);
      });
    }
  };

  if (splitPreview) {
    return (
      <div className="grid min-h-[56vh] grid-cols-1 gap-8 md:grid-cols-2">
        <div className="border-b border-[var(--color-border)] pb-6 md:border-b-0 md:border-r md:pb-0 md:pr-7">
          {toolbar ? <div className="mb-3">{toolbar}</div> : null}
          <textarea
            ref={textareaRef}
            value={content}
            readOnly={readOnly}
            onChange={(e) => {
              if (!readOnly) onContentChange(e.target.value);
            }}
            onKeyDown={handleKeyDown}
            placeholder={readOnly ? '示例工作区为只读导览。' : '编写 Markdown 源码，右侧实时套用当前主题排版…'}
            className="min-h-[52vh] w-full resize-none bg-transparent font-mono text-sm leading-7 text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] dark:placeholder:text-[var(--color-text-muted)] focus:outline-none read-only:cursor-default"
          />
        </div>
        <div className="min-w-0">
          {content.trim() ? (
            <MarkdownView
              content={content}
              onToggleCheckbox={
                readOnly
                  ? undefined
                  : (idx, checked) =>
                      onContentChange(toggleMarkdownTaskAtIndex(content, idx, checked))
              }
            />
          ) : (
            <p className="text-sm text-[var(--color-text-faint)]">在左侧输入 Markdown 内容即可实时对照预览。</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      {toolbar ? <div className="mb-3">{toolbar}</div> : null}
      <textarea
        ref={textareaRef}
        value={content}
        readOnly={readOnly}
        onChange={(e) => {
          if (!readOnly) onContentChange(e.target.value);
        }}
        onKeyDown={handleKeyDown}
        placeholder={
          readOnly
            ? '示例工作区为只读导览。'
            : '开始书写 Markdown 内容…（首行 # 标题会自动同步为标签页名，⌘/Ctrl + Enter 存档）'
        }
        className="min-h-[60vh] w-full resize-none bg-transparent font-mono text-sm leading-7 text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] dark:placeholder:text-[var(--color-text-muted)] focus:outline-none read-only:cursor-default"
      />
    </div>
  );
};
