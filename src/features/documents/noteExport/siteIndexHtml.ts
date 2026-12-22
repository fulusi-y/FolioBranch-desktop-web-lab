import { SITE_INDEX_CSS } from './noteExportStyles';
import {
  collectDocumentCss,
  escapeHtml,
  styleNonceAttribute,
} from './noteExportHtmlUtils';

export interface SiteIndexEntry {
  title: string;
  lead?: string;
  meta?: string;
  href: string;
  group: string;
  updatedAt: string;
}

export function renderSiteIndexHtml(
  workspaceName: string,
  entries: SiteIndexEntry[],
): string {
  const sorted = [...entries].sort(
    (a, b) =>
      a.group.localeCompare(b.group, 'zh-Hans') ||
      a.title.localeCompare(b.title, 'zh-Hans'),
  );
  const groups = new Map<string, SiteIndexEntry[]>();
  for (const entry of sorted) {
    const list = groups.get(entry.group) ?? [];
    list.push(entry);
    groups.set(entry.group, list);
  }
  const dateLabel = new Date().toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const sections = Array.from(groups.entries())
    .map(
      ([group, items]) => `<section class="site-index-group">
  <h2>${escapeHtml(group)}</h2>
  <ul class="site-index-list">
    ${items
      .map(
        (item) => `<li class="site-index-item">
      <a href="${escapeHtml(item.href)}">
        <span class="site-index-title">${escapeHtml(item.title)}</span>
        ${
          item.lead
            ? `<span class="site-index-lead">${escapeHtml(item.lead)}</span>`
            : ''
        }
        <span class="site-index-date">${escapeHtml(item.meta || item.updatedAt)}</span>
      </a>
    </li>`,
      )
      .join('\n    ')}
  </ul>
</section>`,
    )
    .join('\n');
  const htmlAttributes = Array.from(document.documentElement.attributes)
    .map((attribute) => `${attribute.name}="${escapeHtml(attribute.value)}"`)
    .join(' ');
  const bodyClass = escapeHtml(document.body.className);

  return `<!doctype html>
<html ${htmlAttributes}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="generator" content="FolioBranch">
<title>${escapeHtml(workspaceName)} · 文档站点</title>
<style${styleNonceAttribute()}>${collectDocumentCss()}\n${SITE_INDEX_CSS}</style>
</head>
<body class="${bodyClass}">
<main class="site-index">
  <header>
    <p class="site-index-kicker">FolioBranch · 文档站点</p>
    <h1>${escapeHtml(workspaceName)}</h1>
    <p class="site-index-summary">${entries.length} 篇文档 · ${escapeHtml(dateLabel)}</p>
  </header>
  ${sections || '<p class="site-index-empty">这个工作区还没有可发布的文档。</p>'}
</main>
</body>
</html>`;
}
