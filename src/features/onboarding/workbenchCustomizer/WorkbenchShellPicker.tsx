import React from 'react';
import { Check } from 'lucide-react';
import { cn } from '../../../lib/utils';
import type { WorkbenchCustomizerState } from './useWorkbenchCustomizer';

interface WorkbenchShellPickerProps {
  customizer: Pick<WorkbenchCustomizerState, 'shells' | 'shellId' | 'setShellId'>;
}

export const WorkbenchShellPicker: React.FC<WorkbenchShellPickerProps> = ({ customizer }) => {
  const { shells, shellId, setShellId } = customizer;
  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-[var(--color-text)]">
          工作台形态（核心导航架构）
        </span>
        <span className="text-2xs text-[var(--color-text-faint)]">无损切换 · 保留已开标签</span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {shells.map((sh) => {
          const Icon = sh.icon;
          const active = shellId === sh.id;
          return (
            <button
              key={sh.id}
              type="button"
              onClick={() => setShellId(sh.id)}
              className={cn(
                'flex flex-col items-start rounded-xl border p-3.5 text-left transition-colors',
                active
                  ? 'border-[var(--color-accent)] bg-[var(--color-accent)]/[0.04] ring-1 ring-[color-mix(in_srgb,var(--color-accent)_20%,transparent)]'
                  : 'border-[var(--color-border)] bg-[var(--color-bg)]/60 bg-[var(--color-bg)] hover:border-[var(--color-border-strong)]'
              )}
            >
              <div className="mb-3 h-20 w-full overflow-hidden rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)]">
                {sh.id === 'tabs' ? (
                  <div className="flex h-full flex-col">
                    <div className="flex h-5 items-center gap-1 border-b border-[var(--color-border)] bg-[var(--color-accent-faint)] px-2">
                      <span className="h-2 w-2 rounded-full bg-[var(--color-accent)]" />
                      <span className="h-2.5 w-6 rounded bg-[var(--color-surface)]" />
                      <span className="h-2.5 w-7 rounded bg-[color-mix(in_srgb,var(--color-accent)_16%,transparent)]" />
                      <span className="h-2.5 w-7 rounded bg-[color-mix(in_srgb,var(--color-accent)_16%,transparent)]" />
                      <span className="h-2.5 w-2.5 rounded border border-dashed border-[var(--color-text-faint)]" />
                    </div>
                    <div className="flex flex-1 flex-col items-center justify-center gap-1.5 px-5">
                      <div className="h-3.5 w-full rounded bg-[var(--color-surface)] border border-[var(--color-border)]" />
                      <div className="grid w-full grid-cols-4 gap-1">
                        <div className="h-3.5 rounded bg-[var(--color-surface)] border border-[var(--color-border)]" />
                        <div className="h-3.5 rounded bg-[var(--color-surface)] border border-[var(--color-border)]" />
                        <div className="h-3.5 rounded bg-[var(--color-surface)] border border-[var(--color-border)]" />
                        <div className="h-3.5 rounded bg-[var(--color-surface)] border border-[var(--color-border)]" />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex h-full">
                    <div className="flex w-4 flex-col items-center gap-1 border-r border-[var(--color-border)] bg-[var(--color-accent-faint)] py-1.5">
                      <span className="h-1.5 w-2 rounded-xs bg-[color-mix(in_srgb,var(--color-highlight)_70%,transparent)]" />
                      <span className="mt-0.5 h-2 w-2 rounded-xs bg-[var(--color-accent)]" />
                      <span className="h-1.5 w-2 rounded-xs bg-[color-mix(in_srgb,var(--color-text)_28%,transparent)]" />
                      <span className="mt-auto h-1.5 w-2 rounded-xs bg-[color-mix(in_srgb,var(--color-text)_28%,transparent)]" />
                    </div>
                    <div className="flex w-11 flex-col gap-1 border-r border-[var(--color-border)] bg-[var(--color-surface-muted)] p-1.5">
                      <div className="h-1.5 w-7 rounded bg-[color-mix(in_srgb,var(--color-accent)_70%,transparent)]" />
                      <div className="mt-0.5 h-1.5 w-full rounded bg-[var(--color-surface)]" />
                      <div className="h-1.5 w-7 rounded bg-[color-mix(in_srgb,var(--color-accent)_18%,transparent)]" />
                      <div className="h-1.5 w-8 rounded bg-[color-mix(in_srgb,var(--color-accent)_18%,transparent)]" />
                    </div>
                    <div className="flex flex-1 flex-col">
                      <div className="flex h-4 items-center gap-1 border-b border-[var(--color-border)] px-2">
                        <span className="h-1.5 w-10 rounded bg-[var(--color-surface)]" />
                        <span className="h-1.5 w-8 rounded bg-[color-mix(in_srgb,var(--color-accent)_16%,transparent)]" />
                      </div>
                      <div className="flex flex-1 flex-col gap-1.5 p-2">
                        <div className="h-2 w-2/3 rounded bg-[color-mix(in_srgb,var(--color-accent)_36%,transparent)]" />
                        <div className="h-1.5 w-full rounded bg-[color-mix(in_srgb,var(--color-accent)_18%,transparent)]" />
                        <div className="h-1.5 w-4/5 rounded bg-[color-mix(in_srgb,var(--color-accent)_18%,transparent)]" />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex w-full items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <Icon className="h-3.5 w-3.5 shrink-0 text-[var(--color-accent)]" />
                  <span className="text-xs font-semibold text-[var(--color-text)] truncate">
                    {sh.label}
                  </span>
                  <span className="text-2xs text-[var(--color-text-faint)] truncate">· {sh.shortTag}</span>
                </div>
                {active ? <Check className="h-3.5 w-3.5 shrink-0 text-[var(--color-accent)]" /> : null}
              </div>

              <p className="mt-1.5 text-2xs leading-relaxed text-[var(--color-text-muted)]">
                {sh.hint}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
};
