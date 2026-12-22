import React from 'react';
import { X } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  icon?: React.ReactNode;
  onClear?: () => void;
  variant?: 'boxed' | 'minimal';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  inputClassName?: string;
  ariaLabel?: string;
  autoFocus?: boolean;
}

export const SearchField: React.FC<SearchFieldProps> = ({
  value,
  onChange,
  placeholder,
  icon,
  onClear,
  variant = 'boxed',
  size = 'md',
  className,
  inputClassName,
  ariaLabel,
  autoFocus = false,
}) => (
  <div className={cn('ui-search', className)} data-variant={variant} data-size={size}>
    {icon}
    <input
      type="text"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      aria-label={ariaLabel}
      autoFocus={autoFocus}
      className={cn(
        'min-w-0 flex-1 bg-transparent text-xs text-[var(--color-text)] placeholder:text-[var(--color-text-faint)] focus:outline-none',
        inputClassName,
      )}
    />
    {value && onClear ? (
      <button
        type="button"
        onClick={onClear}
        className="text-[var(--color-text-faint)] hover:text-[var(--color-text)]"
        aria-label="清除搜索"
      >
        <X className="h-3 w-3" />
      </button>
    ) : null}
  </div>
);
