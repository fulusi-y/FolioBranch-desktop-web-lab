import React from 'react';
import { cn } from '../../lib/utils';

export interface FilterChipItem {
  id: string;
  label: React.ReactNode;
  active: boolean;
  title?: string;
  className?: string;
  activeClassName?: string;
}

export interface FilterChipsProps {
  items: FilterChipItem[];
  onToggle: (id: string) => void;
  variant?: 'segmented' | 'underline' | 'pills';
  className?: string;
  ariaLabel?: string;
}

export const FilterChips: React.FC<FilterChipsProps> = ({
  items,
  onToggle,
  variant = 'segmented',
  className,
  ariaLabel,
}) => {
  if (variant === 'pills') {
    return (
      <div
        className={cn('flex flex-wrap items-center gap-1', className)}
        role="group"
        aria-label={ariaLabel}
      >
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={item.active}
            title={item.title}
            onClick={() => onToggle(item.id)}
            className={cn(
              'inline-flex items-center rounded-[var(--radius-md)] px-2 py-1 text-xs font-medium whitespace-nowrap transition-colors',
              item.active
                ? cn(
                    'bg-[var(--color-surface)] text-[var(--color-text)] shadow-xs ring-1 ring-[color-mix(in_srgb,var(--color-border)_75%,transparent)]',
                    item.activeClassName
                  )
                : 'text-[var(--color-text-muted)] hover:bg-[color-mix(in_srgb,var(--color-text)_4.5%,transparent)] hover:text-[var(--color-text)]',
              item.className
            )}
          >
            {item.label}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div
      className={cn('ui-tabs', className)}
      data-variant={variant}
      data-multiselect="true"
      role="group"
      aria-label={ariaLabel}
    >
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          aria-pressed={item.active}
          title={item.title}
          onClick={() => onToggle(item.id)}
          className={cn(
            'ui-tab',
            item.className,
            item.active && item.activeClassName,
          )}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
};
