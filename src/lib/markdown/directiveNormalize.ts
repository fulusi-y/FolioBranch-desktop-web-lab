import { getContentDirective } from '../../extensions/packs/content/store';
import {
  CALLOUT_TYPES,
  CORE_DIRECTIVE_NAMES,
  isDirectiveFlag,
  isSafeMediaUrl,
  type DirectiveAttrs,
  type DirectiveKind,
} from './directiveTypes';

export function normalizeDirectiveAttrs(
  name: string,
  kind: DirectiveKind,
  attrs: DirectiveAttrs
): DirectiveAttrs {
  const packDirective = getContentDirective(name);
  if (packDirective) {
    const next: DirectiveAttrs = { ...packDirective.defaults };
    for (const [key, value] of Object.entries(attrs)) {
      if (value.length <= 500) next[key] = value;
    }
    return next;
  }

  if (name === 'callout' && kind === 'container') {
    const type = (attrs.type || 'info').toLowerCase();
    return {
      type: CALLOUT_TYPES.has(type) ? type : 'info',
      ...(attrs.title ? { title: attrs.title } : {}),
    };
  }
  if (name === 'progress' && kind === 'leaf') {
    const parsed = Number.parseInt(attrs.value ?? '0', 10);
    const value = Number.isFinite(parsed) ? Math.min(100, Math.max(0, parsed)) : 0;
    return {
      ...(attrs.label ? { label: attrs.label } : {}),
      value: String(value),
    };
  }
  if ((name === 'audio' || name === 'video') && kind === 'leaf') {
    const next: DirectiveAttrs = {};
    if (attrs.src !== undefined) {
      if (!attrs.src || isSafeMediaUrl(attrs.src)) next.src = attrs.src;
    }
    if (attrs.poster && isSafeMediaUrl(attrs.poster)) {
      next.poster = attrs.poster;
    }
    for (const flag of ['controls', 'autoplay', 'loop', 'muted']) {
      if (isDirectiveFlag(attrs[flag])) next[flag] = 'true';
    }
    if (!next.controls) next.controls = 'true';
    return next;
  }
  if (name === 'flow' && kind === 'container') {
    return {
      engine: 'mermaid',
      ...(attrs.title ? { title: attrs.title } : {}),
    };
  }
  if (name === 'card' && kind === 'container') {
    return {
      ...(attrs.icon ? { icon: attrs.icon } : {}),
      ...(attrs.title ? { title: attrs.title } : {}),
      ...(attrs.subtitle ? { subtitle: attrs.subtitle } : {}),
    };
  }
  if (name === 'details' && kind === 'container') {
    return {
      ...(attrs.title ? { title: attrs.title } : { title: '更多说明' }),
      ...(isDirectiveFlag(attrs.open) ? { open: 'true' } : {}),
    };
  }
  if (name === 'gallery' && kind === 'container') {
    const columns = Number.parseInt(attrs.columns ?? '3', 10);
    const ratio = attrs.ratio === 'landscape' || attrs.ratio === 'portrait'
      ? attrs.ratio
      : '';
    return {
      columns: String([2, 3, 4].includes(columns) ? columns : 3),
      ...(attrs.title ? { title: attrs.title } : {}),
      ...(isDirectiveFlag(attrs.collapsed) ? { collapsed: 'true' } : {}),
      ...(ratio ? { ratio } : {}),
      ...(attrs.fit === 'contain' ? { fit: 'contain' } : {}),
      ...(attrs.layout === 'justified' ? { layout: 'justified' } : {}),
    };
  }
  if (
    (name === 'summary' || name === 'steps' || name === 'stats') &&
    kind === 'container'
  ) {
    return {
      ...(attrs.title ? { title: attrs.title } : {}),
    };
  }
  if (name === 'hero' && kind === 'container') {
    return {
      ...(attrs.image && isSafeMediaUrl(attrs.image) ? { image: attrs.image } : {}),
      ...(attrs.alt ? { alt: attrs.alt } : {}),
      ...(attrs.height === 'short' || attrs.height === 'tall'
        ? { height: attrs.height }
        : {}),
      ...(attrs.align === 'center' ? { align: 'center' } : {}),
      ...(attrs.break === 'page' ? { break: 'page' } : {}),
    };
  }
  if (name === 'sidenote' && kind === 'container') {
    return {
      ...(attrs.title ? { title: attrs.title } : {}),
      ...(attrs.side === 'left' ? { side: 'left' } : {}),
    };
  }
  if (name === 'pullquote' && kind === 'container') {
    return {
      ...(attrs.cite ? { cite: attrs.cite } : {}),
    };
  }
  if (name === 'section' && kind === 'container') {
    return {
      ...(attrs.eyebrow ? { eyebrow: attrs.eyebrow } : {}),
      ...(attrs.title ? { title: attrs.title } : {}),
      ...(attrs.lead ? { lead: attrs.lead } : {}),
      ...(attrs.break === 'page' ? { break: 'page' } : {}),
    };
  }
  if (name === 'split' && kind === 'container') {
    return {
      ...(attrs.image && isSafeMediaUrl(attrs.image) ? { image: attrs.image } : {}),
      ...(attrs.alt ? { alt: attrs.alt } : {}),
      ...(attrs.caption ? { caption: attrs.caption } : {}),
      ...(attrs.side === 'right' ? { side: 'right' } : {}),
      ...(attrs.ratio === 'square' || attrs.ratio === 'portrait'
        ? { ratio: attrs.ratio }
        : {}),
      ...(attrs.fit === 'contain' ? { fit: 'contain' } : {}),
    };
  }
  if (name === 'toc' && kind === 'leaf') {
    const depth = Number.parseInt(attrs.depth ?? '2', 10);
    return {
      ...(attrs.title ? { title: attrs.title } : {}),
      depth: String([2, 3].includes(depth) ? depth : 2),
    };
  }
  if (name === 'cover' && kind === 'leaf') {
    const next: DirectiveAttrs = {};
    if (attrs.src && isSafeMediaUrl(attrs.src)) next.src = attrs.src;
    if (attrs.alt) next.alt = attrs.alt;
    if (attrs.title) next.title = attrs.title;
    return next;
  }
  if (name === 'image' && kind === 'leaf') {
    const next: DirectiveAttrs = {};
    if (attrs.src && isSafeMediaUrl(attrs.src)) next.src = attrs.src;
    if (attrs.alt) next.alt = attrs.alt;
    if (attrs.title) next.title = attrs.title;
    if (attrs.caption) next.caption = attrs.caption;
    if (attrs.credit) next.credit = attrs.credit;
    if (
      attrs.align &&
      ['left', 'center', 'right', 'full', 'bleed'].includes(attrs.align)
    ) {
      next.align = attrs.align;
    }
    for (const dimension of ['width', 'height']) {
      const value = Number.parseInt(attrs[dimension] ?? '', 10);
      if (Number.isFinite(value) && value > 0) {
        next[dimension] = String(Math.min(value, 4096));
      }
    }
    return next;
  }
  return attrs;
}

/** JSON is stored in a data attribute; keep it readable and HTML-attribute safe. */
export function encodeDirectiveAttrs(attrs: DirectiveAttrs): string {
  return JSON.stringify(attrs).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

export function decodeDirectiveAttrs(raw: string | null | undefined): DirectiveAttrs {
  if (!raw) return {};
  try {
    const decoded = raw.replace(/&quot;/g, '"').replace(/&amp;/g, '&');
    const parsed = JSON.parse(decoded) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const attrs: DirectiveAttrs = {};
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
        attrs[key] = String(value);
      }
    }
    return attrs;
  } catch {
    return {};
  }
}

export function isSupportedDirective(name: string): boolean {
  return CORE_DIRECTIVE_NAMES.has(name) || Boolean(getContentDirective(name));
}
