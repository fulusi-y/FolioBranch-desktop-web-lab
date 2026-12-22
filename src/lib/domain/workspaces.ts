export type IconPackId = 'duotone-craft' | 'editorial-line' | 'swiss-sharp' | 'soft-solid';

export interface AppStateDTO {
  isNewUser: boolean;
  onboardingCompletedAt: string | null;
  iconPack: IconPackId;
  showRailLabels: boolean;
}

export interface WorkspaceDTO {
  id: string;
  name: string;
  kind: 'sample' | 'personal' | 'custom';
  relativePath: string;
  dbRelativePath: string;
  description: string;
  createdAt: string;
  isActive: boolean;
  stats: {
    noteCount: number;
    memoCount: number;
    folderCount: number;
  };
}

export interface WorkspacesResponse {
  activeWorkspace: WorkspaceDTO;
  workspaces: WorkspaceDTO[];
}
