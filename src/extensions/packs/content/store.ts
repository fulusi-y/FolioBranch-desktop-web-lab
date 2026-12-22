import type {
  ContentPrimitive,
  TemplateVariable,
} from '../../contracts/content';

export interface ContentDirectiveRecord {
  name: string;
  primitive: ContentPrimitive;
  children: 'none' | 'markdown';
  title?: string;
  defaults: Record<string, string>;
  extensionId: string;
}

export interface ContentTemplateRecord {
  id: string;
  name: string;
  description: string;
  body: string;
  variables: TemplateVariable[];
  extensionId: string;
}

const directives = new Map<string, ContentDirectiveRecord>();
const templates = new Map<string, ContentTemplateRecord>();
const listeners = new Set<() => void>();
let contentVersion = 0;

function emit(): void {
  contentVersion += 1;
  for (const listener of listeners) listener();
}

export function replaceContentRuntime(
  nextDirectives: ContentDirectiveRecord[],
  nextTemplates: ContentTemplateRecord[],
): void {
  directives.clear();
  templates.clear();
  for (const directive of nextDirectives) directives.set(directive.name, directive);
  for (const template of nextTemplates) templates.set(template.id, template);
  emit();
}

export function getContentDirective(
  name: string,
): ContentDirectiveRecord | undefined {
  return directives.get(name);
}

export function listContentDirectives(): ContentDirectiveRecord[] {
  return [...directives.values()];
}

export function listContentTemplates(): ContentTemplateRecord[] {
  return [...templates.values()];
}

export function getContentTemplate(
  id: string,
): ContentTemplateRecord | undefined {
  return templates.get(id);
}

export function subscribeContentRuntime(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getContentRuntimeVersion(): number {
  return contentVersion;
}
