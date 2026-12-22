import { registerMdTheme } from './mdThemeCore/mdThemeRegistry';
import { GITHUB_THEME_CSS } from './mdThemeData/github';
import { LAPIS_THEME_CSS } from './mdThemeData/lapis';
import { NEWSPRINT_THEME_CSS } from './mdThemeData/newsprint';
import { PAPER_THEME_CSS } from './mdThemeData/paper';
import { TYPORA_VUE_THEME_CSS } from './mdThemeData/typoraVue';

export type { MdThemeDefinition } from './mdThemeCore/mdThemeTypes';
export { registerMdTheme, listMdThemes, normalizeMdThemeId, mdThemeOf } from './mdThemeCore/mdThemeRegistry';
export { scopeCustomCss, resolveMdThemeCss, getThemeCssSource } from './mdThemeCore/mdThemeCss';

registerMdTheme({
  id: 'paper',
  name: '温润纸感',
  englishName: 'Paper Editorial',
  hint: '长文精读 · 默认',
  official: true,
  className: 'md-theme-paper',
  cssText: PAPER_THEME_CSS,
  swatch: {
    bg: '#FAF8F5',
    surface: '#F3EFE8',
    accent: '#047857',
    text: '#1F1D1A',
    border: '#D6CFC3',
  },
});

registerMdTheme({
  id: 'github',
  name: 'GitHub 规范',
  englishName: 'GitHub Docs',
  hint: '工程文档 · 表格',
  official: true,
  className: 'md-theme-github',
  cssText: GITHUB_THEME_CSS,
  swatch: {
    bg: '#FFFFFF',
    surface: '#F6F8FA',
    accent: '#0969DA',
    text: '#1F2328',
    border: '#D0D7DE',
  },
});

registerMdTheme({
  id: 'typora-vue',
  name: 'Vue 清爽绿',
  englishName: 'Typora Vue',
  hint: '翠绿线条 · 清爽',
  official: true,
  className: 'md-theme-typora-vue',
  cssText: TYPORA_VUE_THEME_CSS,
  swatch: {
    bg: '#FFFFFF',
    surface: '#F3FAF6',
    accent: '#42B983',
    text: '#34495E',
    border: '#BFE8D4',
  },
});

registerMdTheme({
  id: 'newsprint',
  name: '报刊衬线',
  englishName: 'Typora Newsprint',
  hint: '暖纸衬线 · 双线',
  official: true,
  className: 'md-theme-newsprint',
  cssText: NEWSPRINT_THEME_CSS,
  swatch: {
    bg: '#F7F2E8',
    surface: '#EFE7D8',
    accent: '#8C3B1A',
    text: '#2C2620',
    border: '#D8C9AE',
  },
});

registerMdTheme({
  id: 'lapis',
  name: '靛蓝技术刊',
  englishName: 'Typora Lapis',
  hint: '靛蓝胶囊 · 专栏',
  official: true,
  className: 'md-theme-lapis',
  cssText: LAPIS_THEME_CSS,
  swatch: {
    bg: '#FFFFFF',
    surface: '#EDF2FA',
    accent: '#4870AC',
    text: '#2B3340',
    border: '#C9D8EE',
  },
});

registerMdTheme({
  id: 'custom',
  name: '自定义 CSS',
  englishName: 'Custom Stylesheet',
  hint: '编写或导入样式',
  official: true,
  className: 'md-theme-custom',
  cssText: '',
  swatch: {
    bg: '#F8F6F1',
    surface: '#E6EFE9',
    accent: '#059669',
    text: '#1F1D1A',
    border: '#A7D7C0',
  },
});
