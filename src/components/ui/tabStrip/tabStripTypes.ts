import type React from 'react';
import type {
  ClosableSpaceView,
  MainNavView,
  WorkspaceTabMeta,
} from '../../../hooks/usePrefs';

export interface WorkspaceTabStripProps {
  activeTab: string;
  showPinnedToday?: boolean;
  openSpaceTabs?: ClosableSpaceView[];
  docTabs: WorkspaceTabMeta[];
  dirtyMap: Record<string, boolean>;
  counts?: Partial<Record<ClosableSpaceView, number | null>>;
  fadeBgClass?: string;
  onSelectSpace?: (space: MainNavView) => void;
  onCloseSpaceTab?: (space: ClosableSpaceView) => void;
  onActivateDocTab: (tabKey: string) => void;
  onCloseDocTab: (tabKey: string) => void;
  onCloseOtherDocTabs?: (keepTabKey: string) => void;
  onCloseDocTabsToRight?: (anchorTabKey: string) => void;
  onCloseAllDocTabs?: () => void;
  onRenameDocTab: (tabKey: string, nextTitle: string) => void;
  trailingSlot?: React.ReactNode;
}

export type TabMenuState =
  | { kind: 'doc'; key: string; label: string; x: number; y: number }
  | { kind: 'space'; key: ClosableSpaceView; label: string; x: number; y: number };

export interface TabStripScrollState {
  left: boolean;
  right: boolean;
  overflowing: boolean;
}
