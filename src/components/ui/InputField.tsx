import React from 'react';
import { cn } from '../../lib/utils';

export interface InputFieldProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  variant?: 'boxed' | 'minimal';
  invalid?: boolean;
}

/**
 * Token-driven text input. Accepts all native input attributes so forms keep
 * their keyboard handlers (`Enter` submit, `Escape` cancel) and ARIA wiring.
 */
export const InputField = React.forwardRef<HTMLInputElement, InputFieldProps>(
  ({ variant = 'boxed', invalid = false, className, ...rest }, ref) => (
    <input
      {...rest}
      ref={ref}
      data-variant={variant}
      data-invalid={invalid ? 'true' : undefined}
      aria-invalid={invalid || rest['aria-invalid'] ? true : undefined}
      className={cn('ui-input', className)}
    />
  ),
);

InputField.displayName = 'InputField';
