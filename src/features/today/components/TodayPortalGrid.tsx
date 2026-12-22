import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '../../../lib/utils';
import type { TodayPortalAction } from '../todayPortalActions';

interface TodayPortalGridProps {
  actions: TodayPortalAction[];
  isEditorial: boolean;
}

export const TodayPortalGrid: React.FC<TodayPortalGridProps> = ({
  actions,
  isEditorial,
}) => {
  return (
    <section
      className={cn(
        'grid',
        isEditorial
          ? 'gap-x-8 sm:grid-cols-2 lg:grid-cols-4'
          : 'grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4'
      )}
    >
      {actions.map((action, index) => {
        const Icon = action.icon;
        return (
          <button
            key={action.key}
            type="button"
            onClick={action.onClick}
            className={cn(
              'group flex flex-col items-start text-left transition-colors',
              isEditorial
                ? 'border-t border-[var(--color-border)] py-5 pr-4 hover:bg-[var(--color-surface-subtle)]/35'
                : 'rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 hover:shadow-sm',
              !isEditorial && action.hoverBorder
            )}
          >
            {isEditorial ? (
              <div className="flex w-full items-start justify-between">
                <span className="font-mono text-2xs text-[var(--color-text-faint)]">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <Icon className={cn('h-4 w-4', action.tone)} />
              </div>
            ) : (
              <span
                className={cn(
                  'flex h-9 w-9 items-center justify-center rounded-xl transition-transform group-hover:scale-105',
                  action.iconBg,
                  action.tone
                )}
              >
                <Icon className="h-4 w-4" />
              </span>
            )}
            <span
              className={cn(
                isEditorial
                  ? 'font-serif-editorial mt-6 text-xl font-medium text-[var(--color-text)]'
                  : 'mt-3 text-sm font-semibold text-[var(--color-text)]'
              )}
            >
              {action.title}
            </span>
            <span
              className={cn(
                isEditorial
                  ? 'mt-1.5 min-h-[2.6em] text-xs leading-relaxed text-[var(--color-text-muted)]'
                  : 'mt-1 text-xs leading-relaxed text-[var(--color-text-muted)]'
              )}
            >
              {action.desc}
            </span>
            <span
              className={cn(
                isEditorial
                  ? 'mt-4 inline-flex items-center gap-1.5 text-2xs text-[var(--color-text-faint)]'
                  : 'mt-2.5 text-2xs font-medium text-[var(--color-text-faint)] tabular-nums'
              )}
            >
              {action.meta}
              {isEditorial ? (
                <ArrowUpRight className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100" />
              ) : null}
            </span>
          </button>
        );
      })}
    </section>
  );
};
