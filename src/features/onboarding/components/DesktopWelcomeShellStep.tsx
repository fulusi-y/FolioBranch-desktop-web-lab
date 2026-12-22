import React from 'react';
import { Check } from 'lucide-react';
import { cn } from '../../../lib/utils';
import { listWorkspaceShells } from '../../../registries/workspaceShells';

interface DesktopWelcomeShellStepProps {
  shells: ReturnType<typeof listWorkspaceShells>;
  shellId: string;
  onSelectShell: (shellId: string) => void;
}

export const DesktopWelcomeShellStep: React.FC<DesktopWelcomeShellStepProps> = ({
  shells,
  shellId,
  onSelectShell,
}) => {
  return (
    <>
      <div className="text-2xs font-medium text-[var(--color-accent-strong)]">
        第 2 步 · 只选一个导航骨架
      </div>
      <h2 className="mt-3 font-serif-editorial text-2xl font-semibold tracking-tight">
        选择工作台形态
      </h2>
      <p className="mt-2 max-w-2xl text-xs leading-relaxed text-[var(--color-text-muted)]">
        先决定日常导航结构；文档、标签与版本历史不会丢，之后可在设置中随时切换。
      </p>
      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {shells.map((shell) => {
          const Icon = shell.icon;
          const active = shellId === shell.id;
          return (
            <button
              key={shell.id}
              type="button"
              onClick={() => onSelectShell(shell.id)}
              className={cn(
                'flex flex-col items-start rounded-2xl border p-4 text-left transition-colors',
                active
                  ? 'border-[var(--color-accent)] bg-[var(--color-accent)]/[0.04] ring-1 ring-[color-mix(in_srgb,var(--color-accent)_20%,transparent)]'
                  : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-border-strong)]'
              )}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Icon className="h-4 w-4 text-[var(--color-accent)]" />
                  <span className="text-sm font-semibold">{shell.label}</span>
                  <span className="text-2xs text-[var(--color-text-faint)]">· {shell.shortTag}</span>
                </div>
                {active ? <Check className="h-4 w-4 shrink-0 text-[var(--color-accent)]" /> : null}
              </div>
              <p className="mt-2 text-2xs leading-relaxed text-[var(--color-text-muted)]">
                {shell.hint}
              </p>
            </button>
          );
        })}
      </div>
    </>
  );
};
