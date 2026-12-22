import TurndownService from 'turndown';
import { getContentDirective } from '../../extensions/packs/content/store';
import {
  decodeDirectiveAttrs,
  formatDirective,
  formatDirectiveAttributes,
} from '../markdownDirectives';

function createTurndown(): TurndownService {
  const td = new TurndownService({
    headingStyle: 'atx',
    hr: '---',
    bulletListMarker: '-',
    codeBlockStyle: 'fenced',
    fence: '```',
    emDelimiter: '*',
    strongDelimiter: '**',
  });

  // Strikethrough (GFM)
  td.addRule('strikethrough', {
    filter: ['del', 's'],
    replacement: (content) => (content ? `~~${content}~~` : ''),
  });

  // Tiptap TaskList container
  td.addRule('tiptapTaskList', {
    filter: (node) => node.nodeName === 'UL' && node.getAttribute('data-type') === 'taskList',
    replacement: (content, node) => {
      const parent = node.parentNode;
      if (parent && parent.nodeName === 'DIV' && parent.parentNode?.nodeName === 'LI') {
        return `\n${content}`;
      }
      return `\n\n${content.replace(/^\n+|\n+$/g, '')}\n\n`;
    },
  });

  // Tiptap TaskItem -> `- [x] text` / `- [ ] text`
  td.addRule('tiptapTaskItem', {
    filter: (node) => node.nodeName === 'LI' && node.getAttribute('data-type') === 'taskItem',
    replacement: (content, node) => {
      const checked = node.getAttribute('data-checked') === 'true';
      const cleaned = content
        .replace(/^\n+/, '')
        .replace(/\n+$/, '')
        .replace(/\n/gm, '\n  ');
      return `- [${checked ? 'x' : ' '}] ${cleaned}\n`;
    },
  });

  // Fenced code blocks preserving `language-xxx`
  td.addRule('fencedCodeBlockWithLang', {
    filter: (node) => node.nodeName === 'PRE' && Boolean(node.firstChild && node.firstChild.nodeName === 'CODE'),
    replacement: (_content, node) => {
      const codeEl = node.firstChild as HTMLElement;
      const className = codeEl.getAttribute('class') || '';
      const langMatch = /language-([^\s]+)/.exec(className);
      const lang = langMatch ? langMatch[1] : '';
      const codeText = (codeEl.textContent || '').replace(/\n$/, '');
      return `\n\n\`\`\`${lang}\n${codeText}\n\`\`\`\n\n`;
    },
  });

  // Footnote reference
  td.addRule('footnoteRef', {
    filter: (node) => node.nodeName === 'SUP' && Boolean(node.getAttribute('data-md-footnote-ref')),
    replacement: (_content, node) => `[^${node.getAttribute('data-md-footnote-ref') || ''}]`,
  });

  // Footnote definition
  td.addRule('footnoteDef', {
    filter: (node) => node.nodeName === 'DIV' && Boolean(node.getAttribute('data-md-footnote-def')),
    replacement: (content, node) => {
      const id = node.getAttribute('data-md-footnote-def') || '';
      const body = content
        .replace(/^\n+|\n+$/g, '')
        .replace(/\n/g, '\n    ');
      return `\n\n[^${id}]: ${body}\n\n`;
    },
  });

  // Inline math
  td.addRule('inlineMath', {
    filter: (node) => node.nodeName === 'SPAN' && node.getAttribute('data-md-math') === 'inline',
    replacement: (_content, node) => `$${node.getAttribute('data-md-latex') || ''}$`,
  });

  // Block math
  td.addRule('blockMath', {
    filter: (node) => node.nodeName === 'DIV' && node.getAttribute('data-md-math') === 'block',
    replacement: (_content, node) =>
      `\n\n$$\n${node.getAttribute('data-md-latex') || ''}\n$$\n\n`,
  });

  // Resized / aligned images keep standard Markdown until a width, height or
  // alignment is set. Only then do they graduate to the explicit `::image`
  // extension leaf. Images inside GFM table cells stay standard Markdown:
  // a block directive would break the table row.
  td.addRule('folioResizedImage', {
    filter: (node) =>
      node.nodeName === 'IMG' &&
      !node.closest('td,th') &&
      Boolean(
        node.getAttribute('width') ||
          node.getAttribute('height') ||
          node.getAttribute('data-align') ||
          node.getAttribute('align') ||
          node.getAttribute('data-caption') ||
          node.getAttribute('data-credit')
      ),
    replacement: (_content, node) => {
      const element = node as HTMLImageElement;
      const attrs: Record<string, string> = {
        src: element.getAttribute('src') || '',
      };
      for (const key of ['alt', 'title', 'width', 'height']) {
        const value = element.getAttribute(key);
        if (value) attrs[key] = value;
      }
      const align =
        element.getAttribute('data-align') || element.getAttribute('align');
      if (align) attrs.align = align;
      const caption = element.getAttribute('data-caption');
      if (caption) attrs.caption = caption;
      const credit = element.getAttribute('data-credit');
      if (credit) attrs.credit = credit;
      return `\n\n::image${formatDirectiveAttributes(attrs)}\n\n`;
    },
  });

  // FolioBranch directive containers (callout, cards, flow…)
  td.addRule('folioDirectiveContainer', {
    filter: (node) =>
      node.nodeName === 'DIV' && Boolean(node.getAttribute('data-md-directive')),
    replacement: (content, node) => {
      const name = node.getAttribute('data-md-directive') || '';
      if (!name) return content;
      const attrs = decodeDirectiveAttrs(node.getAttribute('data-md-attrs'));
      let inner = content.replace(/^\n+|\n+$/g, '');
      const isMermaid =
        name === 'flow' ||
        getContentDirective(name)?.primitive === 'mermaid';
      if (isMermaid) {
        const fence = inner.match(/^```[^\n]*\n([\s\S]*?)\n```$/);
        if (fence) inner = fence[1];
      }
      return `\n\n${formatDirective({
        kind: 'container',
        name,
        attrs,
        content: inner,
        raw: '',
      })}\n\n`;
    },
  });

  // FolioBranch leaf directives (media, progress…)
  td.addRule('folioDirectiveLeaf', {
    filter: (node) =>
      node.nodeName === 'DIV' && Boolean(node.getAttribute('data-md-leaf')),
    replacement: (_content, node) => {
      const name = node.getAttribute('data-md-leaf') || '';
      if (!name) return '';
      const attrs = decodeDirectiveAttrs(node.getAttribute('data-md-attrs'));
      return `\n\n${formatDirective({ kind: 'leaf', name, attrs, content: '', raw: '' })}\n\n`;
    },
  });

  // GFM Tables
  td.addRule('gfmTable', {
    filter: 'table',
    replacement: (_content, node) => {
      const table = node as HTMLTableElement;
      const rows = Array.from(table.querySelectorAll('tr'));
      if (rows.length === 0) return '';

      const matrix = rows.map((tr) =>
        Array.from(tr.children).map((cell) => {
          const cellMd = td.turndown(cell.innerHTML).replace(/\n+/g, ' ').replace(/\|/g, '\\|').trim();
          return cellMd || ' ';
        })
      );
      const colCount = Math.max(...matrix.map((r) => r.length), 1);
      const normalizeRow = (r: string[]) => {
        const padded = [...r];
        while (padded.length < colCount) padded.push(' ');
        return `| ${padded.join(' | ')} |`;
      };

      const header = normalizeRow(matrix[0]);
      const divider = `| ${Array(colCount).fill('---').join(' | ')} |`;
      const body = matrix.slice(1).map(normalizeRow);
      return `\n\n${[header, divider, ...body].join('\n')}\n\n`;
    },
  });

  return td;
}

const turndownInstance = createTurndown();

export function editorHtmlToMarkdown(html: string): string {
  if (!html || html === '<p></p>' || html === '<p><br></p>') {
    return '';
  }
  const md = turndownInstance.turndown(html);
  return md.replace(/\n{3,}/g, '\n\n').trimEnd();
}
