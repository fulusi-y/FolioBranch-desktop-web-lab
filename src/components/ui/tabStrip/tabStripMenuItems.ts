import { Pencil, X } from 'lucide-react';
import type { ClosableSpaceView, WorkspaceTabMeta } from '../../../hooks/usePrefs';
import type { ContextMenuEntry } from '../ContextMenu';
import type { TabMenuState } from './tabStripTypes';

interface BuildTabStripMenuItemsOptions {
  menuState: TabMenuState | null;
  renamingKey: string | null;
  docTabs: WorkspaceTabMeta[];
  openSpaceTabs: ClosableSpaceView[];
  onStartRename: (tabKey: string) => void;
  onCloseDocTab: (tabKey: string) => void;
  onCloseOtherDocTabs?: (keepTabKey: string) => void;
  onCloseDocTabsToRight?: (anchorTabKey: string) => void;
  onCloseAllDocTabs?: () => void;
  onCloseSpaceTab?: (space: ClosableSpaceView) => void;
}

export function buildTabStripMenuItems({
  menuState,
  renamingKey,
  docTabs,
  openSpaceTabs,
  onStartRename,
  onCloseDocTab,
  onCloseOtherDocTabs,
  onCloseDocTabsToRight,
  onCloseAllDocTabs,
  onCloseSpaceTab,
}: BuildTabStripMenuItemsOptions): ContextMenuEntry[] {
  if (!menuState) return [];
  if (menuState.kind === 'doc') {
    const index = docTabs.findIndex((tab) => tab.key === menuState.key);
    if (index === -1) return [];
    return [
      {
        id: 'rename',
        label: '重命名',
        icon: Pencil,
        disabled: renamingKey === menuState.key,
        onSelect: () => onStartRename(menuState.key),
      },
      {
        id: 'close',
        label: '关闭',
        icon: X,
        shortcut: '中键',
        onSelect: () => onCloseDocTab(menuState.key),
      },
      { type: 'separator', id: 'doc-sep' },
      {
        id: 'close-others',
        label: '关闭其他文档',
        disabled: !onCloseOtherDocTabs || docTabs.length <= 1,
        onSelect: () => onCloseOtherDocTabs?.(menuState.key),
      },
      {
        id: 'close-right',
        label: '关闭右侧文档',
        disabled: !onCloseDocTabsToRight || index >= docTabs.length - 1,
        onSelect: () => onCloseDocTabsToRight?.(menuState.key),
      },
      {
        id: 'close-all',
        label: '关闭全部文档',
        danger: true,
        disabled: !onCloseAllDocTabs,
        onSelect: () => onCloseAllDocTabs?.(),
      },
    ];
  }
  const targetSpace = menuState.key;
  const otherSpaces = openSpaceTabs.filter((space) => space !== targetSpace);
  return [
    {
      id: 'close-space',
      label: `关闭${menuState.label}`,
      icon: X,
      shortcut: '中键',
      disabled: !onCloseSpaceTab,
      onSelect: () => onCloseSpaceTab?.(targetSpace),
    },
    {
      id: 'close-other-spaces',
      label: '关闭其他视图',
      disabled: !onCloseSpaceTab || otherSpaces.length === 0,
      onSelect: () => {
        otherSpaces.forEach((space) => onCloseSpaceTab?.(space));
      },
    },
  ];
}
