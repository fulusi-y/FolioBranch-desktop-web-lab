import { getContentDirective } from '../../../extensions/packs/content/store';
import { isSupportedDirective, normalizeDirectiveAttrs } from '../../../lib/markdownDirectives';

interface MdastNode {
  type: string;
  name?: string;
  value?: string;
  attributes?: Record<string, string>;
  children?: MdastNode[];
  data?: Record<string, unknown>;
}

function walk(node: MdastNode, visit: (node: MdastNode) => void): void {
  visit(node);
  for (const child of node.children ?? []) walk(child, visit);
}

const BLOCK_TYPES = new Set([
  'paragraph',
  'heading',
  'blockquote',
  'list',
  'listItem',
  'table',
  'tableRow',
  'code',
]);

function nodeText(node: MdastNode): string {
  if (node.type === 'text' || node.type === 'inlineCode') return node.value ?? '';
  if (node.type === 'break') return '\n';
  const children = (node.children ?? []).map(nodeText).join('');
  return BLOCK_TYPES.has(node.type) ? `${children}\n` : children;
}

function directiveText(node: MdastNode): string {
  return (node.children ?? [])
    .map((child) => nodeText(child).replace(/\n+$/, ''))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function countImages(node: MdastNode): number {
  let count = 0;
  walk(node, (child) => {
    if (child.type === 'image') count += 1;
  });
  return count;
}

/**
 * Convert remark-directive nodes into stable `div[data-md-*]` nodes that
 * `MarkdownView` can render as React components. The editor and the preview
 * share the same directive attrs contract, so both paths serialize/round-trip
 * through `markdownDirectives.ts`.
 */
export function remarkFolioDirectives() {
  return (tree: MdastNode) => {
    let sectionIndex = 0;
    walk(tree, (node) => {
      if (
        node.type !== 'containerDirective' &&
        node.type !== 'leafDirective' &&
        node.type !== 'textDirective'
      ) {
        return;
      }

      const name = node.name || '';
      const kind = node.type === 'containerDirective' ? 'container' : node.type === 'leafDirective' ? 'leaf' : 'text';
      const attrs = normalizeDirectiveAttrs(
        name,
        kind === 'container' ? 'container' : 'leaf',
        node.attributes ?? {}
      );
      const supported = isSupportedDirective(name);
      const packDirective = getContentDirective(name);
      const isMermaid = name === 'flow' || packDirective?.primitive === 'mermaid';
      const isGallery =
        name === 'gallery' || packDirective?.primitive === 'gallery';
      const isSection = name === 'section' && kind === 'container';
      const sectionTitle = isSection ? (attrs.title || '').trim() : '';
      const sectionId = sectionTitle ? `md-section-${(sectionIndex += 1)}` : '';
      const data = (node.data ?? (node.data = {})) as Record<string, unknown>;
      data.hName = kind === 'text' ? 'span' : 'div';
      data.hProperties = {
        'data-md-directive': kind === 'leaf' ? undefined : name,
        'data-md-leaf': kind === 'leaf' ? name : undefined,
        'data-md-attrs': JSON.stringify(attrs),
        'data-md-unsupported': supported ? undefined : 'true',
        'data-md-kind': kind,
        ...(isMermaid ? { 'data-md-code': directiveText(node) } : {}),
        ...(isGallery ? { 'data-md-count': String(countImages(node)) } : {}),
        ...(sectionId
          ? { 'data-md-toc-id': sectionId, 'data-md-section-title': sectionTitle }
          : {}),
      };
    });
  };
}
