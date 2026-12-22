import React from 'react';
import { Check } from 'lucide-react';
import { cn } from '../../lib/utils';

/** Shared circular selection check used by choice cards. */
export const ChoiceCheck: React.FC<{ active: boolean }> = ({ active }) => (
  <span
    className={cn(
      'flex h-4 w-4 shrink-0 items-center justify-center rounded-full border',
      active
        ? 'border-[var(--color-accent)] bg-[var(--color-accent)]'
        : 'border-[var(--color-border-strong)]',
    )}
  >
    {active ? (
      <Check className="h-2.5 w-2.5 text-[var(--color-on-accent)]" />
    ) : null}
  </span>
);
