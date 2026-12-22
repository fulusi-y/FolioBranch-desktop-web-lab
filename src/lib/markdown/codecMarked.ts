import { marked } from 'marked';

marked.setOptions({
  gfm: true,
  breaks: false,
});

export function escapeHtmlAttribute(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// Math stays standard Markdown: `$inline$` and `$$block$$`. The renderer
// emits semantic placeholders so the Tiptap schema can round-trip the LaTeX.
marked.use({
  extensions: [
    {
      name: 'blockMath',
      level: 'block',
      start(src: string) {
        const index = src.indexOf('$$');
        return index < 0 ? undefined : index;
      },
      tokenizer(src: string) {
        const match = /^\$\$([\s\S]+?)\$\$(?:\n+|$)/.exec(src);
        if (!match) return undefined;
        return {
          type: 'blockMath',
          raw: match[0],
          text: match[1].trim(),
        };
      },
      renderer(token: any) {
        const latex = String(token?.text || '');
        return `<div data-md-math="block" data-md-latex="${escapeHtmlAttribute(
          latex
        )}">${escapeHtmlAttribute(latex)}</div>\n`;
      },
    },
    {
      name: 'inlineMath',
      level: 'inline',
      start(src: string) {
        const index = src.indexOf('$');
        return index < 0 ? undefined : index;
      },
      tokenizer(src: string) {
        const match = /^\$(?=\S)([^$\n]*?\S)\$/.exec(src);
        if (!match) return undefined;
        return {
          type: 'inlineMath',
          raw: match[0],
          text: match[1],
        };
      },
      renderer(token: any) {
        const latex = String(token?.text || '');
        return `<span data-md-math="inline" data-md-latex="${escapeHtmlAttribute(
          latex
        )}">${escapeHtmlAttribute(latex)}</span>`;
      },
    },
    {
      name: 'footnoteRef',
      level: 'inline',
      start(src: string) {
        const index = src.indexOf('[^');
        return index < 0 ? undefined : index;
      },
      tokenizer(src: string) {
        const match = /^\[\^([^\]\s]+)\]/.exec(src);
        if (!match) return undefined;
        return {
          type: 'footnoteRef',
          raw: match[0],
          id: match[1],
        };
      },
      renderer(token: any) {
        const id = String(token?.id || '');
        return `<sup data-md-footnote-ref="${escapeHtmlAttribute(
          id
        )}">${escapeHtmlAttribute(id)}</sup>`;
      },
    },
  ],
});

/**
 * Convert marked's GFM task-list HTML (`<li><input type="checkbox"> ...</li>`)
 * into Tiptap's TaskList/TaskItem DOM structure so checkboxes round-trip cleanly.
 */
export function normalizeTaskListsForTiptap(html: string): string {
  if (typeof window === 'undefined' || !html.includes('type="checkbox"')) {
    return html;
  }
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html');
  const root = doc.body.firstElementChild;
  if (!root) return html;

  const lists = Array.from(root.querySelectorAll('ul'));
  for (const ul of lists) {
    const directItems = Array.from(ul.children).filter((el) => el.tagName === 'LI');
    const hasTaskItem = directItems.some((li) => {
      const firstInput = li.querySelector(':scope > input[type="checkbox"], :scope > p > input[type="checkbox"]');
      return Boolean(firstInput);
    });
    if (!hasTaskItem) continue;

    ul.setAttribute('data-type', 'taskList');
    for (const li of directItems) {
      const checkbox = li.querySelector(
        ':scope > input[type="checkbox"], :scope > p > input[type="checkbox"]'
      ) as HTMLInputElement | null;
      if (!checkbox) continue;

      const checked = checkbox.hasAttribute('checked');
      checkbox.remove();

      // Clean leading whitespace left right after the checkbox
      const firstNode = li.firstChild;
      if (firstNode && firstNode.nodeType === Node.TEXT_NODE && firstNode.textContent) {
        firstNode.textContent = firstNode.textContent.replace(/^\s+/, '');
      }
      const firstP = li.querySelector(':scope > p');
      if (firstP && firstP.firstChild?.nodeType === Node.TEXT_NODE && firstP.firstChild.textContent) {
        firstP.firstChild.textContent = firstP.firstChild.textContent.replace(/^\s+/, '');
      }

      li.setAttribute('data-type', 'taskItem');
      li.setAttribute('data-checked', checked ? 'true' : 'false');

      const label = doc.createElement('label');
      const input = doc.createElement('input');
      input.type = 'checkbox';
      if (checked) input.setAttribute('checked', 'checked');
      const span = doc.createElement('span');
      label.appendChild(input);
      label.appendChild(span);

      const contentDiv = doc.createElement('div');
      const existingNodes = Array.from(li.childNodes);
      const hasBlockChild = existingNodes.some(
        (n) => n.nodeType === Node.ELEMENT_NODE && ['P', 'UL', 'OL', 'PRE', 'BLOCKQUOTE'].includes((n as Element).tagName)
      );
      if (hasBlockChild) {
        for (const node of existingNodes) contentDiv.appendChild(node);
      } else {
        const p = doc.createElement('p');
        for (const node of existingNodes) p.appendChild(node);
        contentDiv.appendChild(p);
      }

      li.innerHTML = '';
      li.appendChild(label);
      li.appendChild(contentDiv);
    }
  }

  return root.innerHTML;
}

export function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
