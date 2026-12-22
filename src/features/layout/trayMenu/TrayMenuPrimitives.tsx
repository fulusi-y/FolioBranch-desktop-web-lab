import React from 'react';
import { Check } from 'lucide-react';
import { cn } from '../../../lib/utils';
import {
  itemBaseClass,
  type MenuIcon,
} from './trayMenuModel';

interface TrayMenuButtonProps {
  icon: MenuIcon;
  label: string;
  onClick: () => void;
  trailing?: React.ReactNode;
  iconClassName?: string;
  danger?: boolean;
  checked?: boolean;
}

export const TrayMenuButton: React.FC<TrayMenuButtonProps> = ({
  icon: Icon,
  label,
  onClick,
  trailing,
  iconClassName,
  danger = false,
  checked,
}) => (
  <button
    type="button"
    role={typeof checked === 'boolean' ? 'menuitemcheckbox' : 'menuitem'}
    aria-checked={typeof checked === 'boolean' ? checked : undefined}
    onClick={onClick}
    className={cn(
      itemBaseClass,
      danger
        ? 'text-[color-mix(in_srgb,var(--color-danger)_86%,transparent)] hover:bg-[color-mix(in_srgb,var(--color-danger)_10%,transparent)] hover:text-[var(--color-danger)] focus-visible:bg-[color-mix(in_srgb,var(--color-danger)_10%,transparent)] focus-visible:text-[var(--color-danger)] active:bg-[color-mix(in_srgb,var(--color-danger)_14%,transparent)]'
        : 'text-[var(--color-text)] hover:bg-[color-mix(in_srgb,var(--color-text)_6%,transparent)] focus-visible:bg-[color-mix(in_srgb,var(--color-text)_7%,transparent)] active:bg-[color-mix(in_srgb,var(--color-text)_10%,transparent)]'
    )}
  >
    <Icon
      strokeWidth={1.75}
      className={cn(
        'h-4 w-4 shrink-0 transition-colors',
        danger
          ? 'text-current'
          : iconClassName ??
              'text-[var(--color-text-muted)] group-hover:text-[var(--color-text)] group-focus-visible:text-[var(--color-text)]'
      )}
    />
    <span className="min-w-0 flex-1 truncate font-medium">{label}</span>
    {trailing}
  </button>
);

export const TrayMenuDivider: React.FC = () => (
  <div role="separator" className="mx-2 my-1 h-px bg-[var(--color-border-subtle)]" />
);

export const TrayMenuCheck: React.FC<{ checked: boolean }> = ({ checked }) => (
  <span
    aria-hidden="true"
    className={cn(
      'ml-auto flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] border transition-colors',
      checked
        ? 'border-[var(--color-accent)] bg-[var(--color-accent)] text-[var(--color-on-accent)]'
        : 'border-[var(--color-border-strong)] bg-transparent text-transparent'
    )}
  >
    <Check className="h-3 w-3" strokeWidth={2.5} />
  </span>
);
