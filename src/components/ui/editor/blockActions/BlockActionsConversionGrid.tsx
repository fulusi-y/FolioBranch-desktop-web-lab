import React from 'react';
import { cn } from '../../../../lib/utils';
import type { ConversionKind } from './blockActionsModel';
import type { BlockActionsMenuState } from './useBlockActionsMenu';

interface BlockActionsConversionGridProps {
  menu: BlockActionsMenuState;
  onConvert: (kind: ConversionKind) => void;
}

export const BlockActionsConversionGrid: React.FC<BlockActionsConversionGridProps> = ({
  menu,
  onConvert,
}) => {
  if (!menu.canConvert) return null;
  return (
    <div className="p-1.5">
      <div className="px-1.5 pb-1 text-2xs font-medium text-[var(--color-text-faint)]">
        转换为
      </div>
      <div className="grid grid-cols-5 gap-1" role="group" aria-label="转换为">
        {menu.options.map((option) => {
          const Icon = option.icon;
          const active = option.kind === menu.current;
          return (
            <button
              key={option.kind}
              type="button"
              role="menuitem"
              aria-pressed={active}
              disabled={active}
              onClick={() => onConvert(option.kind)}
              className={cn(
                'flex h-11 flex-col items-center justify-center gap-1 rounded-md border text-2xs font-medium transition-colors',
                active
                  ? 'border-[var(--color-accent)]/40 bg-[color-mix(in_srgb,var(--color-accent)_10%,transparent)] text-[var(--color-text)]'
                  : 'border-transparent text-[var(--color-text-muted)] hover:border-[var(--color-border)] hover:bg-[color-mix(in_srgb,var(--color-text)_4%,transparent)] hover:text-[var(--color-text)]',
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};
