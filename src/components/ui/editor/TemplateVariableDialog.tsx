import React, { useEffect, useState } from 'react';
import { LayoutTemplate, X } from 'lucide-react';
import type { ContentTemplateRecord } from '../../../extensions/packs/content/store';

interface TemplateVariableDialogProps {
  template: ContentTemplateRecord;
  onCancel: () => void;
  onConfirm: (values: Record<string, string>) => void;
}

const inputClass =
  'w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-2.5 py-1.5 text-xs text-[var(--color-text)] placeholder:text-[var(--color-text-faint)] focus:border-[var(--color-accent)] focus:outline-none';

export const TemplateVariableDialog: React.FC<
  TemplateVariableDialogProps
> = ({ template, onCancel, onConfirm }) => {
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      template.variables.map((variable) => [
        variable.name,
        variable.default ?? '',
      ]),
    ),
  );

  useEffect(() => {
    setValues(
      Object.fromEntries(
        template.variables.map((variable) => [
          variable.name,
          variable.default ?? '',
        ]),
      ),
    );
  }, [template]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onCancel]);

  return (
    <div
      className="fixed inset-0 z-[130] flex items-center justify-center bg-[var(--color-overlay)] p-4 backdrop-blur-[2px]"
      onClick={onCancel}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="template-variable-title"
        className="w-full max-w-sm rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
        onSubmit={(event) => {
          event.preventDefault();
          onConfirm(values);
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--color-accent-soft)] text-[var(--color-accent-strong)]">
              <LayoutTemplate className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h3
                id="template-variable-title"
                className="text-sm font-semibold text-[var(--color-text)]"
              >
                插入「{template.name}」
              </h3>
              {template.description ? (
                <p className="mt-1 text-2xs leading-relaxed text-[var(--color-text-muted)]">
                  {template.description}
                </p>
              ) : null}
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="关闭模板变量"
            className="rounded-md p-1 text-[var(--color-text-faint)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-3">
          {template.variables.map((variable, index) => (
            <label key={variable.name} className="block">
              <span className="mb-1 block text-2xs font-medium text-[var(--color-text-muted)]">
                {variable.label || variable.name}
              </span>
              <input
                autoFocus={index === 0}
                value={values[variable.name] ?? ''}
                onChange={(event) =>
                  setValues((previous) => ({
                    ...previous,
                    [variable.name]: event.target.value,
                  }))
                }
                placeholder={variable.description ?? variable.default ?? ''}
                className={inputClass}
              />
            </label>
          ))}
        </div>

        <p className="mt-3 text-2xs leading-relaxed text-[var(--color-text-faint)]">
          模板只生成普通 Markdown，不会写入其它笔记；插入后可以继续编辑。
        </p>

        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg px-3 py-1.5 text-xs text-[var(--color-text-muted)] hover:bg-[var(--color-surface-subtle)]"
          >
            取消
          </button>
          <button
            type="submit"
            className="rounded-lg bg-[var(--color-accent)] px-3.5 py-1.5 text-xs font-medium text-[var(--color-on-accent)] hover:bg-[var(--color-accent-strong)]"
          >
            插入模板
          </button>
        </div>
      </form>
    </div>
  );
};
