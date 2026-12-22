import React from 'react';
import { cn } from '../../lib/utils';

export interface IconSwitchOption {
  id: string;
  label: string;
  icon: React.ReactNode;
}

export interface IconSwitchProps {
  options: IconSwitchOption[];
  value: string;
  onChange: (id: string) => void;
  variant?: 'segmented' | 'underline';
  className?: string;
  ariaLabel?: string;
}

export const IconSwitch: React.FC<IconSwitchProps> = ({
  options,
  value,
  onChange,
  variant = 'segmented',
  className,
  ariaLabel,
}) => (
  <div
    className={cn('ui-icon-switch', className)}
    data-variant={variant}
    role="group"
    aria-label={ariaLabel}
  >
    {options.map((option) => (
      <button
        key={option.id}
        type="button"
        aria-pressed={option.id === value}
        title={option.label}
        onClick={() => onChange(option.id)}
      >
        {option.icon}
      </button>
    ))}
  </div>
);
