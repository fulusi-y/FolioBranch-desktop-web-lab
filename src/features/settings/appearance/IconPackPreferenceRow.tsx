import React from 'react';
import { toast } from 'sonner';
import { useIconPackPref } from '../../../hooks/usePrefs';
import { cn } from '../../../lib/utils';
import { AppIcon, listIconPacks, type AppIconName } from '../../../registries/iconPacks';

const PREVIEW_ICONS: AppIconName[] = ['notes', 'search', 'labels'];

const SHORT_PACK_LABELS: Record<string, string> = {
  'duotone-craft': '双色',
  'editorial-line': '细线',
  'swiss-sharp': '极简',
  'soft-solid': '实心',
};

/**
 * Compact global icon-style selector aligned visually with the SegmentedControl
 * track grammar used by all sibling preference rows in Appearance settings.
 */
export const IconPackPreferenceRow: React.FC = () => {
  const [iconPack, setIconPack] = useIconPackPref();
  const packs = listIconPacks();
  const activePack = packs.find((p) => p.id === iconPack) ?? packs[0];

  return (
    <div className="ui-preference-row flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h4 className="text-sm font-medium text-[var(--color-text)]">图标风格</h4>
          <span className="text-2xs text-[var(--color-text-faint)]">
            {activePack.name}
          </span>
        </div>
        <p className="mt-0.5 max-w-[52ch] text-xs leading-relaxed text-[var(--color-text-muted)]">
          作用于顶栏、标签与左侧导航的全局图标风格。
        </p>
      </div>

      <div
        role="radiogroup"
        aria-label="图标风格"
        className="grid shrink-0 grid-cols-4 gap-0.5 rounded-[var(--radius-control,var(--radius-lg))] border border-[color-mix(in_srgb,var(--color-border)_55%,transparent)] bg-[color-mix(in_srgb,var(--color-text)_4.5%,transparent)] p-[3px]"
      >
        {packs.map((pack) => {
          const active = iconPack === pack.id;
          return (
            <button
              key={pack.id}
              type="button"
              role="radio"
              aria-checked={active}
              title={`${pack.name} · ${pack.englishName}`}
              onClick={() => {
                setIconPack(pack.id);
                toast.success(`图标风格已切换为「${pack.name}」`);
              }}
              className={cn(
                'flex flex-col items-center justify-center gap-1 rounded-[calc(var(--radius-control,var(--radius-lg))-3px)] border px-3 py-1.5 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--color-focus)] active:scale-[0.97]',
                active
                  ? 'border-[color-mix(in_srgb,var(--color-border)_55%,transparent)] bg-[var(--color-surface)] text-[var(--color-text)] shadow-[inset_0_1px_0_rgb(255_255_255_/_0.6),0_1px_3px_rgb(0_0_0_/_0.08)]'
                  : 'border-transparent text-[var(--color-text-muted)] hover:bg-[color-mix(in_srgb,var(--color-text)_4%,transparent)] hover:text-[var(--color-text)]',
              )}
            >
              <span className="flex items-center gap-1.5">
                {PREVIEW_ICONS.map((iconName) => (
                  <AppIcon
                    key={iconName}
                    name={iconName}
                    packId={pack.id}
                    className="h-[15px] w-[15px]"
                  />
                ))}
              </span>
              <span
                className={cn(
                  'text-[11px] leading-none',
                  active ? 'font-semibold text-[var(--color-text)]' : 'font-medium',
                )}
              >
                {SHORT_PACK_LABELS[pack.id] ?? pack.name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
