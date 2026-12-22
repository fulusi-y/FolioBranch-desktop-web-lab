import React from 'react';
import { Check } from 'lucide-react';
import type { IconPackId } from '../../../lib/domain/workspaces';
import { cn } from '../../../lib/utils';
import { AppIcon, listIconPacks } from '../../../registries/iconPacks';
import { DESKTOP_PREVIEW_ICONS } from '../desktopWelcomeModel';

interface DesktopWelcomeIconStepProps {
  iconPacks: ReturnType<typeof listIconPacks>;
  iconPack: IconPackId;
  onSelectIconPack: (iconPack: IconPackId) => void;
}

export const DesktopWelcomeIconStep: React.FC<DesktopWelcomeIconStepProps> = ({
  iconPacks,
  iconPack,
  onSelectIconPack,
}) => {
  return (
    <>
      <div className="text-2xs font-medium text-[var(--color-accent-strong)]">
        第 4 步 · 只选一套图标
      </div>
      <h2 className="mt-3 font-serif-editorial text-2xl font-semibold tracking-tight">
        选择图标体系
      </h2>
      <p className="mt-2 max-w-2xl text-xs leading-relaxed text-[var(--color-text-muted)]">
        四套独立开源图标库，切换会立即应用；之后也可以在设置中再改。
      </p>
      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {iconPacks.map((pack) => {
          const active = iconPack === pack.id;
          return (
            <button
              key={pack.id}
              type="button"
              onClick={() => onSelectIconPack(pack.id)}
              className={cn(
                'flex flex-col items-start rounded-2xl border p-4 text-left transition-colors',
                active
                  ? 'border-[var(--color-accent)] bg-[var(--color-accent)]/[0.04] ring-1 ring-[color-mix(in_srgb,var(--color-accent)_20%,transparent)]'
                  : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-border-strong)]'
              )}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-semibold">{pack.name}</span>
                  <span className="text-2xs font-mono text-[var(--color-text-faint)]">
                    {pack.englishName}
                  </span>
                </div>
                {active ? <Check className="h-4 w-4 shrink-0 text-[var(--color-accent)]" /> : null}
              </div>
              <div className="mt-3 flex items-center gap-3 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-bg)] px-3 py-2">
                {DESKTOP_PREVIEW_ICONS.map((iconName) => (
                  <AppIcon
                    key={iconName}
                    name={iconName}
                    packId={pack.id}
                    className="h-4 w-4"
                  />
                ))}
              </div>
              <p className="mt-2 text-2xs leading-relaxed text-[var(--color-text-muted)]">
                {pack.hint}
              </p>
            </button>
          );
        })}
      </div>
    </>
  );
};
