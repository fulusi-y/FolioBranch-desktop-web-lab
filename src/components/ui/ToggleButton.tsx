import React from 'react';
import { cn } from '../../lib/utils';

export interface ToggleButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  variant?: 'pill' | 'underline';
  pressed?: boolean;
  icon?: React.ReactNode;
}

export const ToggleButton: React.FC<ToggleButtonProps> = ({
  variant = 'pill',
  pressed = false,
  icon,
  children,
  className,
  ...rest
}) => (
  <button
    {...rest}
    type="button"
    aria-pressed={pressed}
    data-variant={variant}
    className={cn('ui-toggle', className)}
  >
    {icon}
    {children}
  </button>
);
