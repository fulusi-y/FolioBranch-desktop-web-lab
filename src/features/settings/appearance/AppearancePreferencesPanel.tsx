import React from 'react';
import { EyeOff, Image as ImageIcon } from 'lucide-react';
import { useAppearance } from '../../../appearance';
import { Button } from '../../../components/ui/Button';
import { SegmentedControl } from '../../../components/ui/SegmentedControl';
import { useThemeArtworkPref, useThemeMode } from '../../../hooks/usePrefs';
import { AppearanceOptionGlyph } from './AppearanceOptionGlyph';
import { IconPackPreferenceRow } from './IconPackPreferenceRow';
import {
  APPEARANCE_PREFERENCE_AXES,
  MODE_OPTIONS,
} from './appearancePreferenceOptions';

/**
 * Clean interface-tuning list shown below the visual theme picker.
 * Micro-tuning axes use site defaults; explicit overrides persist in
 * `gitkeep.appearancePrefs` and survive color theme switches.
 */
export const AppearancePreferencesPanel: React.FC = () => {
  const {
    defaults,
    preferences,
    setPreference,
    resetPreferences,
  } = useAppearance();
  const { mode, setMode } = useThemeMode();
  const [showArtwork, setShowArtwork] = useThemeArtworkPref();
  const overrideCount = Object.keys(preferences).length;

  return (
    <section className="space-y-3 border-t border-[color-mix(in_srgb,var(--color-border)_65%,transparent)] pt-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-medium text-[var(--color-text)]">界面微调</h3>
          <p className="mt-0.5 max-w-[60ch] text-xs leading-relaxed text-[var(--color-text-muted)]">
            按习惯微调字体、密度与图标风格，改动实时同步到当前工作台。
          </p>
        </div>
        {overrideCount > 0 ? (
          <div className="flex items-center gap-2">
            <span className="text-2xs text-[var(--color-text-faint)]">
              已自定义 {overrideCount} 项
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={resetPreferences}
            >
              全部恢复默认
            </Button>
          </div>
        ) : null}
      </div>

      <div className="ui-preference-list">
        <div className="ui-preference-row flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h4 className="text-sm font-medium text-[var(--color-text)]">明暗模式</h4>
            <p className="mt-0.5 max-w-[52ch] text-xs leading-relaxed text-[var(--color-text-muted)]">
              同一视觉主题下的明暗变体；跟随系统会随操作系统自动切换。
            </p>
          </div>
          <SegmentedControl
            ariaLabel="明暗模式"
            value={mode}
            onChange={setMode}
            options={MODE_OPTIONS.map((option) => {
              const Icon = option.icon;
              return {
                id: option.id,
                label: option.label,
                icon: <Icon className="h-3.5 w-3.5" />,
              };
            })}
          />
        </div>

        <div className="ui-preference-row flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="text-sm font-medium text-[var(--color-text)]">背景插画</h4>
              {!showArtwork ? (
                <span className="text-2xs font-medium text-[var(--color-accent-text)]">
                  已自定义
                </span>
              ) : (
                <span className="text-2xs text-[var(--color-text-faint)]">默认 · 显示</span>
              )}
            </div>
            <p className="mt-0.5 max-w-[52ch] text-xs leading-relaxed text-[var(--color-text-muted)]">
              开启后在工作台画布边缘衬托主题插画纹理；切换到纯色可获得零干扰空白底纸。
            </p>
          </div>
          <SegmentedControl
            ariaLabel="背景插画"
            value={showArtwork ? 'show' : 'solid'}
            onChange={(next) => setShowArtwork(next === 'show')}
            options={[
              {
                id: 'show',
                label: '显示插画',
                icon: <ImageIcon className="h-3.5 w-3.5" />,
              },
              {
                id: 'solid',
                label: '纯色画布',
                icon: <EyeOff className="h-3.5 w-3.5" />,
              },
            ]}
          />
        </div>

        {APPEARANCE_PREFERENCE_AXES.map((axis) => {
          const override = preferences[axis.key];
          const value = override ?? defaults[axis.key];
          const overridden = override !== undefined;
          const selectedOption =
            axis.options.find((option) => option.id === value) ?? axis.options[0];
          const defaultLabel =
            axis.options.find((option) => option.id === defaults[axis.key])
              ?.label ?? defaults[axis.key];
          return (
            <div
              key={axis.key}
              className="ui-preference-row flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="text-sm font-medium text-[var(--color-text)]">
                    {axis.label}
                  </h4>
                  {overridden ? (
                    <span className="text-2xs font-medium text-[var(--color-accent-text)]">
                      已自定义
                    </span>
                  ) : (
                    <span className="text-2xs text-[var(--color-text-faint)]">
                      默认 · {defaultLabel}
                    </span>
                  )}
                </div>
                <p className="mt-0.5 max-w-[52ch] text-xs leading-relaxed text-[var(--color-text-muted)]">
                  {selectedOption.effect}
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <SegmentedControl
                  ariaLabel={axis.label}
                  value={value}
                  onChange={(next) => setPreference(axis.key, next)}
                  options={axis.options.map((option) => ({
                    id: option.id,
                    label: option.label,
                    title: `${option.label}：${option.effect}`,
                    icon: <AppearanceOptionGlyph axis={axis.key} value={option.id} />,
                  }))}
                />
                {overridden ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setPreference(axis.key, null)}
                  >
                    恢复默认
                  </Button>
                ) : null}
              </div>
            </div>
          );
        })}
        <IconPackPreferenceRow />
      </div>
    </section>
  );
};
