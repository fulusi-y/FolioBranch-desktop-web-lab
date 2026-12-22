import type { AIActionDefinition } from '../../contracts/ai';

export interface AIActionRecord {
  key: string;
  action: AIActionDefinition;
  extensionId: string;
  extensionName: string;
  canWrite: boolean;
}

const actions = new Map<string, AIActionRecord>();
const listeners = new Set<() => void>();
let aiVersion = 0;

function emit(): void {
  aiVersion += 1;
  for (const listener of listeners) listener();
}

export function replaceAIRuntime(next: AIActionRecord[]): void {
  actions.clear();
  for (const record of next) actions.set(record.key, record);
  emit();
}

export function listAIActions(): AIActionRecord[] {
  return [...actions.values()];
}

export function getAIAction(key: string): AIActionRecord | undefined {
  return actions.get(key);
}

export function subscribeAIRuntime(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getAIRuntimeVersion(): number {
  return aiVersion;
}
