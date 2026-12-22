import {
  isAILocalHandler,
  type AIExtension,
} from '../../contracts/ai';
import { listActiveExtensions } from '../../host/lifecycle';
import {
  replaceAIRuntime,
  type AIActionRecord,
} from './store';

export interface AIRuntimeReport {
  actions: number;
  providers: number;
  tools: number;
  agents: number;
  errors: string[];
}

/**
 * Projects enabled AI packs into the local action runtime. Provider-backed
 * actions stay declared in the manifest for the future Pi adapter; the UI only
 * exposes actions that have a local handler today.
 */
export function syncAIRuntime(): AIRuntimeReport {
  const actions: AIActionRecord[] = [];
  const keys = new Set<string>();
  const errors: string[] = [];
  let providers = 0;
  let tools = 0;
  let agents = 0;

  for (const extension of listActiveExtensions('ai')) {
    const manifest = extension.manifest as AIExtension;
    providers += manifest.providers?.length ?? 0;
    tools += manifest.tools?.length ?? 0;
    agents += manifest.agents?.length ?? 0;

    for (const action of manifest.actions ?? []) {
      const label = `${manifest.id}/${action.id || '?'}`;
      if (!action.id || !action.label) {
        errors.push(`${label}: AI 动作缺少 id 或 label。`);
        continue;
      }
      if (!manifest.permissions.includes('notes:read')) {
        errors.push(`${label}: AI 动作需要 notes:read。`);
        continue;
      }
      if (!action.handler) {
        errors.push(`${label}: 当前仅执行本地 handler，模型 provider 尚未接入。`);
        continue;
      }
      if (!isAILocalHandler(action.handler)) {
        errors.push(`${label}: 未知本地 handler ${action.handler}。`);
        continue;
      }
      if (!action.scope.includes('note')) {
        errors.push(`${label}: 当前仅支持 note scope。`);
        continue;
      }
      const key = `${manifest.id}:${action.id}`;
      if (keys.has(key)) {
        errors.push(`${label}: 动作 key 冲突。`);
        continue;
      }
      keys.add(key);
      actions.push({
        key,
        action,
        extensionId: manifest.id,
        extensionName: manifest.preview.label ?? manifest.name,
        canWrite: manifest.permissions.includes('notes:write'),
      });
    }
  }

  replaceAIRuntime(actions);
  return {
    actions: actions.length,
    providers,
    tools,
    agents,
    errors,
  };
}
