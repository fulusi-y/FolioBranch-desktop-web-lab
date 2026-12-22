import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuthEntitlements } from '../../../hooks/useAuthEntitlements';
import type { WorkspaceDTO } from '../../../lib/gitkeep';
import { useRuntimeMode } from '../../../lib/runtimeEngine';
import {
  computeWorkspaceMenuPosition,
  type WorkspaceMenuPosition,
  type WorkspaceSwitcherProps,
} from './workspaceSwitcherModel';

export function useWorkspaceSwitcher({
  variant,
  activeWorkspace,
  onSwitchWorkspace,
  onOpenWorkspaceSettings,
  onOpenWorkspaceCreator,
}: WorkspaceSwitcherProps) {
  const { entitlements, guardProFeature } = useAuthEntitlements();
  const { isSandbox } = useRuntimeMode();
  const [open, setOpen] = useState(false);
  const [switchingId, setSwitchingId] = useState<string | null>(null);
  const [menuPos, setMenuPos] = useState<WorkspaceMenuPosition | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const activeName = activeWorkspace?.name ?? '工作区';
  const activeIsSample = activeWorkspace?.kind === 'sample';

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    setMenuPos(
      computeWorkspaceMenuPosition(
        trigger.getBoundingClientRect(),
        variant,
        window.innerWidth,
        window.innerHeight,
      ),
    );
  }, [variant]);

  useEffect(() => {
    if (!open) return undefined;
    updatePosition();
    const onDocDown = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener('mousedown', onDocDown);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('mousedown', onDocDown);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [open, updatePosition]);

  const handleSelectWorkspace = async (workspace: WorkspaceDTO) => {
    if (switchingId) return;
    if (workspace.id === activeWorkspace?.id) {
      setOpen(false);
      return;
    }
    setSwitchingId(workspace.id);
    try {
      await onSwitchWorkspace(workspace.id);
    } finally {
      setSwitchingId(null);
      setOpen(false);
    }
  };

  const handleCreateWorkspace = () => {
    setOpen(false);
    if (isSandbox) return;
    if (!guardProFeature('customWorkspaces')) return;
    onOpenWorkspaceCreator();
  };

  const handleManageWorkspaces = () => {
    setOpen(false);
    onOpenWorkspaceSettings();
  };

  return {
    entitlements,
    isSandbox,
    open,
    setOpen,
    switchingId,
    menuPos,
    triggerRef,
    menuRef,
    activeName,
    activeIsSample,
    handleSelectWorkspace,
    handleCreateWorkspace,
    handleManageWorkspaces,
  };
}

export type WorkspaceSwitcherState = ReturnType<typeof useWorkspaceSwitcher>;
