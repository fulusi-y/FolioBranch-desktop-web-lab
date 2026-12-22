import {
  useIconPackPref,
  useRailLabelsPref,
  useThemeMode,
  useWorkspaceShellPref,
} from '../../../hooks/usePrefs';
import { listIconPacks } from '../../../registries/iconPacks';
import { listWorkspaceShells } from '../../../registries/workspaceShells';

export function useWorkbenchCustomizer() {
  const [iconPack, setIconPack] = useIconPackPref();
  const [showRailLabels, setShowRailLabels] = useRailLabelsPref();
  const [shellId, setShellId] = useWorkspaceShellPref();
  const { mode, setMode } = useThemeMode();

  const iconPacks = listIconPacks();
  const shells = listWorkspaceShells();

  return {
    iconPack,
    setIconPack,
    showRailLabels,
    setShowRailLabels,
    shellId,
    setShellId,
    mode,
    setMode,
    iconPacks,
    shells,
  };
}

export type WorkbenchCustomizerState = ReturnType<typeof useWorkbenchCustomizer>;
