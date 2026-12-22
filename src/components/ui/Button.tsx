import React from 'react';
import { cn } from '../../lib/utils';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'ghost'
  | 'danger'
  | 'danger-subtle';

export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: React.ReactNode;
  type?: 'button' | 'submit' | 'reset';
}

/**
 * Shared token-driven action button.
 *
 * - Visual state comes from `data-variant` / `data-size` in
 *   `src/styles/primitives.css`, never from page-level color overrides.
 * - Icon-only buttons must pass `aria-label`; the element switches to a
 *   square hit target automatically when there is no text child.
 */
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'secondary',
      size = 'md',
      icon,
      children,
      className,
      type = 'button',
      ...rest
    },
    ref,
  ) => (
    <button
      {...rest}
      ref={ref}
      type={type}
      data-variant={variant}
      data-size={size}
      className={cn('ui-button', !children && 'ui-button-icon', className)}
    >
      {icon}
      {children}
    </button>
  ),
);

Button.displayName = 'Button';
