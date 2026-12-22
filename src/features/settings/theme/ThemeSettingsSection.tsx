import React, { useRef, useState } from 'react';
import { Download, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '../../../components/ui/Button';
import { PageHeader } from '../../../components/ui/PageHeader';
import { useAuthEntitlements } from '../../../hooks/useAuthEntitlements';
import { usePrefs } from '../../../hooks/usePrefs';
import { getThemeCssSource, listMdThemes, mdThemeOf } from '../../../registries/mdThemes';
import { ThemePreviewPane } from './ThemePreviewPane';
import { ThemeRail } from './ThemeRail';
import { INITIAL_THEME_SAMPLE } from './themeSample';

export const ThemeSettingsSection: React.FC = () => {
  const [prefs, updatePrefs] = usePrefs();
  const { entitlements, guardProFeature } = useAuthEntitlements();
  const [previewMode, setPreviewMode] = useState<'read' | 'edit'>('read');
  const [sampleMd, setSampleMd] = useState(INITIAL_THEME_SAMPLE);
  const [hoveredThemeId, setHoveredThemeId] = useState<string | null>(null);
  const cssFileInputRef = useRef<HTMLInputElement | null>(null);

  const mdThemes = listMdThemes();
  const activeTheme = mdThemeOf(prefs.mdTheme);
  // In 'read' mode hovering previews immediately without persisting until click.
  const canHoverPreview = previewMode === 'read';
  const displayedThemeId = canHoverPreview && hoveredThemeId ? hoveredThemeId : activeTheme.id;
  const displayedTheme = mdThemeOf(displayedThemeId);
  const isHoverPreviewing = canHoverPreview && hoveredThemeId !== null && hoveredThemeId !== activeTheme.id;
  const canEditCustomCss = entitlements.features.customThemeCss;

  const handleImportCssFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 256 * 1024) {
      toast.error('CSS 文件超过 256KB 上限，请精简后导入');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      if (!text.trim()) {
        toast.error('所选 CSS 文件为空');
        return;
      }
      updatePrefs({ mdTheme: 'custom', mdCustomCss: text });
      toast.success(`已导入主题样式「${file.name}」并切换为自定义主题`);
    };
    reader.onerror = () => toast.error('读取 CSS 文件失败');
    reader.readAsText(file, 'utf-8');
  };

  const handleTriggerImportCss = () => {
    if (!guardProFeature('customThemeCss')) return;
    cssFileInputRef.current?.click();
  };

  const handleExportCurrentThemeCss = () => {
    const cssText = getThemeCssSource(prefs.mdTheme, prefs.mdCustomCss);
    const blob = new Blob([cssText], { type: 'text/css;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `foliobranch-theme-${activeTheme.id}.css`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`已导出「${activeTheme.name}」主题 CSS 模板`);
  };

  const handleForkToCustom = () => {
    if (!guardProFeature('customThemeCss')) return;
    const cssText = getThemeCssSource(prefs.mdTheme, prefs.mdCustomCss);
    updatePrefs({ mdTheme: 'custom', mdCustomCss: cssText });
    toast.success(`已基于「${activeTheme.name}」创建自定义 CSS 副本`);
  };

  const handleCustomCssChange = (css: string) => {
    if (!guardProFeature('customThemeCss')) return;
    updatePrefs({ mdCustomCss: css });
  };

  return (
    <section className="flex flex-col gap-4 lg:h-full lg:min-h-0">
      <div className="shrink-0">
        <PageHeader
          title="Markdown 排版主题"
          description="仅改变文章正文的阅读与写作排版，不影响软件界面；兼容 Typora 与 GitHub 样式表。"
          actions={
            <>
              <input
                ref={cssFileInputRef}
                type="file"
                accept=".css,text/css"
                onChange={handleImportCssFile}
                className="hidden"
              />
              <Button icon={<Upload className="h-3.5 w-3.5" />} onClick={handleTriggerImportCss}>
                <span>导入 .css</span>
                {!canEditCustomCss ? (
                  <span className="text-2xs font-medium text-[var(--color-text-faint)]">Pro</span>
                ) : null}
              </Button>
              <Button icon={<Download className="h-3.5 w-3.5" />} onClick={handleExportCurrentThemeCss}>
                <span>导出 .css</span>
              </Button>
            </>
          }
        />
      </div>

      {/* Zero-Scroll Split Live Studio: Left Theme Rail + Right Live Document Stage */}
      <div className="grid grid-cols-1 gap-3.5 lg:min-h-0 lg:flex-1 lg:grid-cols-[232px_minmax(0,1fr)] lg:gap-4">
        <div className="lg:min-h-0">
          <ThemeRail
            themes={mdThemes}
            activeThemeId={activeTheme.id}
            previewThemeId={canHoverPreview ? hoveredThemeId : null}
            onSelect={(themeId) => updatePrefs({ mdTheme: themeId })}
            onPreviewChange={setHoveredThemeId}
          />
        </div>
        <ThemePreviewPane
          sampleMd={sampleMd}
          onSampleChange={setSampleMd}
          previewMode={previewMode}
          onPreviewModeChange={setPreviewMode}
          displayedTheme={displayedTheme}
          isHoverPreviewing={isHoverPreviewing}
          isCustomActive={activeTheme.id === 'custom'}
          customCss={prefs.mdCustomCss}
          canEditCustomCss={canEditCustomCss}
          onCustomCssChange={handleCustomCssChange}
          onForkToCustom={handleForkToCustom}
          onTriggerImportCss={handleTriggerImportCss}
        />
      </div>
    </section>
  );
};
