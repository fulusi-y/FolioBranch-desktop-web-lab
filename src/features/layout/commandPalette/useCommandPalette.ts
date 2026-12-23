import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { useAppearance } from '../../../appearance';
import { useAuthEntitlements } from '../../../hooks/useAuthEntitlements';
import { useThemeMode, useWorkspaceShellPref } from '../../../hooks/usePrefs';
import {
  getCommandsVersion,
  subscribeCommands,
} from '../../../lib/commands';
import { buildCommandPaletteItems } from './commandPaletteItems';
import { tokenizeForHighlight } from './commandPaletteSearch';
import type {
  CommandPaletteProps,
  PaletteItem,
  PaletteScope,
} from './commandPaletteTypes';

export function useCommandPalette({
  open,
  notes,
  archivedNotes,
  labels,
  workspaces,
  activeWorkspaceId,
  onSwitchWorkspace,
  onClose,
  onOpenNote,
  onOpenMemo,
  onOpenLabelFilter,
  onCreateDraftNote,
  onOpenQuickCapture,
  onSwitchSpace,
  onOpenWelcome,
  onOpenAccountSettings,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<PaletteScope>('all');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const { chrome } = useAppearance();
  const isEditorial = chrome === 'editorial';
  const { isDark, toggleQuick } = useThemeMode();
  const [shellId, setShellId] = useWorkspaceShellPref();
  const { entitlements } = useAuthEntitlements();
  const commandsVersion = useSyncExternalStore(
    subscribeCommands,
    getCommandsVersion,
    getCommandsVersion,
  );

  useEffect(() => {
    if (open) {
      setQuery('');
      setScope('all');
      setSelectedIdx(0);
    }
  }, [open]);

  const items = useMemo<PaletteItem[]>(
    () =>
      buildCommandPaletteItems({
        query,
        scope,
        notes,
        archivedNotes,
        labels,
        isDark,
        toggleQuick,
        shellId,
        setShellId,
        onClose,
        onCreateDraftNote,
        onOpenQuickCapture,
        onSwitchSpace,
        onOpenWelcome,
        onOpenAccountSettings,
        isPro: entitlements.isPro,
        licenseLabel: entitlements.licenseLabel,
        workspaces,
        activeWorkspaceId,
        onSwitchWorkspace,
        onOpenNote,
        onOpenMemo,
        onOpenLabelFilter,
      }),
    [
      query,
      scope,
      notes,
      archivedNotes,
      labels,
      workspaces,
      activeWorkspaceId,
      onSwitchWorkspace,
      isDark,
      shellId,
      setShellId,
      onClose,
      onCreateDraftNote,
      onOpenQuickCapture,
      onSwitchSpace,
      toggleQuick,
      onOpenMemo,
      onOpenNote,
      onOpenLabelFilter,
      onOpenWelcome,
      entitlements.isPro,
      entitlements.licenseLabel,
      onOpenAccountSettings,
      commandsVersion,
    ],
  );

  const searchTokens = useMemo(() => tokenizeForHighlight(query), [query]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query, scope]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.isComposing) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIdx((i) => (items.length ? (i + 1) % items.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIdx((i) => (items.length ? (i - 1 + items.length) % items.length : 0));
      } else if (e.key === 'Enter' && items[selectedIdx]) {
        e.preventDefault();
        items[selectedIdx].onSelect();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, items, selectedIdx, onClose]);

  return {
    isEditorial,
    query,
    setQuery,
    scope,
    setScope,
    searchTokens,
    selectedIdx,
    setSelectedIdx,
    items,
    onClose,
  };
}

export type CommandPaletteState = ReturnType<typeof useCommandPalette>;
