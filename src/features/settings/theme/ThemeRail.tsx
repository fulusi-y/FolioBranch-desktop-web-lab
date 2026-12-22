import React, { useRef } from 'react';
import { Check } from 'lucide-react';
import { cn } from '../../../lib/utils';
import type { MdThemeDefinition } from '../../../registries/mdThemes';
import { ThemeMiniSpecimen } from './ThemeMiniSpecimen';

interface ThemeRailProps {
  themes: MdThemeDefinition[];
  activeThemeId: string;
  previewThemeId: string | null;
  onSelect: (themeId: string) => void;
  onPreviewChange: (themeId: string | null) => void;
}

/**
 * Sticky vertical theme rail on desktop (horizontal chip strip on narrow screens).
 * Hovering temporarily previews a theme on the adjacent live document stage without
 * persisting until click or keyboard arrow selection.
 */
export const ThemeRail: React.FC<ThemeRailProps> = ({
  themes,
  activeThemeId,
  previewThemeId,
  onSelect,
  onPreviewChange,
}) => {
  const buttonRefs = useRef(new Map<string, HTMLButtonElement | null>());
  const builtInThemes = themes.filter((t) => t.id !== 'custom');
  const customTheme = themes.find((t) => t.id === 'custom');

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    const isNext = e.key === 'ArrowDown' || e.key === 'ArrowRight';
    const isPrev = e.key === 'ArrowUp' || e.key === 'ArrowLeft';
    let targetIndex = -1;
    if (isNext) targetIndex = (index + 1) % themes.length;
    else if (isPrev) targetIndex = (index - 1 + themes.length) % themes.length;
    else if (e.key === 'Home') targetIndex = 0;
    else if (e.key === 'End') targetIndex = themes.length - 1;
    if (targetIndex < 0) return;

    e.preventDefault();
    const target = themes[targetIndex];
    onSelect(target.id);
    onPreviewChange(null);
    buttonRefs.current.get(target.id)?.focus();
  };

  const renderItem = (t: MdThemeDefinition, index: number) => {
    const active = activeThemeId === t.id;
    const isHoverTarget = previewThemeId === t.id && !active;

    return (
      <button
        key={t.id}
        ref={(el) => {
          buttonRefs.current.set(t.id, el);
        }}
        type="button"
        role="radio"
        aria-checked={active}
        tabIndex={active ? 0 : -1}
        data-active={active}
        onClick={() => {
          onSelect(t.id);
          onPreviewChange(null);
        }}
        onPointerEnter={(e) => {
          if (e.pointerType === 'mouse') onPreviewChange(t.id);
        }}
        onKeyDown={(e) => handleKeyDown(e, index)}
        className={cn(
          'group flex shrink-0 items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)] active:scale-[0.985] lg:w-full',
          active
            ? 'border-[color-mix(in_srgb,var(--color-accent)_28%,transparent)] bg-[color-mix(in_srgb,var(--color-accent)_9%,var(--color-surface))] shadow-[inset_0_1px_0_rgb(255_255_255_/_0.5),0_1px_3px_rgb(0_0_0_/_0.05)]'
            : isHoverTarget
              ? 'border-[color-mix(in_srgb,var(--color-border-strong)_65%,transparent)] bg-[color-mix(in_srgb,var(--color-surface)_86%,transparent)]'
              : 'border-transparent hover:bg-[color-mix(in_srgb,var(--color-surface)_65%,transparent)]',
        )}
      >
        <ThemeMiniSpecimen theme={t} />
        <span className="min-w-0 flex-1">
          <span className="flex items-center justify-between gap-2">
            <span
              className={cn(
                'truncate text-[13px] leading-snug',
                active
                  ? 'font-semibold text-[var(--color-text)]'
                  : 'font-medium text-[var(--color-text)]',
              )}
            >
              {t.name}
            </span>
            {active ? (
              <Check className="h-3.5 w-3.5 shrink-0 text-[var(--color-accent)]" strokeWidth={2.5} />
            ) : null}
          </span>
          <span className="block truncate text-[11px] leading-tight text-[var(--color-text-muted)]">
            {t.hint}
          </span>
        </span>
      </button>
    );
  };

  return (
    <div
      role="radiogroup"
      aria-label="Markdown 排版主题列表"
      onPointerLeave={() => onPreviewChange(null)}
      className="flex flex-nowrap gap-1.5 overflow-x-auto rounded-2xl border border-[color-mix(in_srgb,var(--color-border)_68%,transparent)] bg-[color-mix(in_srgb,var(--color-surface)_72%,transparent)] p-2 backdrop-blur-md lg:flex-col lg:gap-1 lg:overflow-y-auto"
    >
      <div className="hidden px-2.5 pb-1 pt-0.5 text-[11px] font-medium tracking-wide text-[var(--color-text-faint)] lg:block">
        内置排版 · 悬停预览
      </div>
      {builtInThemes.map((t) => renderItem(t, themes.indexOf(t)))}
      {customTheme ? (
        <>
          <div
            aria-hidden="true"
            className="mx-1 my-1 hidden h-px bg-[color-mix(in_srgb,var(--color-border)_65%,transparent)] lg:block"
          />
          {renderItem(customTheme, themes.indexOf(customTheme))}
        </>
      ) : null}
    </div>
  );
};
