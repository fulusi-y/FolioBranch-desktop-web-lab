import React from 'react';
import { Copy } from 'lucide-react';
import { toast } from 'sonner';

interface ExtensionDevGuideCodeBlockProps {
  code: string;
  label: string;
}

export const ExtensionDevGuideCodeBlock: React.FC<ExtensionDevGuideCodeBlockProps> = ({
  code,
  label,
}) => {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success(`已复制${label}`);
    } catch {
      toast.error('复制失败');
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)]">
      <div className="flex items-center justify-between gap-2 border-b border-[var(--color-border)] px-3 py-1.5">
        <span className="text-2xs font-medium text-[var(--color-text-muted)]">
          {label}
        </span>
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-1 text-2xs text-[var(--color-text-faint)] hover:text-[var(--color-accent-strong)]"
        >
          <Copy className="h-3 w-3" />
          复制
        </button>
      </div>
      <pre className="max-h-72 overflow-auto p-3 font-mono text-2xs leading-relaxed text-[var(--color-text-muted)]">
        {code}
      </pre>
    </div>
  );
};
