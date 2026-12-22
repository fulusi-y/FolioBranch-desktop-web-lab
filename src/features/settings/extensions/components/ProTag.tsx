import React from 'react';
import { Check, Lock } from 'lucide-react';
import { cn } from '../../../../lib/utils';

export const ProTag: React.FC<{ unlocked: boolean }> = ({ unlocked }) => (
  <span
    className={cn(
      'inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-2xs font-semibold',
      unlocked
        ? 'border-[color-mix(in_srgb,var(--color-accent)_30%,transparent)] bg-[var(--color-accent-soft)] text-[var(--color-accent-strong)]'
        : 'border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-[var(--color-text-muted)]'
    )}
  >
    {unlocked ? <Check className="h-2.5 w-2.5" /> : <Lock className="h-2.5 w-2.5" />}
    Pro
  </span>
);
