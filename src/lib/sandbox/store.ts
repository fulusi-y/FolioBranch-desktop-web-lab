import { buildSeedState } from './seed';
import type { SandboxState, SandboxWorkspaceData } from './types';

const SANDBOX_STORAGE_KEY = 'foliobranch.sandbox.v1';
let memoryFallbackState: SandboxState | null = null;

export function loadState(): SandboxState {
  try {
    const raw = localStorage.getItem(SANDBOX_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SandboxState;
      if (parsed && parsed.version === 1 && Array.isArray(parsed.workspaces) && parsed.workspaces.length > 0) {
        return parsed;
      }
    }
  } catch {
    if (memoryFallbackState) return memoryFallbackState;
  }
  const seeded = buildSeedState();
  saveState(seeded);
  return seeded;
}

export function saveState(state: SandboxState): void {
  memoryFallbackState = state;
  try {
    localStorage.setItem(SANDBOX_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function activeWs(state: SandboxState): SandboxWorkspaceData {
  return state.workspaces.find((w) => w.id === state.activeWorkspaceId) || state.workspaces[0];
}
