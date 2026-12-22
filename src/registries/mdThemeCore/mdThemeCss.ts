import { PAPER_THEME_CSS } from '../mdThemeData/paper';
import { mdThemeOf } from './mdThemeRegistry';

/**
 * Scope any Typora (`#write`), GitHub (`.markdown-body`), or flat CSS stylesheet
 * cleanly onto a target container selector (e.g., `.gk-markdown.md-theme-custom`).
 *
 * Also respects `.dark` prefixes so dark-mode overrides inside themes work natively.
 */
export function scopeCustomCss(css: string, targetSelector = '.gk-markdown.md-theme-custom'): string {
  if (!css || !css.trim()) return '';
  const sanitized = css
    .replace(/@import[^;]+;?/gi, '')
    .replace(/expression\s*\([^)]*\)/gi, '')
    .replace(/javascript\s*:/gi, '');

  const rewriteSingleSelector = (raw: string): string => {
    const sel = raw.trim();
    if (!sel) return '';

    // Handle `.dark ...` prefix cleanly so dark theme rules stay scoped under `.dark`
    let darkPrefix = '';
    let body = sel;
    if (body === '.dark') {
      return `.dark ${targetSelector}`;
    }
    if (body.startsWith('.dark ')) {
      darkPrefix = '.dark ';
      body = body.slice(6).trim();
    }

    // Already targeting our exact targetSelector
    if (body.startsWith(targetSelector)) {
      return `${darkPrefix}${body}`;
    }

    // Map Typora `#write`, GitHub `.markdown-body`, `.gk-markdown`, `:root`, `body`, `html`
    const rootTokens = /^(#write|\.markdown-body|\.gk-markdown|:root|body|html)(?=[\s>+~:.\[]|$)/i;
    if (rootTokens.test(body)) {
      const replaced = body.replace(rootTokens, targetSelector);
      return `${darkPrefix}${replaced}`;
    }

    return `${darkPrefix}${targetSelector} ${body}`;
  };

  const scopeSelectorList = (selectorText: string): string =>
    selectorText
      .split(',')
      .map(rewriteSingleSelector)
      .filter(Boolean)
      .join(', ');

  const n = sanitized.length;

  const parseBlock = (start: number, end: number): string => {
    let res = '';
    let idx = start;
    while (idx < end) {
      while (idx < end && /\s/.test(sanitized[idx])) {
        res += sanitized[idx++];
      }
      if (idx >= end) break;
      if (sanitized[idx] === '/' && sanitized[idx + 1] === '*') {
        const close = sanitized.indexOf('*/', idx + 2);
        idx = close === -1 ? end : close + 2;
        continue;
      }

      const braceOpen = sanitized.indexOf('{', idx);
      if (braceOpen === -1 || braceOpen >= end) break;

      const header = sanitized.slice(idx, braceOpen).trim();
      let depth = 1;
      let cursor = braceOpen + 1;
      while (cursor < end && depth > 0) {
        if (sanitized[cursor] === '{') depth++;
        else if (sanitized[cursor] === '}') depth--;
        cursor++;
      }
      const innerStart = braceOpen + 1;
      const innerEnd = cursor - 1;

      if (
        header.startsWith('@keyframes') ||
        header.startsWith('@-webkit-keyframes') ||
        header.startsWith('@font-face')
      ) {
        res += `${header} {${sanitized.slice(innerStart, innerEnd)}}\n`;
      } else if (header.startsWith('@')) {
        res += `${header} {\n${parseBlock(innerStart, innerEnd)}\n}\n`;
      } else if (header) {
        res += `${scopeSelectorList(header)} {${sanitized.slice(innerStart, innerEnd)}}\n`;
      }
      idx = cursor;
    }
    return res;
  };

  return parseBlock(0, n);
}

/**
 * Resolve final scoped CSS for a given theme ID and optional user custom CSS.
 */
export function resolveMdThemeCss(themeId: string, customCss: string): string {
  const def = mdThemeOf(themeId);
  if (def.id === 'custom') {
    const base = scopeCustomCss(PAPER_THEME_CSS, '.gk-markdown.md-theme-custom');
    const custom = scopeCustomCss(customCss, '.gk-markdown.md-theme-custom');
    return `${base}\n${custom}`;
  }
  return scopeCustomCss(def.cssText, `.gk-markdown.${def.className}`);
}

/**
 * Return raw Typora-compatible `.css` text for exporting/editing as a starter template.
 */
export function getThemeCssSource(themeId: string, customCss: string): string {
  const def = mdThemeOf(themeId);
  if (def.id === 'custom') {
    return customCss.trim() || PAPER_THEME_CSS;
  }
  return def.cssText.trim();
}
