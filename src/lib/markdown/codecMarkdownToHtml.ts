import { marked } from 'marked';
import { getContentDirective } from '../../extensions/packs/content/store';
import {
  encodeDirectiveAttrs,
  normalizeGalleryMarkdown,
  parseDirectiveMarkdown,
} from '../markdownDirectives';
import {
  escapeHtml,
  escapeHtmlAttribute,
  normalizeTaskListsForTiptap,
} from './codecMarked';

function extractFootnoteDefinitions(markdown: string): string {
  const lines = markdown.split(/(?<=\n)/);
  const out: string[] = [];
  let inFence = false;
  let fenceMarker = '';

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const trimmed = line.trimEnd();
    const fence = /^(\s{0,3})(`{3,}|~{3,})(.*)$/.exec(trimmed);
    if (fence) {
      const marker = fence[2];
      if (!inFence) {
        inFence = true;
        fenceMarker = marker[0];
      } else if (marker[0] === fenceMarker) {
        inFence = false;
        fenceMarker = '';
      }
      out.push(line);
      continue;
    }
    if (inFence) {
      out.push(line);
      continue;
    }

    const match = /^\[\^([^\]\s]+)\]:\s*(.*)$/.exec(trimmed);
    if (!match) {
      out.push(line);
      continue;
    }

    const id = match[1];
    let content = match[2] || '';
    let cursor = index + 1;
    while (cursor < lines.length) {
      const next = lines[cursor];
      if (/^( {4}|\t)/.test(next)) {
        content += `\n${next.replace(/^( {4}|\t)/, '')}`;
        cursor += 1;
        continue;
      }
      if (next.trim() === '' && /^( {4}|\t)/.test(lines[cursor + 1] || '')) {
        content += '\n\n';
        cursor += 1;
        continue;
      }
      break;
    }

    out.push(
      `<div data-md-footnote-def="${escapeHtmlAttribute(id)}">${renderMarkdownWithExtensions(
        content
      )}</div>\n`
    );
    index = cursor - 1;
  }

  return out.join('');
}

function renderMarkdownWithDirectives(markdown: string): string {
  const segments = parseDirectiveMarkdown(markdown);
  return segments
    .map((segment) => {
      if (segment.type === 'markdown') {
        return marked.parse(segment.value, { async: false }) as string;
      }
      const directive = segment.directive;
      if (directive.kind === 'leaf' && directive.name === 'image') {
        const src = directive.attrs.src || '';
        if (!src) return '';
        const imageAttrs = [
          `src="${escapeHtmlAttribute(src)}"`,
          directive.attrs.alt
            ? `alt="${escapeHtmlAttribute(directive.attrs.alt)}"`
            : '',
          directive.attrs.title
            ? `title="${escapeHtmlAttribute(directive.attrs.title)}"`
            : '',
          directive.attrs.width ? `width="${directive.attrs.width}"` : '',
          directive.attrs.height ? `height="${directive.attrs.height}"` : '',
          directive.attrs.align ? `data-align="${escapeHtmlAttribute(directive.attrs.align)}"` : '',
          directive.attrs.caption
            ? `data-caption="${escapeHtmlAttribute(directive.attrs.caption)}"`
            : '',
          directive.attrs.credit
            ? `data-credit="${escapeHtmlAttribute(directive.attrs.credit)}"`
            : '',
        ]
          .filter(Boolean)
          .join(' ');
        // A directive image is a block figure. Wrapping it in its own
        // paragraph keeps consecutive `::image` directives from collapsing
        // into one inline paragraph when ProseMirror parses the HTML.
        return `<p><img ${imageAttrs}></p>\n`;
      }
      const attrs = encodeDirectiveAttrs(directive.attrs);
      if (directive.kind === 'container') {
        const isMermaid =
          directive.name === 'flow' ||
          getContentDirective(directive.name)?.primitive === 'mermaid';
        const inner = isMermaid
          ? `<pre><code class="language-mermaid">${escapeHtml(directive.content.trim())}</code></pre>`
          : renderMarkdownWithExtensions(
              directive.name === 'gallery'
                ? normalizeGalleryMarkdown(directive.content)
                : directive.content,
            );
        return `<div data-md-directive="${directive.name}" data-md-attrs="${attrs}">${inner}</div>\n`;
      }
      return `<div data-md-leaf="${directive.name}" data-md-attrs="${attrs}"><span data-md-leaf-anchor>${directive.name}</span></div>\n`;
    })
    .join('');
}

function renderMarkdownWithExtensions(markdown: string): string {
  return renderMarkdownWithDirectives(extractFootnoteDefinitions(markdown));
}

export function markdownToEditorHtml(markdown: string): string {
  if (!markdown || !markdown.trim()) {
    return '<p></p>';
  }
  const rawHtml = renderMarkdownWithExtensions(markdown);
  return normalizeTaskListsForTiptap(rawHtml);
}
