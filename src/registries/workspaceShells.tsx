import { LayoutPanelTop, PanelLeft } from 'lucide-react';
import { BrowserTabsShell } from './workspaceShells/BrowserTabsShell';
import { EditorialSidebarShell } from './workspaceShells/EditorialSidebarShell';
import { registerWorkspaceShell } from './workspaceShells/registry';

export {
  getWorkspaceShell,
  listWorkspaceShells,
  registerWorkspaceShell,
} from './workspaceShells/registry';
export type {
  WorkspaceShellCapabilities,
  WorkspaceShellDef,
  WorkspaceShellProps,
} from './workspaceShells/types';

registerWorkspaceShell({
  id: 'tabs',
  label: '顶部标签',
  shortTag: '浏览器式',
  hint: '无常驻侧栏，所有页面以多标签随开随关，视野更开阔。',
  icon: LayoutPanelTop,
  capabilities: {
    hasGlobalSidebar: false,
    todayIsLaunchpad: true,
    notesHasInlineFolders: true,
  },
  Component: BrowserTabsShell,
});

registerWorkspaceShell({
  id: 'sidebar',
  label: '左侧栏',
  shortTag: '固定竖轨',
  hint: '固定左侧导航与目录树，多笔记来回切换更高效。',
  icon: PanelLeft,
  capabilities: {
    hasGlobalSidebar: true,
    todayIsLaunchpad: false,
    notesHasInlineFolders: false,
  },
  Component: EditorialSidebarShell,
});
