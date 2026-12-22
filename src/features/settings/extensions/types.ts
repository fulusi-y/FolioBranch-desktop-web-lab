import type { WorkspaceDTO } from '../../../lib/gitkeep';

export interface ExtensionSettingsSectionProps {
  activeWorkspace: WorkspaceDTO | null;
  workspaces: WorkspaceDTO[];
}

export type CopyHandler = (key: string, value: string, label: string) => void;
