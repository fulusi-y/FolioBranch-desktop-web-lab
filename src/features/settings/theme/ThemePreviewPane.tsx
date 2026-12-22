import React from 'react';
import { FileCode2, Upload } from 'lucide-react';
import { MarkdownView } from '../../../components/ui/MarkdownView';
import { RichMarkdownEditor } from '../../../components/ui/RichMarkdownEditor';
import { SegmentedControl } from '../../../components/ui/SegmentedControl';
import { useThemeMode } from '../../../hooks/usePrefs';
import type { MdThemeDefinition } from '../../../registries/mdThemes';

interface ThemePreviewPaneProps {
  sampleMd: string;
  onSampleChange: (value: string) => void;
  previewMode: 'read' | 'edit';
  onPreviewModeChange: (mode: 'read' | 'edit') => void;
  displayedTheme: MdThemeDefinition;
  isHoverPreviewing: boolean;
  isCustomActive: boolean;
  customCss: string;
  canEditCustomCss: boolean;
  onCustomCssChange: (css: string) => void;
  onForkToCustom: () => void;
  onTriggerImportCss: () => void;
}

const PREVIEW_MODE_OPTIONS = [
  { id: 'read', label: '预览' },
  { id: 'edit', label: '试写' },
] as const;

export const ThemePreviewPane: React.FC<ThemePreviewPaneProps> = ({
  sampleMd,
  onSampleChange,
  previewMode,
  onPreviewModeChange,
  displayedTheme,
  isHoverPreviewing,
  isCustomActive,
  customCss,
  canEditCustomCss,
  onCustomCssChange,
  onForkToCustom,
  onTriggerImportCss,
}) => {
  const { isDark } = useThemeMode();
  const showCssDrawer = isCustomActive && !isHoverPreviewing;
  const paperStyle = !isDark
    ? ({ backgroundColor: displayedTheme.swatch.bg } as React.CSSProperties)
    : undefined;

  return (
    <div
      style={paperStyle}
      className="flex min-h-[480px] flex-col overflow-hidden rounded-2xl border border-[color-mix(in_srgb,var(--color-border)_72%,transparent)] bg-[color-mix(in_srgb,var(--color-surface)_96%,transparent)] shadow-[0_10px_34px_-18px_rgb(0_0_0_/_0.16)] transition-colors duration-200 lg:h-full lg:min-h-0"
      data-testid="markdown-theme-preview"
    >
      {/* Slim Live Stage Chrome Bar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2.5 border-b border-[color-mix(in_srgb,var(--color-border)_55%,transparent)] bg-[color-mix(in_srgb,var(--color-text)_2.5%,transparent)] px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-black/10"
            style={{ backgroundColor: displayedTheme.swatch.accent }}
          />
          <span className="truncate text-sm font-medium text-[var(--color-text)]">
            {displayedTheme.name}
          </span>
          <span className="hidden truncate font-mono text-[11px] text-[var(--color-text-faint)] sm:inline">
            {displayedTheme.englishName}
          </span>
          {isHoverPreviewing ? (
            <span className="rounded-md bg-[color-mix(in_srgb,var(--color-text)_7%,transparent)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--color-text-muted)]">
              预览中
            </span>
          ) : null}
        </div>

        <div className="flex items-center gap-2.5">
          {!isCustomActive && !isHoverPreviewing ? (
            <button
              type="button"
              onClick={onForkToCustom}
              className="hidden items-center gap-1 whitespace-nowrap rounded-lg px-2 py-1 text-xs font-medium text-[var(--color-text-muted)] transition-colors hover:bg-[color-mix(in_srgb,var(--color-text)_5%,transparent)] hover:text-[var(--color-text)] sm:inline-flex"
            >
              <FileCode2 className="h-3.5 w-3.5" />
              <span>基于此微调{!canEditCustomCss ? ' · Pro' : ''}</span>
            </button>
          ) : null}
          <SegmentedControl
            options={PREVIEW_MODE_OPTIONS}
            value={previewMode}
            onChange={onPreviewModeChange}
            ariaLabel="主题预览模式"
          />
        </div>
      </div>

      {/* Inline Custom CSS Editor (live updates preview beneath on every keystroke) */}
      {showCssDrawer ? (
        <div className="shrink-0 space-y-2 border-b border-[color-mix(in_srgb,var(--color-border)_55%,transparent)] bg-[color-mix(in_srgb,var(--color-text)_2%,transparent)] px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-medium text-[var(--color-text)]">
              自定义样式表（自动限域，支持 <code className="font-mono">#write</code> / <code className="font-mono">.markdown-body</code>）
            </label>
            <button
              type="button"
              onClick={onTriggerImportCss}
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-accent-strong)] transition-colors hover:underline"
            >
              <Upload className="h-3 w-3" />
              <span>载入 .css</span>
            </button>
          </div>
          <textarea
            rows={5}
            value={customCss}
            onChange={(e) => onCustomCssChange(e.target.value)}
            placeholder={`/* 粘贴 Typora 社区主题或编写规则，下方实时生效 */\n#write h1 { letter-spacing: -0.02em; }\n#write blockquote { border-left: 3px solid currentColor; padding-left: 1rem; }`}
            className="w-full resize-y rounded-lg border border-[color-mix(in_srgb,var(--color-border)_80%,transparent)] bg-[var(--color-bg)] px-3 py-2 font-mono text-xs leading-relaxed text-[var(--color-text)] focus:border-[var(--color-accent)] focus:outline-none"
          />
        </div>
      ) : null}

      {/* Independently Scrollable Seamless Document Surface */}
      <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6 sm:px-10 sm:py-8">
        <div className="mx-auto max-w-[700px]">
          {previewMode === 'read' ? (
            <MarkdownView
              content={sampleMd}
              themeOverride={displayedTheme.id}
              customCssOverride={customCss}
            />
          ) : (
            <RichMarkdownEditor
              value={sampleMd}
              onChange={onSampleChange}
              minHeightClass="min-h-[260px]"
              enableDictation={false}
            />
          )}
        </div>
      </div>
    </div>
  );
};
