const BUILTIN_STATE_KEY = 'gitkeep.extensionBuiltinState.v1';

function readState(): Record<string, boolean> {
  if (typeof localStorage === 'undefined') return {};
  try {
    const raw = localStorage.getItem(BUILTIN_STATE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }
    const next: Record<string, boolean> = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (typeof value === 'boolean') next[key] = value;
    }
    return next;
  } catch {
    return {};
  }
}

function writeState(state: Record<string, boolean>): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(BUILTIN_STATE_KEY, JSON.stringify(state));
  } catch {
    // Persistence failure must not break the current session.
  }
}

export function isBuiltinEnabled(id: string, fallback = true): boolean {
  const value = readState()[id];
  return typeof value === 'boolean' ? value : fallback;
}

export function setBuiltinEnabled(id: string, enabled: boolean): void {
  const state = readState();
  state[id] = enabled;
  writeState(state);
}

export function getBuiltinStateStorageKey(): string {
  return BUILTIN_STATE_KEY;
}
