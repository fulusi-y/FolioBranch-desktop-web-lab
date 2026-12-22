import { useEffect, useState } from 'react';
import { listen } from '@tauri-apps/api/event';
import { dispatchDataChanged, useThemeMode } from '../../hooks/usePrefs';
import { useWorkspaceController } from '../../hooks/useWorkspaceController';
import { isDesktopShell, isTauriRuntime } from '../../lib/runtimeEngine';
import { getWorkspaceShell } from '../../registries/workspaceShells';

export function useAppShell() {
  const { isDark } = useThemeMode();
  const ws = useWorkspaceController();
  const [workspaceCreatorRequest, setWorkspaceCreatorRequest] = useState(0);

  const activeShellDef = getWorkspaceShell(ws.shellId);
  const ShellComponent = activeShellDef.Component;
  const caps = activeShellDef.capabilities;
  const desktopShell = isDesktopShell();
  const openAccountSettings = () => {
    ws.setSettingsSection('account');
    ws.selectSpace('settings');
  };
  const editableWorkspace =
    ws.workspaces.find((workspace) => workspace.kind === 'personal') ??
    ws.workspaces.find((workspace) => workspace.kind !== 'sample') ??
    null;
  const openWorkspaceSettings = () => {
    ws.setSettingsSection('general');
    ws.selectSpace('settings');
  };
  const openWorkspaceCreator = () => {
    ws.setSettingsSection('general');
    ws.selectSpace('settings');
    setWorkspaceCreatorRequest((value) => value + 1);
  };
  const switchToEditableWorkspace = () => {
    if (editableWorkspace) void ws.switchWorkspace(editableWorkspace.id);
    else openWorkspaceSettings();
  };
  const resetWorkspaceCreatorRequest = () => setWorkspaceCreatorRequest(0);

  // Desktop shell global shortcut (Ctrl/Cmd+Shift+Space) dispatches this event
  // after bringing the window to front, so users can capture a memo instantly.
  useEffect(() => {
    window.addEventListener('foliobranch:quick-capture', ws.openQuickCapture);
    return () => window.removeEventListener('foliobranch:quick-capture', ws.openQuickCapture);
  }, [ws.openQuickCapture]);

  // Cold-start action coming from Windows Jump List / tray deep-link args,
  // injected by Rust before the page script runs.
  useEffect(() => {
    const holder = window as Window & { __FOLIOBRANCH_START_ACTION__?: string };
    const action = holder.__FOLIOBRANCH_START_ACTION__;
    if (!action) return;
    delete holder.__FOLIOBRANCH_START_ACTION__;
    if (action === 'quick-capture') {
      ws.openQuickCapture();
    } else if (action === 'today') {
      ws.selectSpace('today');
    } else if (action === 'settings') {
      ws.setSettingsSection('general');
      ws.selectSpace('settings');
    }
  }, [ws.openQuickCapture, ws.selectSpace, ws.setSettingsSection]);

  // The floating desktop memo widget creates memos through the same Rust
  // core; listen for its broadcast so the main window refreshes immediately.
  useEffect(() => {
    if (!isTauriRuntime()) return;
    let disposed = false;
    let unlisten: (() => void) | undefined;
    void listen('foliobranch:data-changed', () => {
      dispatchDataChanged();
    })
      .then((fn) => {
        if (disposed) fn();
        else unlisten = fn;
      })
      .catch(() => {});
    return () => {
      disposed = true;
      unlisten?.();
    };
  }, []);

  return {
    isDark,
    ws,
    workspaceCreatorRequest,
    resetWorkspaceCreatorRequest,
    ShellComponent,
    caps,
    desktopShell,
    editableWorkspace,
    openAccountSettings,
    openWorkspaceSettings,
    openWorkspaceCreator,
    switchToEditableWorkspace,
  };
}

export type AppShellState = ReturnType<typeof useAppShell>;
