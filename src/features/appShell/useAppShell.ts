import { useCallback, useEffect, useState } from 'react';
import { listen } from '@tauri-apps/api/event';
import {
  dispatchDataChanged,
  EVT_OPEN_SETTINGS,
  useThemeMode,
  type SettingsSection,
} from '../../hooks/usePrefs';
import { useWorkspaceController } from '../../hooks/useWorkspaceController';
import { isDesktopShell, isTauriRuntime } from '../../lib/runtimeEngine';
import { getWorkspaceShell } from '../../registries/workspaceShells';

export function useAppShell() {
  const { isDark } = useThemeMode();
  const ws = useWorkspaceController();
  const [workspaceCreatorRequest, setWorkspaceCreatorRequest] = useState(0);
  const [settingsDialogOpen, setSettingsDialogOpen] = useState(false);

  const activeShellDef = getWorkspaceShell(ws.shellId);
  const ShellComponent = activeShellDef.Component;
  const caps = activeShellDef.capabilities;
  const desktopShell = isDesktopShell();

  const openSettingsDialog = useCallback(
    (section?: SettingsSection) => {
      if (section) ws.setSettingsSection(section);
      if (ws.layout.activeTab === 'settings') return;
      setSettingsDialogOpen(true);
    },
    [ws.layout.activeTab, ws.setSettingsSection],
  );
  const closeSettingsDialog = useCallback(() => setSettingsDialogOpen(false), []);
  const openSettingsAsPage = useCallback(() => {
    setSettingsDialogOpen(false);
    ws.selectSpace('settings');
  }, [ws.selectSpace]);

  const openAccountSettings = useCallback(
    () => openSettingsDialog('account'),
    [openSettingsDialog],
  );
  const editableWorkspace =
    ws.workspaces.find((workspace) => workspace.kind === 'personal') ??
    ws.workspaces.find((workspace) => workspace.kind !== 'sample') ??
    null;
  const openWorkspaceSettings = useCallback(
    () => openSettingsDialog('general'),
    [openSettingsDialog],
  );
  const openWorkspaceCreator = useCallback(() => {
    openSettingsDialog('general');
    setWorkspaceCreatorRequest((value) => value + 1);
  }, [openSettingsDialog]);
  const switchToEditableWorkspace = () => {
    if (editableWorkspace) void ws.switchWorkspace(editableWorkspace.id);
    else openWorkspaceSettings();
  };
  const resetWorkspaceCreatorRequest = () => setWorkspaceCreatorRequest(0);

  // Global Cmd/Ctrl+, shortcut toggles the floating Settings Dialog (unless on Welcome screen).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === ',' && !e.altKey && !e.shiftKey) {
        if (ws.welcomeOpen) return;
        e.preventDefault();
        if (ws.layout.activeTab === 'settings') return;
        setSettingsDialogOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ws.layout.activeTab, ws.welcomeOpen]);

  // Route dispatchOpenSettings(section) calls into the floating dialog (or switch section on standalone page).
  useEffect(() => {
    const handler = (e: Event) => {
      const sec = (e as CustomEvent<{ section?: SettingsSection }>).detail?.section ?? 'general';
      openSettingsDialog(sec);
    };
    window.addEventListener(EVT_OPEN_SETTINGS, handler);
    return () => window.removeEventListener(EVT_OPEN_SETTINGS, handler);
  }, [openSettingsDialog]);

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
      openSettingsDialog('general');
    }
  }, [openSettingsDialog, ws.openQuickCapture, ws.selectSpace]);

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
    settingsDialogOpen,
    openSettingsDialog,
    closeSettingsDialog,
    openSettingsAsPage,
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
