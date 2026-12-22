import React from 'react';
import {
  Clock,
  Eye,
  EyeOff,
  FolderOpen,
  LayoutPanelTop,
  Power,
  SlidersHorizontal,
  StickyNote,
} from 'lucide-react';
import { TrayMenuHeader } from './trayMenu/TrayMenuHeader';
import {
  TrayMenuButton,
  TrayMenuCheck,
  TrayMenuDivider,
} from './trayMenu/TrayMenuPrimitives';
import { useTrayMenu } from './trayMenu/useTrayMenu';

/**
 * Custom themed replacement for the native OS tray context menu. Rendered in
 * the transparent `tray-menu` popup window; Rust positions the window next to
 * the tray icon and hides it on focus loss.
 */
export const TrayMenu: React.FC = () => {
  const tray = useTrayMenu();
  const { state, cardRef, menuRef, version, shortcut, runAction, handleKeyDown } = tray;

  return (
    <div
      onKeyDown={handleKeyDown}
      className="flex h-screen w-screen items-start justify-start overflow-hidden bg-transparent p-2.5"
    >
      <div
        ref={cardRef}
        data-testid="tray-menu-card"
        className="w-full overflow-hidden rounded-[18px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] shadow-md"
      >
        <TrayMenuHeader version={version} />

        <div
          ref={menuRef}
          role="menu"
          aria-label="FolioBranch 快捷菜单"
          className="p-1.5 outline-none"
        >
          <TrayMenuButton
            icon={StickyNote}
            label="新建小记"
            iconClassName="text-[var(--color-highlight-strong)] group-hover:text-[var(--color-highlight-strong)] group-focus:text-[var(--color-highlight-strong)]"
            onClick={() => runAction('quick-capture')}
            trailing={
              <span className="ml-auto shrink-0 font-mono text-2xs text-[var(--color-text-faint)]">
                {shortcut}
              </span>
            }
          />
          <TrayMenuButton icon={Clock} label="打开今日" onClick={() => runAction('open-today')} />
          <TrayMenuButton
            icon={SlidersHorizontal}
            label="打开设置"
            onClick={() => runAction('open-settings')}
          />
          <TrayMenuDivider />
          <TrayMenuButton
            icon={LayoutPanelTop}
            label="桌面小记挂件"
            checked={state.widgetEnabled}
            onClick={() => runAction('toggle-widget')}
            trailing={<TrayMenuCheck checked={state.widgetEnabled} />}
          />
          <TrayMenuButton
            icon={state.mainVisible ? EyeOff : Eye}
            label={state.mainVisible ? '隐藏主窗口' : '显示主窗口'}
            onClick={() => runAction('toggle-main')}
          />
          <TrayMenuButton
            icon={FolderOpen}
            label="打开数据目录"
            onClick={() => runAction('open-data')}
          />
          <TrayMenuDivider />
          <TrayMenuButton
            icon={Power}
            label="退出 FolioBranch"
            danger
            onClick={() => runAction('quit')}
          />
        </div>
      </div>
    </div>
  );
};
