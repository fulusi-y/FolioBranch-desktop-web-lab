import React from 'react';
import { cn } from '../../lib/utils';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectFieldProps
  extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'children'> {
  options: SelectOption[];
  variant?: 'boxed' | 'minimal';
}

export const SelectField: React.FC<SelectFieldProps> = ({
  options,
  variant = 'boxed',
  className,
  ...rest
}) => (
  <select
    {...rest}
    data-variant={variant}
    className={cn('ui-select', className)}
  >
    {options.map((option) => (
      <option key={option.value} value={option.value}>
        {option.label}
      </option>
    ))}
  </select>
);
