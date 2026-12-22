import React from 'react';
import { Check } from 'lucide-react';
import { cn } from '../../../lib/utils';
import { AppIcon } from '../../../registries/iconPacks';
import { WORKBENCH_PREVIEW_ICONS } from './workbenchCustomizerModel';
import type { WorkbenchCustomizerState } from './useWorkbenchCustomizer';

interface WorkbenchIconPackPickerProps {
  customizer: Pick<WorkbenchCustomizerState, 'iconPacks' | 'iconPack' | 'setIconPack'>;
}

export const WorkbenchIconPackPicker: React.FC<WorkbenchIconPackPickerProps> = ({
  customizer,
}) => {
  const { iconPacks, iconPack, setIconPack } = customizer;
  return (
    <div className="space-y-2.5 border-t border-[var(--color-border-subtle)] pt-4">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-[var(--color-text)]">图标体系</span>
        <span className="text-2xs text-[var(--color-text-faint)]">4 套独立开源图标库</span>
      </div>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {iconPacks.map((pack) => {
          const active = iconPack === pack.id;
          return (
            <button
              key={pack.id}
              type="button"
              onClick={() => setIconPack(pack.id)}
              className={cn(
                'flex flex-col items-start rounded-xl border p-3 text-left transition-colors',
                active
                  ? 'border-[var(--color-accent)] bg-[var(--color-accent)]/[0.04] ring-1 ring-[color-mix(in_srgb,var(--color-accent)_20%,transparent)]'
                  : 'border-[var(--color-border)] bg-[var(--color-bg)]/60 bg-[var(--color-bg)] hover:border-[var(--color-border-strong)]'
              )}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-semibold text-[var(--color-text)]">
                    {pack.name}
                  </span>
                  <span className="text-2xs font-mono text-[var(--color-text-faint)]">{pack.englishName}</span>
                </div>
                {active ? <Check className="h-3.5 w-3.5 shrink-0 text-[var(--color-accent)]" /> : null}
              </div>

              <div className="mt-2 flex items-center gap-2.5 rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-surface)] px-2.5 py-1.5 text-[var(--color-text-secondary)]">
                {WORKBENCH_PREVIEW_ICONS.map((iconName) => (
                  <AppIcon key={iconName} name={iconName} packId={pack.id} className="h-4 w-4" />
                ))}
              </div>

              <p className="mt-2 text-2xs leading-relaxed text-[var(--color-text-muted)]">
                {pack.hint}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
};
