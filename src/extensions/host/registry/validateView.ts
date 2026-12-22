import {
  VIEW_LAYOUTS,
  VIEW_SOURCES,
  isViewActionId,
  validateViewQuery,
  type ViewExtension,
} from '../../contracts/view';
import { isRecord, uniqueStrings } from './validateBase';

export function validateView(
  value: ViewExtension,
  errors: string[],
  warnings: string[],
): void {
  const VIEW_ID = /^[a-z][a-z0-9-]*$/;
  const views = value.views ?? [];
  if (!views.length) {
    warnings.push('view pack contributes no views.');
  }
  if (views.length > 50) {
    errors.push('view packs are limited to 50 views.');
  }

  const ids = new Set<string>();
  for (const view of views) {
    const label = `${value.id}/${view.id || '?'}`;
    if (!view.id || !view.label) {
      errors.push(`${label}: views require id and label.`);
      continue;
    }
    if (!VIEW_ID.test(view.id)) {
      errors.push(`${label}: invalid view id.`);
    }
    if (ids.has(view.id)) {
      errors.push(`${label}: view id must be unique.`);
    }
    ids.add(view.id);

    if (!VIEW_LAYOUTS.includes(view.layout)) {
      errors.push(`${label}: unknown layout ${view.layout}.`);
    }
    if (!VIEW_SOURCES.includes(view.source)) {
      errors.push(`${label}: unknown source ${view.source}.`);
    }
    if (
      view.source !== 'custom' &&
      !value.permissions.includes('notes:read')
    ) {
      errors.push(`${label}: source ${view.source} requires notes:read.`);
    }

    for (const queryError of validateViewQuery(view.query)) {
      errors.push(`${label}: ${queryError}`);
    }
    if (
      view.query?.groupBy === 'folderId' &&
      !value.permissions.includes('workspace:read')
    ) {
      errors.push(`${label}: grouping by folderId requires workspace:read.`);
    }

    if (view.slots && !isRecord(view.slots)) {
      errors.push(`${label}: view slots must be an object.`);
    }
    if (view.actions) {
      if (!uniqueStrings(view.actions)) {
        errors.push(`${label}: view actions must be unique strings.`);
      }
      for (const action of view.actions ?? []) {
        if (!isViewActionId(action)) {
          errors.push(`${label}: unknown view action ${action}.`);
        }
      }
      if (
        view.actions.length > 0 &&
        !value.permissions.includes('notes:write')
      ) {
        errors.push(`${label}: view actions require notes:write.`);
      }
    }
  }
}
