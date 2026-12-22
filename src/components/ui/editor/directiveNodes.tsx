import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer } from '@tiptap/react';
import { DirectiveBlockView } from './directives/DirectiveBlockView';
import { DirectiveLeafView } from './directives/DirectiveLeafView';

/**
 * Container directive node: `:::callout{…}` … `:::`.
 *
 * Content is stored as normal block nodes, so users can keep editing Markdown
 * inside the callout. The Markdown codec wraps it in a `data-md-directive`
 * div and Turndown serializes it back to the directive form.
 */
export const FolioDirectiveBlock = Node.create({
  name: 'folioDirectiveBlock',
  group: 'block',
  content: 'block+',
  defining: true,
  isolating: true,
  addAttributes() {
    return {
      name: {
        default: 'callout',
        parseHTML: (element) => element.getAttribute('data-md-directive') || 'callout',
        renderHTML: (attributes) => ({ 'data-md-directive': attributes.name }),
      },
      attrs: {
        default: '{}',
        parseHTML: (element) => element.getAttribute('data-md-attrs') || '{}',
        renderHTML: (attributes) => ({ 'data-md-attrs': attributes.attrs }),
      },
    };
  },
  parseHTML() {
    return [{ tag: 'div[data-md-directive]' }];
  },
  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes), 0];
  },
  addNodeView() {
    return ReactNodeViewRenderer(DirectiveBlockView);
  },
});

/**
 * Leaf directive node: `::progress{…}`, later `::video{…}` / `::audio{…}`.
 */
export const FolioDirectiveLeaf = Node.create({
  name: 'folioDirectiveLeaf',
  group: 'block',
  selectable: true,
  addAttributes() {
    return {
      name: {
        default: 'progress',
        parseHTML: (element) => element.getAttribute('data-md-leaf') || 'progress',
        renderHTML: (attributes) => ({ 'data-md-leaf': attributes.name }),
      },
      attrs: {
        default: '{}',
        parseHTML: (element) => element.getAttribute('data-md-attrs') || '{}',
        renderHTML: (attributes) => ({ 'data-md-attrs': attributes.attrs }),
      },
    };
  },
  parseHTML() {
    return [{ tag: 'div[data-md-leaf]' }];
  },
  renderHTML({ node, HTMLAttributes }) {
    return [
      'div',
      mergeAttributes(HTMLAttributes),
      ['span', { 'data-md-leaf-anchor': '' }, String(node.attrs.name || '')],
    ];
  },
  addNodeView() {
    return ReactNodeViewRenderer(DirectiveLeafView);
  },
});
