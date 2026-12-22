import React from 'react';
import type { MdThemeDefinition } from '../../../registries/mdThemes';

interface ThemeMiniSpecimenProps {
  theme: MdThemeDefinition;
}

/**
 * Compact 40×32 typographic badge reflecting each Markdown theme's genuine
 * paper ground, border warmth, accent cue, and serif/sans/mono character.
 */
export const ThemeMiniSpecimen: React.FC<ThemeMiniSpecimenProps> = ({ theme }) => {
  const { id, swatch } = theme;

  const renderGlyph = () => {
    switch (id) {
      case 'paper':
        return (
          <span
            className="font-serif text-[13px] font-semibold leading-none tracking-tight"
            style={{ color: swatch.text, borderBottom: `1.5px solid ${swatch.accent}`, paddingBottom: 1 }}
          >
            Aa
          </span>
        );
      case 'github':
        return (
          <span className="flex flex-col items-center gap-[2px] leading-none">
            <span className="font-sans text-[11px] font-bold tracking-tight" style={{ color: swatch.text }}>
              Aa
            </span>
            <span className="flex gap-[2px]">
              <span className="h-[2px] w-2.5 rounded-full" style={{ backgroundColor: swatch.accent }} />
              <span className="h-[2px] w-2 rounded-full opacity-40" style={{ backgroundColor: swatch.text }} />
            </span>
          </span>
        );
      case 'typora-vue':
        return (
          <span className="flex items-center gap-1 leading-none">
            <span className="h-3.5 w-[2.5px] rounded-full" style={{ backgroundColor: swatch.accent }} />
            <span className="font-sans text-[12px] font-semibold" style={{ color: swatch.text }}>
              Aa
            </span>
          </span>
        );
      case 'newsprint':
        return (
          <span
            className="border-y px-0.5 py-[1px] font-serif text-[11px] font-semibold leading-none"
            style={{ color: swatch.text, borderColor: swatch.accent }}
          >
            Aa
          </span>
        );
      case 'lapis':
        return (
          <span
            className="rounded-[4px] px-1.5 py-[3px] font-sans text-[10px] font-semibold leading-none text-white"
            style={{ backgroundColor: swatch.accent }}
          >
            Aa
          </span>
        );
      case 'custom':
      default:
        return (
          <span className="font-mono text-[11px] font-semibold leading-none" style={{ color: swatch.accent }}>
            {'{ }'}
          </span>
        );
    }
  };

  return (
    <div
      aria-hidden="true"
      className="flex h-8 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border shadow-[inset_0_1px_0_rgb(255_255_255_/_0.5)]"
      style={{
        backgroundColor: swatch.bg,
        borderColor: swatch.border,
      }}
    >
      {renderGlyph()}
    </div>
  );
};
