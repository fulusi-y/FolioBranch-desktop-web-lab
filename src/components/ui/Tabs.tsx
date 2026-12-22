import React from 'react';
import { cn } from '../../lib/utils';

export interface TabItem {
  id: string;
  label: React.ReactNode;
  icon?: React.ReactNode;
  title?: string;
  className?: string;
  activeClassName?: string;
}

export interface TabsProps {
  items: TabItem[];
  value: string;
  onChange: (id: string) => void;
  variant?: 'segmented' | 'underline';
  className?: string;
  ariaLabel?: string;
}

export const Tabs: React.FC<TabsProps> = ({
  items,
  value,
  onChange,
  variant = 'segmented',
  className,
  ariaLabel,
}) => (
  <div
    className={cn('ui-tabs', className)}
    data-variant={variant}
    role="tablist"
    aria-label={ariaLabel}
  >
    {items.map((item) => {
      const active = item.id === value;
      return (
        <button
          key={item.id}
          type="button"
          role="tab"
          aria-selected={active}
          title={item.title}
          onClick={() => onChange(item.id)}
          className={cn('ui-tab', item.className, active && item.activeClassName)}
        >
          {item.icon}
          {typeof item.label === 'string' || typeof item.label === 'number' ? (
            <span>{item.label}</span>
          ) : (
            item.label
          )}
        </button>
      );
    })}
  </div>
);
