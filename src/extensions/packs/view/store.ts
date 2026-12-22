import type { ViewDefinition, ViewSource } from '../../contracts/view';

export interface ViewRuntimeRecord {
  key: string;
  view: ViewDefinition;
  extensionId: string;
  extensionName: string;
}

const views = new Map<string, ViewRuntimeRecord>();
const listeners = new Set<() => void>();
let viewVersion = 0;

function emit(): void {
  viewVersion += 1;
  for (const listener of listeners) listener();
}

export function replaceViewRuntime(next: ViewRuntimeRecord[]): void {
  views.clear();
  for (const record of next) views.set(record.key, record);
  emit();
}

export function listViews(source?: ViewSource): ViewRuntimeRecord[] {
  const all = [...views.values()];
  return source ? all.filter((record) => record.view.source === source) : all;
}

export function getView(key: string): ViewRuntimeRecord | undefined {
  return views.get(key);
}

export function subscribeViewRuntime(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getViewRuntimeVersion(): number {
  return viewVersion;
}
