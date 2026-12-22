import { useMemo } from 'react';
import { usePrefs } from '../../../../hooks/usePrefs';
import { isTauriRuntime } from '../../../../lib/runtimeEngine';
import { mdThemeOf, resolveMdThemeCss } from '../../../../registries/mdThemes';

interface UseRichEditorThemeOptions {
  placeholder?: string;
  compact: boolean;
}

export function useRichEditorTheme({ placeholder, compact }: UseRichEditorThemeOptions) {
  const [prefs] = usePrefs();
  const themeDef = mdThemeOf(prefs.mdTheme);
  const scopedCss = useMemo(
    () => resolveMdThemeCss(prefs.mdTheme, prefs.mdCustomCss),
    [prefs.mdTheme, prefs.mdCustomCss],
  );

  const mediaHint = isTauriRuntime() ? '，可直接粘贴截图或拖入媒体' : '';
  const effectivePlaceholder =
    placeholder ??
    (compact
      ? `直接书写，键入 / 插入清单或引用，@ 引用文档或日期${mediaHint}…`
      : `开始书写，键入 / 插入块，@ 引用笔记或日期${mediaHint}…`);

  return { themeDef, scopedCss, effectivePlaceholder };
}
