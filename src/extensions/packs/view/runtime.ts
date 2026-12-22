import {
  VIEW_LAYOUTS,
  VIEW_SOURCES,
  isViewActionId,
  validateViewQuery,
  type ViewExtension,
} from '../../contracts/view';
import { listActiveExtensions } from '../../host/lifecycle';
import {
  replaceViewRuntime,
  type ViewRuntimeRecord,
} from './store';

const VIEW_ID = /^[a-z][a-z0-9-]*$/;

export interface ViewRuntimeReport {
  views: number;
  errors: string[];
}

/**
 * Projects enabled view extensions into the read-only view runtime. A view that
 * references an unknown layout/source, a malformed query, or a data source
 * without notes:read is skipped instead of reaching the page.
 */
export function syncViewRuntime(): ViewRuntimeReport {
  const records: ViewRuntimeRecord[] = [];
  const keys = new Set<string>();
  const errors: string[] = [];

  for (const extension of listActiveExtensions('view')) {
    const manifest = extension.manifest as ViewExtension;
    for (const view of manifest.views ?? []) {
      const label = `${manifest.id}/${view.id || '?'}`;
      if (!VIEW_ID.test(view.id)) {
        errors.push(`${label}: 视图 id 不合法。`);
        continue;
      }
      if (!VIEW_LAYOUTS.includes(view.layout)) {
        errors.push(`${label}: 未知布局 ${view.layout}。`);
        continue;
      }
      if (!VIEW_SOURCES.includes(view.source)) {
        errors.push(`${label}: 未知数据源 ${view.source}。`);
        continue;
      }
      if (
        view.source !== 'custom' &&
        !manifest.permissions.includes('notes:read')
      ) {
        errors.push(`${label}: 读取 ${view.source} 需要 notes:read。`);
        continue;
      }
      const queryErrors = validateViewQuery(view.query);
      if (queryErrors.length > 0) {
        errors.push(`${label}: ${queryErrors.join(' ')}`);
        continue;
      }
      if (
        view.query?.groupBy === 'folderId' &&
        !manifest.permissions.includes('workspace:read')
      ) {
        errors.push(`${label}: 按文件夹分组需要 workspace:read。`);
        continue;
      }
      if (
        view.actions?.some((action) => !isViewActionId(action)) ||
        (view.actions?.length &&
          !manifest.permissions.includes('notes:write'))
      ) {
        errors.push(`${label}: 视图动作需要 notes:write 且必须是已知动作。`);
        continue;
      }

      const key = `${manifest.id}:${view.id}`;
      if (keys.has(key)) {
        errors.push(`${label}: 视图 key 冲突。`);
        continue;
      }
      keys.add(key);
      records.push({
        key,
        view,
        extensionId: manifest.id,
        extensionName: manifest.preview.label ?? manifest.name,
      });
    }
  }

  replaceViewRuntime(records);
  return { views: records.length, errors };
}
