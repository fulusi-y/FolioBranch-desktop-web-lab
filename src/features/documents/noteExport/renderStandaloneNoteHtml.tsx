import { createRoot } from 'react-dom/client';
import { MarkdownView } from '../../../components/ui/MarkdownView';
import { AssetUrlModeProvider } from '../../../components/ui/AssetUrlMode';
import { parseNoteRefHref } from '../../../components/ui/editor/mentionStore';
import {
  hoistInlineStyles,
  preparePrintContent,
  resolvePrintAssetUrls,
  rewriteExportedAssetUrls,
  waitForMermaidReady,
} from '../../../lib/exportAssets';
import { EXPORT_CSS } from './noteExportStyles';
import {
  collectDocumentCss,
  escapeHtml,
  styleNonceAttribute,
} from './noteExportHtmlUtils';

/**
 * Render a note through the exact same MarkdownView used by the app, but with
 * raw workspace asset paths. The result is a portable HTML bundle payload.
 */
export interface NoteExportHeader {
  eyebrow?: string;
  lead?: string;
  meta?: string;
  /** Prefix every workspace asset URL, e.g. `../` for pages in `notes/`. */
  assetPrefix?: string;
  siteNav?: { homeHref: string; workspaceName: string };
  /** Resolve in-app note IDs to relative page URLs in a static site package. */
  resolveNoteHref?: (noteId: string) => string | undefined;
  /** `bundle` keeps raw asset paths; `print` resolves assets and forces light paper. */
  mode?: 'bundle' | 'print';
}

export async function renderStandaloneNoteHtml(
  title: string,
  content: string,
  header: NoteExportHeader = {},
): Promise<string> {
  const host = document.createElement('div');
  host.setAttribute('data-note-export-host', '');
  host.style.cssText =
    'position:fixed;left:-10000px;top:0;width:820px;opacity:0;pointer-events:none;';
  document.body.appendChild(host);
  const root = createRoot(host);

  try {
    root.render(
      <AssetUrlModeProvider mode="raw">
        <MarkdownView
          content={content}
          showDocumentHeader
          documentTitle={title}
          eyebrow={header.eyebrow}
          lead={header.lead}
          meta={header.meta}
        />
      </AssetUrlModeProvider>,
    );
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
    });
    await waitForMermaidReady(host);
    const markdown = host.querySelector('.gk-markdown');
    if (!markdown) throw new Error('无法生成导出预览');
    const exportMarkdown = markdown.cloneNode(true) as HTMLElement;
    if (header.mode === 'print') {
      preparePrintContent(exportMarkdown);
      await resolvePrintAssetUrls(exportMarkdown);
    } else {
      rewriteExportedAssetUrls(exportMarkdown, header.assetPrefix ?? '');
    }
    exportMarkdown.querySelectorAll<HTMLAnchorElement>('a[href]').forEach((anchor) => {
      const noteId = parseNoteRefHref(anchor.getAttribute('href'));
      if (!noteId) return;
      const target = header.resolveNoteHref?.(noteId);
      if (target) {
        anchor.setAttribute('href', target);
        return;
      }
      const fallback = document.createElement('span');
      fallback.className = 'note-link-missing';
      fallback.textContent = anchor.textContent;
      anchor.replaceWith(fallback);
    });
    const hoistedCss = hoistInlineStyles(exportMarkdown);
    const markdownHtml = exportMarkdown.outerHTML;
    const css = `${collectDocumentCss()}\n${EXPORT_CSS}\n${hoistedCss}`;
    const htmlClass = (
      header.mode === 'print'
        ? document.documentElement.className.replace(/\bdark\b/g, '')
        : document.documentElement.className
    ).trim();
    const htmlAttributes = [
      ...Array.from(document.documentElement.attributes)
        .filter((attribute) => attribute.name !== 'class')
        .map((attribute) => `${attribute.name}="${escapeHtml(attribute.value)}"`),
      htmlClass ? `class="${escapeHtml(htmlClass)}"` : '',
    ]
      .filter(Boolean)
      .join(' ');
    const bodyClass = escapeHtml(
      (header.mode === 'print'
        ? document.body.className.replace(/\bdark\b/g, '')
        : document.body.className
      ).trim(),
    );
    const siteNav = header.siteNav
      ? `<nav class="note-site-nav"><a href="${escapeHtml(header.siteNav.homeHref)}">← 返回目录</a><span>${escapeHtml(header.siteNav.workspaceName)} · FolioBranch</span></nav>`
      : '';
    return `<!doctype html>
<html ${htmlAttributes}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="generator" content="FolioBranch">
<title>${escapeHtml(title)}</title>
<style${styleNonceAttribute()}>${css}</style>
</head>
<body class="${bodyClass}">
<main class="note-export-page">${siteNav}${markdownHtml}</main>
</body>
</html>`;
  } finally {
    root.unmount();
    host.remove();
  }
}
