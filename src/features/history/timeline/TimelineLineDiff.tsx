import React from 'react';
import type { DiffLine } from '../../../lib/gitkeep';
import { cn } from '../../../lib/utils';

interface TimelineLineDiffProps {
  lines: DiffLine[];
  isEditorial: boolean;
}

export const TimelineLineDiff: React.FC<TimelineLineDiffProps> = ({ lines, isEditorial }) => {
  return (
    <div
      className={cn(
        'max-h-60 overflow-auto border border-[var(--color-border)] bg-[var(--color-surface)] font-mono text-2xs leading-relaxed',
        isEditorial ? 'rounded-none' : 'rounded-lg'
      )}
    >
      {lines.length === 0 ? (
        <p className="p-2.5 font-sans text-xs text-[var(--color-text-faint)]">无文本行变更</p>
      ) : (
        lines.map((line, i) => (
          <div
            key={i}
            className={cn(
              'whitespace-pre-wrap break-all px-2.5 py-0.5',
              line.kind === 'add' &&
                'bg-[color-mix(in_srgb,var(--color-accent)_12%,transparent)] text-[var(--color-accent-strong)] dark:bg-[color-mix(in_srgb,var(--color-accent)_15%,transparent)] text-[var(--color-accent)]',
              line.kind === 'del' &&
                'bg-[color-mix(in_srgb,var(--color-danger)_12%,transparent)] text-[var(--color-danger-strong)] dark:bg-[color-mix(in_srgb,var(--color-danger)_15%,transparent)] text-[var(--color-danger)] line-through decoration-[color-mix(in_srgb,var(--color-danger)_40%,transparent)]',
              line.kind === 'same' && 'text-[var(--color-text-muted)]'
            )}
          >
            <span className="mr-2 inline-block w-3 select-none opacity-60">
              {line.kind === 'add' ? '+' : line.kind === 'del' ? '-' : ' '}
            </span>
            <span>{line.text || ' '}</span>
          </div>
        ))
      )}
    </div>
  );
};
