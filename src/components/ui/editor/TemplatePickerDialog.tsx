import React, { useEffect, useMemo, useState } from 'react';
import { LayoutTemplate, Search, X } from 'lucide-react';
import type { ContentTemplateRecord } from '../../../extensions/packs/content/store';
import { cn } from '../../../lib/utils';

interface TemplatePickerDialogProps {
  templates: ContentTemplateRecord[];
  onCancel: () => void;
  onSelect: (template: ContentTemplateRecord) => void;
  title?: string;
  description?: string;
}

export const TemplatePickerDialog: React.FC<TemplatePickerDialogProps> = ({
  templates,
  onCancel,
  onSelect,
  title = '选择模板',
  description,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onCancel]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return templates;
    return templates.filter(
      (template) =>
        template.name.toLowerCase().includes(q) ||
        template.description.toLowerCase().includes(q) ||
        template.id.toLowerCase().includes(q),
    );
  }, [query, templates]);

  return (
    <div
      className="fixed inset-0 z-[130] flex items-center justify-center bg-[var(--color-overlay)] p-4 backdrop-blur-[2px]"
      onClick={onCancel}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="template-picker-title"
        className="flex max-h-[80vh] w-full max-w-md flex-col rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--color-accent-soft)] text-[var(--color-accent-strong)]">
              <LayoutTemplate className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h3
                id="template-picker-title"
                className="text-sm font-semibold text-[var(--color-text)]"
              >
                {title}
              </h3>
              <p className="mt-1 text-2xs leading-relaxed text-[var(--color-text-muted)]">
                {description ??
                  `共 ${templates.length} 个内容模板；选择后会插入当前光标位置。`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="关闭模板选择"
            className="rounded-md p-1 text-[var(--color-text-faint)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <label className="mt-4 flex items-center gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-2.5 py-2 focus-within:border-[var(--color-accent)]">
          <Search className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-faint)]" />
          <input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="搜索模板…"
            aria-label="搜索模板"
            className="min-w-0 flex-1 bg-transparent text-xs text-[var(--color-text)] placeholder:text-[var(--color-text-faint)] focus:outline-none"
          />
        </label>

        <div className="mt-2 min-h-0 flex-1 overflow-y-auto p-1">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-xs text-[var(--color-text-faint)]">
              没有匹配的模板
            </div>
          ) : (
            filtered.map((template) => (
              <button
                key={template.id}
                type="button"
                data-template-id={template.id}
                onClick={() => onSelect(template)}
                className={cn(
                  'flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors',
                  'hover:bg-[color-mix(in_srgb,var(--color-text)_5%,transparent)]',
                )}
              >
                <LayoutTemplate className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-text-faint)]" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-medium text-[var(--color-text)]">
                    {template.name}
                  </span>
                  <span className="block truncate text-2xs text-[var(--color-text-muted)]">
                    {template.description || '插入内容模板'}
                  </span>
                </span>
              </button>
            ))
          )}
        </div>

        <p className="mt-2 text-2xs leading-relaxed text-[var(--color-text-faint)]">
          模板只生成普通 Markdown，不会写入其它笔记；带变量的模板会先询问变量。
        </p>
      </div>
    </div>
  );
};
