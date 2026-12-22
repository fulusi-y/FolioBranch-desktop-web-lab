import type { WorkspaceShellDef } from './types';

const REGISTRY: WorkspaceShellDef[] = [];

export function registerWorkspaceShell(def: WorkspaceShellDef): void {
  const idx = REGISTRY.findIndex((item) => item.id === def.id);
  if (idx >= 0) {
    REGISTRY[idx] = def;
  } else {
    REGISTRY.push(def);
  }
}

export function listWorkspaceShells(): WorkspaceShellDef[] {
  return [...REGISTRY];
}

export function getWorkspaceShell(id: string): WorkspaceShellDef {
  return REGISTRY.find((item) => item.id === id) ?? REGISTRY[0];
}
