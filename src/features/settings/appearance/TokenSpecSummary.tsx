import React from 'react';
import { useAppearance, type PreferenceAxis } from '../../../appearance';
import { useThemeMode } from '../../../hooks/usePrefs';
import { APP_THEMES } from '../../../lib/appTheme';
import { APPEARANCE_PREFERENCE_AXES } from './appearancePreferenceOptions';

interface SpecCell {
  key: string;
  label: string;
  value: string;
  custom?: boolean;
  swatches?: boolean;
}

const AXIS_BY_KEY = new Map<string, (typeof APPEARANCE_PREFERENCE_AXES)[number]>(
  APPEARANCE_PREFERENCE_AXES.map((axis) => [axis.key, axis]),
);

function labelOf(key: PreferenceAxis, value: string): string {
  const axis = AXIS_BY_KEY.get(key);
  return axis?.options.find((option) => option.id === value)?.label ?? value;
}

/**
 * Compact resolved-token summary shown inside the Token Studio.
 * Values are the live combination of theme palette + site defaults +
 * sparse preference overrides; nothing here writes state.
 */
export const TokenSpecSummary: React.FC = () => {
  const { preset, preferences, type, density, chrome, layout, elevation, shape } = useAppearance();
  const { isDark } = useThemeMode();
  const theme = APP_THEMES.find((option) => option.id === preset);

  const cells: SpecCell[] = [
    {
      key: 'theme',
      label: '主题色调',
      value: `${theme?.label ?? preset} · ${isDark ? '深色' : '浅色'}`,
      swatches: true,
    },
    {
      key: 'type',
      label: '字体气质',
      value: labelOf('type', type),
      custom: preferences.type !== undefined,
    },
    {
      key: 'density',
      label: '信息密度',
      value: labelOf('density', density),
      custom: preferences.density !== undefined,
    },
    {
      key: 'chrome',
      label: '控件形态',
      value: labelOf('chrome', chrome),
      custom: preferences.chrome !== undefined,
    },
    {
      key: 'layout',
      label: '页面布局',
      value: labelOf('layout', layout),
      custom: preferences.layout !== undefined,
    },
    {
      key: 'surface',
      label: '材质与圆角',
      value: `${labelOf('elevation', elevation)} · ${labelOf('shape', shape)}`,
      custom: preferences.elevation !== undefined || preferences.shape !== undefined,
    },
  ];

  return (
    <dl
      data-token-spec-grid
      className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-[var(--color-border-subtle)] pt-3 sm:grid-cols-3"
    >
      {cells.map((cell) => (
        <div key={cell.key} data-token-spec={cell.key} className="min-w-0">
          <dt className="flex flex-wrap items-center gap-x-1.5 text-2xs text-[var(--color-text-faint)]">
            {cell.label}
            {cell.custom ? (
              <span className="inline-flex items-center gap-1 text-[var(--color-accent-strong)]">
                <span
                  className="h-1.5 w-1.5 rounded-full bg-[var(--color-accent)]"
                  aria-hidden="true"
                />
                自定义
              </span>
            ) : null}
          </dt>
          <dd className="mt-0.5 flex items-center gap-2 text-xs font-medium leading-snug text-[var(--color-text)]">
            <span className="min-w-0 break-words">{cell.value}</span>
            {cell.swatches ? (
              <span className="ml-auto flex shrink-0 items-center gap-1" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full border border-[var(--color-border-strong)] bg-[var(--color-bg)]" />
                <span className="h-2.5 w-2.5 rounded-full border border-[var(--color-border-strong)] bg-[var(--color-surface)]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-accent)]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-highlight)]" />
              </span>
            ) : null}
          </dd>
        </div>
      ))}
    </dl>
  );
};
