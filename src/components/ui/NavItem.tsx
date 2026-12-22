import React from 'react';
import { cn } from '../../lib/utils';

export interface NavItemProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  variant?: 'filled' | 'rail';
  icon?: React.ReactNode;
}

export const NavItem: React.FC<NavItemProps> = ({
  variant = 'filled',
  icon,
  children,
  className,
  ...rest
}) => (
  <button
    {...rest}
    type="button"
    data-variant={variant}
    className={cn('ui-nav-item', className)}
  >
    {icon}
    <span>{children}</span>
  </button>
);
