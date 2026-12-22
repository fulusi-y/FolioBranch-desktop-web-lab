import type { WorkspaceDTO } from '../../lib/gitkeep';
import type { DocumentSaveState } from '../useMarkdownDocument';

export interface DocumentTabSaveEntry {
  state: DocumentSaveState;
  error: string | null;
}

export interface WorkspaceSwitchResult {
  activeWorkspace: WorkspaceDTO;
  workspaces: WorkspaceDTO[];
}
