export interface MarkdownViewProps {
  content: string;
  className?: string;
  compact?: boolean;
  themeOverride?: string;
  customCssOverride?: string;
  onToggleCheckbox?: (taskIndex: number, nextChecked: boolean) => void;
  /** Export/reading header. Disabled by default so editor shells can own the title. */
  showDocumentHeader?: boolean;
  documentTitle?: string;
  eyebrow?: string;
  lead?: string;
  meta?: string;
}

export function isSafeUrl(href?: string): boolean {
  if (!href) return false;
  const trimmed = href.trim().toLowerCase();
  if (trimmed.startsWith('javascript:') || trimmed.startsWith('data:') || trimmed.startsWith('vbscript:')) {
    return false;
  }
  return true;
}

/**
 * Toggles the N-th Markdown task checkbox (- [ ] / - [x]) in raw markdown text.
 */
export function toggleMarkdownTaskAtIndex(src: string, targetIndex: number, nextChecked: boolean): string {
  let count = 0;
  return src.replace(/^(\s*[-*+]\s+\[)([ xX])(\])/gm, (match, pre, _mark, post) => {
    const current = count++;
    if (current === targetIndex) {
      return `${pre}${nextChecked ? 'x' : ' '}${post}`;
    }
    return match;
  });
}

export interface MarkdownHeading {
  level: number;
  text: string;
  id: string;
}

interface MdastLike {
  type?: string;
  name?: string;
  depth?: number;
  value?: string;
  attributes?: Record<string, string>;
  children?: MdastLike[];
  data?: {
    hProperties?: Record<string, unknown>;
  };
}

function mdastText(node: MdastLike): string {
  if (typeof node.value === 'string') return node.value;
  return (node.children ?? []).map(mdastText).join('');
}

function walkMdast(node: MdastLike, visit: (node: MdastLike) => void) {
  visit(node);
  for (const child of node.children ?? []) walkMdast(child, visit);
}

export function createHeadingCollector() {
  const headings: MarkdownHeading[] = [];
  let index = 0;
  const plugin = () => (tree: MdastLike) => {
    headings.length = 0;
    index = 0;
    walkMdast(tree, (node) => {
      if (node.type === 'containerDirective' && node.name === 'section') {
        const props = node.data?.hProperties ?? {};
        const text = String(props['data-md-section-title'] ?? '').trim();
        const id = String(props['data-md-toc-id'] ?? '').trim();
        if (text && id) headings.push({ level: 2, text, id });
        return;
      }
      if (node.type !== 'heading') return;
      const level = Number(node.depth ?? 1);
      const text = mdastText(node).trim();
      if (!text) return;
      index += 1;
      const slug =
        text
          .toLowerCase()
          .replace(/[^\p{L}\p{N}]+/gu, '-')
          .replace(/^-+|-+$/g, '') || 'section';
      const id = `${slug}-${index}`;
      node.data = node.data ?? {};
      node.data.hProperties = { ...(node.data.hProperties ?? {}), id };
      headings.push({ level, text, id });
    });
  };
  return {
    plugin,
    headings,
    reset: () => {
      headings.length = 0;
      index = 0;
    },
  };
}

export type HeadingCollector = ReturnType<typeof createHeadingCollector>;
