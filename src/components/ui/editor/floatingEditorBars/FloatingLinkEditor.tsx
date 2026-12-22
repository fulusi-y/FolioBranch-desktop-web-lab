import React, { type FormEvent } from 'react';
import { Check, Link2, X } from 'lucide-react';

interface FloatingLinkEditorProps {
  linkUrl: string;
  onLinkUrlChange: (value: string) => void;
  onSubmit: (e: FormEvent) => void;
  onCancel: () => void;
}

export const FloatingLinkEditor: React.FC<FloatingLinkEditorProps> = ({
  linkUrl,
  onLinkUrlChange,
  onSubmit,
  onCancel,
}) => {
  return (
    <form onSubmit={onSubmit} className="flex w-[300px] items-center gap-1.5 px-1">
      <Link2 className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-faint)]" />
      <input
        autoFocus
        type="text"
        value={linkUrl}
        onChange={(e) => onLinkUrlChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            onCancel();
          }
        }}
        placeholder="https://...（留空回车移除）"
        className="min-w-0 flex-1 bg-transparent text-xs text-[var(--color-text)] placeholder:text-[var(--color-text-faint)] focus:outline-none"
      />
      <button
        type="submit"
        title="保存链接"
        aria-label="保存链接"
        className="inline-flex h-6 items-center gap-1 rounded-md bg-[var(--color-accent)] px-2 text-2xs font-medium text-[var(--color-on-accent)] hover:bg-[var(--color-accent-strong)]"
      >
        <Check className="h-3 w-3" />
      </button>
      <button
        type="button"
        title="取消链接编辑"
        aria-label="取消链接编辑"
        onClick={onCancel}
        className="flex h-6 w-6 items-center justify-center rounded-md text-[var(--color-text-faint)] hover:text-[var(--color-text)]"
      >
        <X className="h-3 w-3" />
      </button>
    </form>
  );
};
