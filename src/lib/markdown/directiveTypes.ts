import { CORE_CONTENT_DIRECTIVES } from '../../extensions/contracts/content';

export type DirectiveKind = 'container' | 'leaf';

export interface DirectiveAttrs {
  [key: string]: string;
}

export interface ParsedDirective {
  kind: DirectiveKind;
  name: string;
  attrs: DirectiveAttrs;
  content: string;
  raw: string;
}

export type DirectiveSegment =
  | { type: 'markdown'; value: string }
  | { type: 'directive'; directive: ParsedDirective };

export const CONTAINER_OPEN = /^(:{3,})\s*([a-z][a-z0-9-]*)\s*(?:\{([^}]*)\})?\s*$/;
export const CONTAINER_CLOSE = /^(:{3,})\s*$/;
export const LEAF_OPEN = /^(:{2})\s*([a-z][a-z0-9-]*)\s*\{([^}]*)\}\s*$/;
export const ATTR_ENTRY = /([A-Za-z][\w-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s}"']+)))?/g;

export const CORE_DIRECTIVE_NAMES = CORE_CONTENT_DIRECTIVES;
export const CALLOUT_TYPES = new Set(['note', 'tip', 'info', 'warning', 'danger']);

/** Reject executable or local-file schemes before they reach media elements. */
export function isSafeMediaUrl(src: string): boolean {
  const trimmed = src.trim();
  if (!trimmed) return false;
  const lower = trimmed.toLowerCase();
  return !(
    lower.startsWith('javascript:') ||
    lower.startsWith('vbscript:') ||
    lower.startsWith('data:') ||
    lower.startsWith('file:')
  );
}

/**
 * remark-directive parses bare flags as `null`/empty while our serializer
 * writes them as `true`. Treat all three as an enabled boolean flag.
 */
export function isDirectiveFlag(value: unknown): boolean {
  return value === true || value === 'true' || value === '' || value === null;
}

export function parseDirectiveAttributes(raw: string): DirectiveAttrs {
  const attrs: DirectiveAttrs = {};
  if (!raw.trim()) return attrs;
  ATTR_ENTRY.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = ATTR_ENTRY.exec(raw))) {
    const key = match[1];
    if (!key) continue;
    const value = match[2] ?? match[3] ?? match[4] ?? 'true';
    attrs[key] = value;
  }
  return attrs;
}

export function formatDirectiveAttributes(attrs: DirectiveAttrs): string {
  const entries = Object.entries(attrs).filter(([key]) => key.trim().length > 0);
  if (entries.length === 0) return '';
  const formatted = entries
    .map(([key, value]) => {
      if (value === 'true') return key;
      if (!value) return `${key}=""`;
      if (value.includes('"') && !value.includes("'")) return `${key}='${value}'`;
      return `${key}="${value.replace(/"/g, '\\"')}"`;
    })
    .join(' ');
  return `{${formatted}}`;
}
