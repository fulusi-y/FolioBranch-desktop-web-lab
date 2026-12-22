import type { JsonSchema } from './common';
import type { ExtensionManifest } from './manifest';

/**
 * Host-rendered declarative primitives. A content pack chooses a primitive and
 * supplies defaults; it never ships arbitrary markup or JavaScript.
 */
export const CONTENT_PRIMITIVES = [
  'callout',
  'progress',
  'gallery',
  'cards',
  'details',
  'mermaid',
  'kpi',
  'chart',
  'timeline',
] as const;

export type ContentPrimitive = (typeof CONTENT_PRIMITIVES)[number];

/** Directive names owned by the host; packs must not override them. */
export const CORE_CONTENT_DIRECTIVES: ReadonlySet<string> = new Set([
  'callout',
  'progress',
  'audio',
  'video',
  'flow',
  'cards',
  'card',
  'details',
  'gallery',
  'image',
  'cover',
  'section',
  'split',
  'summary',
  'steps',
  'stats',
  'toc',
  'pullquote',
  'hero',
  'sidenote',
]);

/** Which directive body shape each primitive can render. */
export const CONTENT_PRIMITIVE_CHILDREN: Record<
  ContentPrimitive,
  'none' | 'markdown'
> = {
  callout: 'markdown',
  progress: 'none',
  gallery: 'markdown',
  cards: 'markdown',
  details: 'markdown',
  mermaid: 'markdown',
  kpi: 'none',
  chart: 'none',
  timeline: 'markdown',
};

export function isContentPrimitive(value: unknown): value is ContentPrimitive {
  return (
    typeof value === 'string' &&
    (CONTENT_PRIMITIVES as readonly string[]).includes(value)
  );
}

export interface DeclarativeRendererSpec {
  primitive: ContentPrimitive;
  title?: string;
  defaults?: Record<string, string>;
}

export interface DirectiveDefinition {
  name: string;
  attributes?: JsonSchema;
  children: 'none' | 'markdown' | 'blocks';
  renderer: string;
}

export interface BlockDefinition {
  name: string;
  renderer: string;
}

export interface TemplateVariable {
  name: string;
  label: string;
  description?: string;
  default?: string;
}

export interface TemplateDefinition {
  id: string;
  name: string;
  description?: string;
  body: string;
  variables?: TemplateVariable[];
}

export interface RendererDefinition {
  id: string;
  kind: 'declarative' | 'component';
  spec?: DeclarativeRendererSpec;
  /** Reserved for the later sandboxed component runtime. */
  component?: string;
}

export interface ContentExtension extends ExtensionManifest {
  type: 'content';
  directives?: DirectiveDefinition[];
  blocks?: BlockDefinition[];
  templates?: TemplateDefinition[];
  renderers?: RendererDefinition[];
}
