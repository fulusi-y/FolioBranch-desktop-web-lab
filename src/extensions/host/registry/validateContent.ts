import {
  CONTENT_PRIMITIVE_CHILDREN,
  CORE_CONTENT_DIRECTIVES,
  isContentPrimitive,
  type ContentExtension,
} from '../../contracts/content';
import { isRecord } from './validateBase';

export function validateContent(
  value: ContentExtension,
  errors: string[],
  warnings: string[],
): void {
  const DIRECTIVE_NAME = /^[a-z][a-z0-9-]*$/;
  const renderers = value.renderers ?? [];
  const directives = value.directives ?? [];
  const templates = value.templates ?? [];

  if (renderers.length > 100) {
    errors.push('content.renderers is limited to 100 entries.');
  }
  if (directives.length > 100) {
    errors.push('content.directives is limited to 100 entries.');
  }
  if (templates.length > 50) {
    errors.push('content.templates is limited to 50 entries.');
  }

  const rendererById = new Map<string, (typeof renderers)[number]>();
  for (const renderer of renderers) {
    if (!renderer.id || !renderer.kind) {
      errors.push('content renderers require id and kind.');
      continue;
    }
    if (rendererById.has(renderer.id)) {
      errors.push(`content renderer id must be unique: ${renderer.id}.`);
      continue;
    }
    rendererById.set(renderer.id, renderer);

    if (renderer.kind === 'declarative') {
      if (!renderer.spec || !isContentPrimitive(renderer.spec.primitive)) {
        errors.push(
          `declarative renderer ${renderer.id} requires a known primitive.`,
        );
      }
      if (renderer.spec?.title !== undefined && typeof renderer.spec.title !== 'string') {
        errors.push(`renderer ${renderer.id} title must be a string.`);
      }
      if (renderer.spec?.defaults !== undefined) {
        if (!isRecord(renderer.spec.defaults)) {
          errors.push(`renderer ${renderer.id} defaults must be an object.`);
        } else {
          for (const [key, entry] of Object.entries(renderer.spec.defaults)) {
            if (typeof entry !== 'string') {
              errors.push(`renderer ${renderer.id} default ${key} must be a string.`);
            }
          }
        }
      }
    }
    if (renderer.kind === 'component' && !renderer.component) {
      errors.push(`component renderer ${renderer.id} must provide component.`);
    }
    if (renderer.kind === 'component') {
      warnings.push(
        `component renderer ${renderer.id} will require the sandboxed runtime.`,
      );
    }
  }

  const directiveNames = new Set<string>();
  for (const directive of directives) {
    if (!directive.name || !directive.renderer) {
      errors.push('content directives require name and renderer.');
      continue;
    }
    if (!DIRECTIVE_NAME.test(directive.name)) {
      errors.push(`invalid directive name: ${directive.name}.`);
    }
    if (CORE_CONTENT_DIRECTIVES.has(directive.name)) {
      errors.push(`directive ${directive.name} is reserved by the host.`);
    }
    if (directiveNames.has(directive.name)) {
      errors.push(`content directive name must be unique: ${directive.name}.`);
    }
    directiveNames.add(directive.name);

    const renderer = rendererById.get(directive.renderer);
    if (!renderer) {
      errors.push(
        `directive ${directive.name} references renderer ${directive.renderer}, which is not in this pack.`,
      );
      continue;
    }
    if (renderer.kind === 'declarative' && renderer.spec) {
      const expected = isContentPrimitive(renderer.spec.primitive)
        ? CONTENT_PRIMITIVE_CHILDREN[renderer.spec.primitive]
        : null;
      if (directive.children === 'blocks') {
        errors.push(
          `directive ${directive.name} uses blocks children, which are not supported yet.`,
        );
      } else if (expected && directive.children !== expected) {
        errors.push(
          `directive ${directive.name} must use children="${expected}" for primitive ${renderer.spec.primitive}.`,
        );
      }
    }
  }

  for (const block of value.blocks ?? []) {
    if (!block.name || !block.renderer) {
      errors.push('content blocks require name and renderer.');
    }
    warnings.push(`content block ${block.name} is reserved for a later release.`);
  }

  const templateIds = new Set<string>();
  for (const template of templates) {
    if (!template.id || !template.name || !template.body) {
      errors.push('content templates require id, name, and body.');
      continue;
    }
    if (templateIds.has(template.id)) {
      errors.push(`content template id must be unique: ${template.id}.`);
    }
    templateIds.add(template.id);
    if (template.body.length > 20_000) {
      errors.push(`content template ${template.id} body exceeds 20 KB.`);
    }
    const variableNames = new Set<string>();
    for (const variable of template.variables ?? []) {
      if (
        typeof variable.name !== 'string' ||
        !/^[a-z][a-z0-9-]*$/.test(variable.name)
      ) {
        errors.push(`template ${template.id} variable name is invalid.`);
        continue;
      }
      if (variable.name === 'date' || variable.name === 'datetime') {
        errors.push(
          `template ${template.id} cannot override ${variable.name}.`,
        );
      }
      if (variableNames.has(variable.name)) {
        errors.push(
          `template ${template.id} variable ${variable.name} is duplicated.`,
        );
      }
      variableNames.add(variable.name);
      if (typeof variable.label !== 'string' || !variable.label.trim()) {
        errors.push(
          `template ${template.id} variable ${variable.name} requires a label.`,
        );
      }
    }
  }

  if (!renderers.length && !directives.length && !templates.length) {
    warnings.push('content pack contributes no directives, renderers, or templates.');
  }
}
