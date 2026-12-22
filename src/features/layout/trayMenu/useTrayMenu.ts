import { useCallback, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { useStoredThemeSync } from '../../../hooks/useStoredThemeSync';
import { getDesktopShellInfo } from '../../../lib/runtimeEngine';
import {
  MENU_ITEM_SELECTOR,
  MENU_OPEN_EVENT,
  MENU_WINDOW_PADDING,
  MENU_WINDOW_WIDTH,
  type TrayMenuState,
} from './trayMenuModel';

export function useTrayMenu() {
  const [state, setState] = useState<TrayMenuState>({ widgetEnabled: true, mainVisible: true });
  const cardRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const lastSizeRef = useRef('');
  useStoredThemeSync();

  const version = getDesktopShellInfo()?.version;
  const shortcut =
    typeof navigator !== 'undefined' && /Mac/i.test(navigator.userAgent)
      ? '⌘ ⇧ Space'
      : 'Ctrl ⇧ Space';

  const focusFirstItem = useCallback(() => {
    window.requestAnimationFrame(() => {
      const first = menuRef.current?.querySelector<HTMLButtonElement>(MENU_ITEM_SELECTOR);
      first?.focus({ preventScroll: true });
    });
  }, []);

  const refreshState = useCallback(async () => {
    try {
      const next = await invoke<TrayMenuState>('desktop_tray_menu_state');
      if (next && typeof next === 'object') {
        setState({
          widgetEnabled: Boolean(next.widgetEnabled),
          mainVisible: Boolean(next.mainVisible),
        });
      }
    } catch {
      // Browser preview / E2E: keep the default state.
    }
    focusFirstItem();
  }, [focusFirstItem]);

  useEffect(() => {
    void refreshState();
    const onOpen = () => {
      void refreshState();
    };
    const onFocus = () => {
      void refreshState();
    };
    window.addEventListener(MENU_OPEN_EVENT, onOpen);
    window.addEventListener('focus', onFocus);
    return () => {
      window.removeEventListener(MENU_OPEN_EVENT, onOpen);
      window.removeEventListener('focus', onFocus);
    };
  }, [refreshState]);

  // Report the rendered card height to Rust so the transparent window can be
  // sized exactly (no invisible click-blocking strips around the card).
  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    const report = () => {
      const rect = card.getBoundingClientRect();
      if (!rect.height) return;
      const height = Math.ceil(rect.height + MENU_WINDOW_PADDING * 2);
      const key = `${MENU_WINDOW_WIDTH}x${height}`;
      if (lastSizeRef.current === key) return;
      lastSizeRef.current = key;
      void invoke('desktop_tray_menu_resize', {
        width: MENU_WINDOW_WIDTH,
        height,
      }).catch(() => {});
    };
    report();
    const observer = new ResizeObserver(report);
    observer.observe(card);
    if (document.fonts?.ready) {
      void document.fonts.ready.then(report).catch(() => {});
    }
    return () => observer.disconnect();
  }, []);

  const runAction = useCallback((action: string) => {
    void invoke('desktop_tray_menu_action', { action }).catch(() => {});
  }, []);

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      void invoke('desktop_tray_menu_dismiss').catch(() => {});
      return;
    }
    if (
      event.key !== 'ArrowDown' &&
      event.key !== 'ArrowUp' &&
      event.key !== 'Home' &&
      event.key !== 'End'
    ) {
      return;
    }
    const buttons = Array.from(
      menuRef.current?.querySelectorAll<HTMLButtonElement>(MENU_ITEM_SELECTOR) ?? [],
    );
    if (buttons.length === 0) return;
    event.preventDefault();
    const currentIndex = buttons.findIndex((button) => button === document.activeElement);
    let nextIndex = currentIndex;
    if (event.key === 'ArrowDown') {
      nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % buttons.length;
    } else if (event.key === 'ArrowUp') {
      nextIndex = currentIndex <= 0 ? buttons.length - 1 : currentIndex - 1;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = buttons.length - 1;
    }
    buttons[nextIndex]?.focus();
  };

  return {
    state,
    cardRef,
    menuRef,
    version,
    shortcut,
    runAction,
    handleKeyDown,
  };
}

export type TrayMenuController = ReturnType<typeof useTrayMenu>;
