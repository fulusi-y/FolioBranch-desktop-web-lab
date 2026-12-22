import React from 'react';
import { themeAttrs, type PresetId } from '../../../appearance';
import { ChoiceCheck } from '../../../components/ui/ChoiceCheck';
import { useThemeArtworkPref } from '../../../hooks/usePrefs';
import { APP_THEMES } from '../../../lib/appTheme';
import { AppearancePreview } from './AppearancePreview';

interface AppearancePresetPickerProps {
  preset: PresetId;
  onSelectPreset: (preset: PresetId) => void;
}

export const AppearancePresetPicker: React.FC<AppearancePresetPickerProps> = ({
  preset,
  onSelectPreset,
}) => {
  const [showArtwork] = useThemeArtworkPref();
  const activeOption = APP_THEMES.find((item) => item.id === preset) ?? APP_THEMES[0];

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-medium text-[var(--color-text)]">视觉主题</h3>
        <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
          每套外观包含专属背景画布、插画纹理与纸墨色调；下方版式微调独立生效。
        </p>
      </div>

      {/* Live Hero Showcase Stage */}
      <div
        {...themeAttrs(activeOption.id)}
        className="overflow-hidden rounded-[var(--radius-xl)] border border-[color-mix(in_srgb,var(--color-border)_78%,transparent)] bg-[var(--color-surface)] p-3.5 shadow-[var(--elevation-card)]"
      >
        <AppearancePreview
          variant="hero"
          artwork={activeOption.artwork}
          showArtwork={showArtwork}
        />
        <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2 px-1">
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-semibold text-[var(--color-text)]">
              {activeOption.label}
            </span>
            <span className="text-xs text-[var(--color-text-faint)]">当前预览</span>
          </div>
          <p className="text-xs text-[var(--color-text-muted)]">
            {activeOption.persona}
          </p>
        </div>
      </div>

      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3" role="radiogroup" aria-label="视觉主题">
        {APP_THEMES.map((option) => {
          const active = option.id === preset;
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={active}
              {...themeAttrs(option.id)}
              data-active={active}
              onClick={() => {
                if (!active) onSelectPreset(option.id);
              }}
              className="ui-choice-card group flex h-full w-full flex-col"
            >
              <AppearancePreview artwork={option.artwork} showArtwork={showArtwork} />
              <div className="mt-3 flex w-full items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 text-sm font-semibold text-[var(--color-text)]">
                    {option.label}
                    {option.featured ? (
                      <span className="rounded-[var(--radius-sm)] border border-[color-mix(in_srgb,var(--color-border)_80%,transparent)] bg-[var(--color-surface-subtle)] px-1.5 py-0.5 text-2xs font-medium leading-none text-[var(--color-text-secondary)]">
                        默认
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--color-text-muted)]">
                    {option.description}
                  </p>
                </div>
                <ChoiceCheck active={active} />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
