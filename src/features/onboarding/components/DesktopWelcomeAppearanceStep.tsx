import React from 'react';
import { Check, Monitor, Moon, Sun } from 'lucide-react';
import { themeAttrs } from '../../../appearance';
import type { ThemeMode } from '../../../hooks/usePrefs';
import { APP_THEMES, type AppThemeId } from '../../../lib/appTheme';
import { cn } from '../../../lib/utils';
import { AppearancePreview } from '../../settings/appearance/AppearancePreview';

interface DesktopWelcomeAppearanceStepProps {
  chrome: string;
  theme: AppThemeId;
  onSelectTheme: (theme: AppThemeId) => void;
  mode: ThemeMode;
  onSelectMode: (mode: ThemeMode) => void;
}

export const DesktopWelcomeAppearanceStep: React.FC<DesktopWelcomeAppearanceStepProps> = ({
  chrome,
  theme,
  onSelectTheme,
  mode,
  onSelectMode,
}) => {
  return (
    <>
      <div className="text-2xs font-medium text-[var(--color-accent-strong)]">
        第 3 步 · 选一套视觉气质
      </div>
      <h2 className="mt-3 font-serif-editorial text-2xl font-semibold tracking-tight">
        选择应用外观
      </h2>
      <p className="mt-2 max-w-2xl text-xs leading-relaxed text-[var(--color-text-muted)]">
        选择适合你长时间写作与阅读的大背景色调与明暗模式，稍后也可随时在设置中微调。
      </p>

      <div
        className="mt-5 space-y-5"
        data-settings-variant={chrome === 'editorial' ? 'editorial' : 'workbench'}
      >
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-medium text-[var(--color-text)]">视觉主题</span>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {APP_THEMES.map((option) => {
              const active = theme === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  {...themeAttrs(option.id)}
                  data-active={active}
                  onClick={() => onSelectTheme(option.id)}
                  className="ui-settings-choice flex h-full flex-col justify-between gap-3"
                >
                  <div className="w-full space-y-2.5">
                    <AppearancePreview artwork={option.artwork} />
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-sm font-semibold text-[var(--color-text)]">
                          {option.label}
                        </span>
                        <p className="mt-1 text-2xs leading-relaxed text-[var(--color-text-muted)]">
                          {option.description}
                        </p>
                      </div>
                      <span
                        className={cn(
                          'mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border',
                          active
                            ? 'border-[var(--color-accent)] bg-[var(--color-accent)]'
                            : 'border-[var(--color-border-strong)]'
                        )}
                      >
                        {active ? <Check className="h-3 w-3 text-[var(--color-on-accent)]" /> : null}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2.5 border-t border-[var(--color-border-subtle)] pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-medium text-[var(--color-text)]">明暗模式</span>
            <span className="text-2xs text-[var(--color-text-faint)]">
              跟随系统会随操作系统自动切换
            </span>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {(
              [
                { id: 'system', label: '跟随系统', icon: Monitor },
                { id: 'light', label: '浅色', icon: Sun },
                { id: 'dark', label: '深色', icon: Moon },
              ] as {
                id: ThemeMode;
                label: string;
                icon: React.ComponentType<{ className?: string }>;
              }[]
            ).map((item) => {
              const Icon = item.icon;
              const active = mode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-active={active}
                  onClick={() => onSelectMode(item.id)}
                  className={cn(
                    'ui-settings-choice flex flex-col items-center justify-center gap-2 text-xs font-medium',
                    active
                      ? 'text-[var(--color-accent-strong)]'
                      : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
                  )}
                >
                  <Icon className="h-5 w-5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
};
