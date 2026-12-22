import type { WorkspaceDTO } from '../../../lib/gitkeep';

export interface WorkspaceSwitcherProps {
  variant: 'bar' | 'rail' | 'sidebar';
  activeWorkspace: WorkspaceDTO | null;
  workspaces: WorkspaceDTO[];
  onSwitchWorkspace: (workspaceId: string) => Promise<void>;
  onOpenWorkspaceSettings: () => void;
  onOpenWorkspaceCreator: () => void;
  className?: string;
}

export interface WorkspaceMenuPosition {
  top: number;
  left: number;
  width: number;
}

export const WORKSPACE_MENU_WIDTH = 264;
export const WORKSPACE_MENU_ESTIMATED_HEIGHT = 336;

export function computeWorkspaceMenuPosition(
  rect: DOMRect,
  variant: WorkspaceSwitcherProps['variant'],
  viewportWidth: number,
  viewportHeight: number,
): WorkspaceMenuPosition {
  const width = Math.min(WORKSPACE_MENU_WIDTH, Math.max(220, viewportWidth - 16));

  let left = rect.left;
  let top = rect.bottom + 6;
  if (variant === 'rail') {
    left = rect.right + 8;
    if (left + width > viewportWidth - 8) {
      left = Math.max(8, rect.left - width - 8);
    }
    top = rect.top;
  }
  left = Math.max(8, Math.min(left, viewportWidth - width - 8));
  if (top + WORKSPACE_MENU_ESTIMATED_HEIGHT > viewportHeight - 8) {
    top = Math.max(8, viewportHeight - WORKSPACE_MENU_ESTIMATED_HEIGHT - 8);
  }
  return { top, left, width };
}
