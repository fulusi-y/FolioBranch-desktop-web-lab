import { Sigma, Superscript } from 'lucide-react';
import type { InsertCommand } from './types';

export const mathCommands: InsertCommand[] = [
  {
    id: 'mathInline',
    group: '公式与脚注',
    label: '行内公式',
    desc: '插入 $...$ 公式',
    keywords: ['math', 'latex', 'katex', '公式', '数学'],
    icon: Sigma,
    weight: 100,
    action: (ed) =>
      ed.chain().focus().insertContent({
        type: 'folioMathInline',
        attrs: { latex: 'E = mc^2' },
      }).run(),
  },
  {
    id: 'mathBlock',
    group: '公式与脚注',
    label: '公式块',
    desc: '插入独立公式',
    keywords: ['math', 'latex', 'katex', '公式', '数学', '块'],
    icon: Sigma,
    weight: 90,
    action: (ed) =>
      ed.chain().focus().insertContent({
        type: 'folioMathBlock',
        attrs: { latex: '\\int_0^1 x^2 dx = \\frac{1}{3}' },
      }).run(),
  },
  {
    id: 'footnote',
    group: '公式与脚注',
    label: '脚注',
    desc: '插入引用与底部定义',
    keywords: ['footnote', 'note', '脚注', '引用', '定义'],
    icon: Superscript,
    weight: 80,
    action: (ed) => {
      const ids = new Set<string>();
      ed.state.doc.descendants((node) => {
        if (
          node.type.name === 'folioFootnoteRef' ||
          node.type.name === 'folioFootnoteDef'
        ) {
          const id = String(node.attrs.id ?? '');
          if (id) ids.add(id);
        }
      });
      let next = 1;
      while (ids.has(String(next))) next += 1;
      const id = String(next);

      ed.chain()
        .focus()
        .insertContent({ type: 'folioFootnoteRef', attrs: { id } })
        .run();

      const end = ed.state.doc.content.size;
      ed.chain()
        .insertContentAt(end, {
          type: 'folioFootnoteDef',
          attrs: { id },
          content: [{ type: 'paragraph' }],
        })
        .run();
      // Put the caret inside the new definition's empty paragraph, not after the block.
      ed.commands.setTextSelection(end + 2);
      ed.commands.focus();
    },
  },
];
