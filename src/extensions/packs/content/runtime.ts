import {
  CONTENT_PRIMITIVE_CHILDREN,
  CORE_CONTENT_DIRECTIVES,
  isContentPrimitive,
  type ContentExtension,
  type RendererDefinition,
} from '../../contracts/content';
import { listActiveExtensions } from '../../host/lifecycle';
import {
  replaceContentRuntime,
  type ContentDirectiveRecord,
  type ContentTemplateRecord,
} from './store';

const DIRECTIVE_NAME = /^[a-z][a-z0-9-]*$/;

export interface ContentRuntimeReport {
  directives: number;
  templates: number;
  errors: string[];
}

/**
 * Projects enabled content extensions into the Markdown runtime.
 *
 * Packs only choose a host primitive and defaults. A directive that collides
 * with a core directive, points at a missing renderer, or uses the wrong body
 * shape is skipped with a diagnostic instead of breaking the renderer.
 */
export function syncContentRuntime(): ContentRuntimeReport {
  const nextDirectives: ContentDirectiveRecord[] = [];
  const nextTemplates: ContentTemplateRecord[] = [];
  const directiveNames = new Set<string>();
  const templateIds = new Set<string>();
  const errors: string[] = [];

  for (const record of listActiveExtensions('content')) {
    const extension = record.manifest as ContentExtension;
    const rendererById = new Map<string, RendererDefinition>();
    for (const renderer of extension.renderers ?? []) {
      rendererById.set(renderer.id, renderer);
    }

    for (const directive of extension.directives ?? []) {
      const label = `${extension.id}/${directive.name || '?'}`;
      if (!DIRECTIVE_NAME.test(directive.name)) {
        errors.push(`${label}: 指令名不合法。`);
        continue;
      }
      if (CORE_CONTENT_DIRECTIVES.has(directive.name)) {
        errors.push(`${label}: 不能覆盖内置指令。`);
        continue;
      }
      if (directiveNames.has(directive.name)) {
        errors.push(`${label}: 指令名已被其他内容包占用。`);
        continue;
      }

      const renderer = rendererById.get(directive.renderer);
      if (
        !renderer ||
        renderer.kind !== 'declarative' ||
        !renderer.spec ||
        !isContentPrimitive(renderer.spec.primitive)
      ) {
        errors.push(`${label}: 缺少可用的声明式渲染器。`);
        continue;
      }

      const expectedChildren = CONTENT_PRIMITIVE_CHILDREN[renderer.spec.primitive];
      if (directive.children !== expectedChildren) {
        errors.push(
          `${label}: primitive ${renderer.spec.primitive} 需要 children="${expectedChildren}"。`,
        );
        continue;
      }

      const defaults: Record<string, string> = {};
      for (const [key, value] of Object.entries(renderer.spec.defaults ?? {})) {
        if (typeof value === 'string') defaults[key] = value;
      }

      directiveNames.add(directive.name);
      nextDirectives.push({
        name: directive.name,
        primitive: renderer.spec.primitive,
        children: expectedChildren,
        title: renderer.spec.title,
        defaults,
        extensionId: extension.id,
      });
    }

    for (const template of extension.templates ?? []) {
      if (!template.id || !template.name || !template.body) continue;
      if (template.body.length > 20_000) {
        errors.push(`${extension.id}/${template.id}: 模板正文超过 20 KB。`);
        continue;
      }
      if (templateIds.has(template.id)) {
        errors.push(`${extension.id}/${template.id}: 模板 id 已被占用。`);
        continue;
      }
      templateIds.add(template.id);
      nextTemplates.push({
        id: template.id,
        name: template.name,
        description: template.description ?? '',
        body: template.body,
        variables: template.variables ?? [],
        extensionId: extension.id,
      });
    }
  }

  replaceContentRuntime(nextDirectives, nextTemplates);
  return {
    directives: nextDirectives.length,
    templates: nextTemplates.length,
    errors,
  };
}
