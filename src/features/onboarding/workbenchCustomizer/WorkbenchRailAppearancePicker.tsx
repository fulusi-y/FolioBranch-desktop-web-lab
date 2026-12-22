import React from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import type { ThemeMode } from '../../../hooks/usePrefs';
import { cn } from '../../../lib/utils';
import { AppIcon } from '../../../registries/iconPacks';
import { WORKBENCH_RAIL_DEMO_ITEMS } from './workbenchCustomizerModel';
import type { WorkbenchCustomizerState } from './useWorkbenchCustomizer';

interface WorkbenchRailAppearancePickerProps {
  customizer: Pick<
    WorkbenchCustomizerState,
    'iconPack' | 'showRailLabels' | 'setShowRailLabels' | 'mode' | 'setMode'
  >;
}

export const WorkbenchRailAppearancePicker: React.FC<WorkbenchRailAppearancePickerProps> = ({
  customizer,
}) => {
  const {
    iconPack,
    showRailLabels,
    setShowRailLabels,
    mode,
    setMode,
  } = customizer;
  return (
    <div className="grid grid-cols-1 gap-4 border-t border-[var(--color-border-subtle)] pt-4 sm:grid-cols-12">
      <div className="sm:col-span-7 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-[var(--color-text)]">左侧菜单文字</span>
          <div className="flex items-center gap-1 rounded-lg bg-[var(--color-accent-faint)] p-0.5 text-2xs shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-accent)_18%,var(--color-border-subtle))]">
            <button
              type="button"
              onClick={() => setShowRailLabels(false)}
              className={cn(
                'rounded-md px-2 py-1 font-medium transition-colors whitespace-nowrap',
                !showRailLabels
                  ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent-strong)]'
                  : 'text-[var(--color-text-muted)]'
              )}
            >
              仅图标
            </button>
            <button
              type="button"
              onClick={() => setShowRailLabels(true)}
              className={cn(
                'rounded-md px-2 py-1 font-medium transition-colors whitespace-nowrap',
                showRailLabels
                  ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent-strong)]'
                  : 'text-[var(--color-text-muted)]'
              )}
            >
              显示文字
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] px-3 py-2">
          <div className="flex items-center gap-1.5">
            {WORKBENCH_RAIL_DEMO_ITEMS.map((item) => (
              <div
                key={item.icon}
                className={cn(
                  'flex flex-col items-center justify-center rounded-lg transition-colors',
                  showRailLabels ? 'w-10 py-1 gap-0.5' : 'h-8 w-8',
                  item.active
                    ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)] ring-1 ring-[color-mix(in_srgb,var(--color-accent)_32%,transparent)]'
                    : 'text-[var(--color-text-muted)]'
                )}
              >
                <AppIcon name={item.icon} packId={iconPack} className="h-3.5 w-3.5" />
                {showRailLabels ? (
                  <span className="text-2xs font-medium leading-none text-[var(--color-text)]">
                    {item.label}
                  </span>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="sm:col-span-5 space-y-2">
        <span className="block text-xs font-medium text-[var(--color-text)]">纸感外观</span>
        <div className="grid grid-cols-3 gap-1.5 pt-0.5">
          {(
            [
              { id: 'light', label: '浅色', icon: Sun },
              { id: 'dark', label: '深炭', icon: Moon },
              { id: 'system', label: '系统', icon: Monitor },
            ] as { id: ThemeMode; label: string; icon: React.ComponentType<{ className?: string }> }[]
          ).map((item) => {
            const Icon = item.icon;
            const active = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setMode(item.id)}
                className={cn(
                  'flex flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2.5 text-2xs transition-colors whitespace-nowrap',
                  active
                    ? 'border-[var(--color-accent)] bg-[color-mix(in_srgb,var(--color-accent)_8%,transparent)] font-medium text-[var(--color-accent-strong)]'
                    : 'border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-border-strong)]'
                )}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
