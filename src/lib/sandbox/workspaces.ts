import type { WorkspaceDTO, WorkspacesResponse } from '../gitkeep';
import type { SandboxState } from './types';

export function buildWorkspacesResponse(state: SandboxState): WorkspacesResponse {
  const list: WorkspaceDTO[] = state.workspaces.map((ws) => {
    const activeNotes = ws.notes.filter((n) => !n.deletedAt);
    return {
      id: ws.id,
      name: ws.name,
      kind: ws.kind,
      relativePath: `browser-sandbox/${ws.id}`,
      dbRelativePath: 'browser://localStorage/foliobranch.sandbox.v1',
      description: ws.description,
      createdAt: ws.createdAt,
      isActive: ws.id === state.activeWorkspaceId,
      stats: {
        noteCount: activeNotes.filter((n) => n.type === 'note').length,
        memoCount: activeNotes.filter((n) => n.type === 'memo').length,
        folderCount: ws.folders.filter((f) => !f.deletedAt).length,
      },
    };
  });
  return {
    activeWorkspace: list.find((w) => w.isActive) || list[0],
    workspaces: list,
  };
}
