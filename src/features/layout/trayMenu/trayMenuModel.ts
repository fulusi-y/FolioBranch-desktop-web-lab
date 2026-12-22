import type { ComponentType } from 'react';

export interface TrayMenuState {
  widgetEnabled: boolean;
  mainVisible: boolean;
}

export const MENU_WINDOW_WIDTH = 288;
export const MENU_WINDOW_PADDING = 10;
export const MENU_OPEN_EVENT = 'foliobranch:tray-menu-open';

export type MenuIcon = ComponentType<{ className?: string; strokeWidth?: number }>;

export const itemBaseClass =
  'group flex h-[34px] w-full items-center gap-2.5 rounded-[10px] px-2.5 text-left text-xs transition-colors duration-100 focus:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-[color-mix(in_srgb,var(--color-text)_14%,transparent)]';

export const MENU_ITEM_SELECTOR = '[role="menuitem"]:not([disabled]), [role="menuitemcheckbox"]:not([disabled])';
