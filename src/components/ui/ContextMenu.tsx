import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../../lib/utils';

export interface ContextMenuItem {
  type?: 'item';
  id: string;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  shortcut?: string;
  danger?: boolean;
  disabled?: boolean;
  onSelect: () => void;
}

export interface ContextMenuSeparator {
  type: 'separator';
  id: string;
}

export type ContextMenuEntry = ContextMenuItem | ContextMenuSeparator;

interface ContextMenuProps {
  x: number;
  y: number;
  items: ContextMenuEntry[];
  onClose: () => void;
  ariaLabel?: string;
}

const VIEWPORT_PADDING = 8;

/**
 * Theme-aware floating context menu rendered in a portal. Used by the tab bar
 * and tab switcher for browser/IDE-grade right-click actions.
 */
export const ContextMenu: React.FC<ContextMenuProps> = ({
  x,
  y,
  items,
  onClose,
  ariaLabel = '上下文菜单',
}) => {
  const menuRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ x, y });
  const [ready, setReady] = useState(false);

  useLayoutEffect(() => {
    setReady(false);
    const rect = menuRef.current?.getBoundingClientRect();
    if (!rect) return;
    const maxX = Math.max(VIEWPORT_PADDING, window.innerWidth - rect.width - VIEWPORT_PADDING);
    const maxY = Math.max(VIEWPORT_PADDING, window.innerHeight - rect.height - VIEWPORT_PADDING);
    setPosition({
      x: Math.max(VIEWPORT_PADDING, Math.min(x, maxX)),
      y: Math.max(VIEWPORT_PADDING, Math.min(y, maxY)),
    });
    setReady(true);
  }, [x, y]);

  useEffect(() => {
    menuRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose();
      }
    };
    const onContextMenu = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose();
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onClose();
        return;
      }
      if (event.key === 'Tab') {
        onClose();
        return;
      }
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp' && event.key !== 'Home' && event.key !== 'End') {
        return;
      }
      const buttons = Array.from(
        menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not([disabled])') ?? []
      );
      if (buttons.length === 0) return;
      event.preventDefault();
      const currentIndex = buttons.findIndex((button) => button === document.activeElement);
      let nextIndex = currentIndex;
      if (event.key === 'ArrowDown') nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % buttons.length;
      if (event.key === 'ArrowUp') nextIndex = currentIndex <= 0 ? buttons.length - 1 : currentIndex - 1;
      if (event.key === 'Home') nextIndex = 0;
      if (event.key === 'End') nextIndex = buttons.length - 1;
      buttons[nextIndex]?.focus();
    };
    const close = () => onClose();

    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('contextmenu', onContextMenu, true);
    document.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('resize', close);
    window.addEventListener('blur', close);
    document.addEventListener('scroll', close, true);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('contextmenu', onContextMenu, true);
      document.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('resize', close);
      window.removeEventListener('blur', close);
      document.removeEventListener('scroll', close, true);
    };
  }, [onClose]);

  return createPortal(
    <div
      ref={menuRef}
      role="menu"
      aria-label={ariaLabel}
      tabIndex={-1}
      style={{ left: position.x, top: position.y, visibility: ready ? 'visible' : 'hidden' }}
      className="fixed z-[70] min-w-[188px] max-w-[268px] overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-1.5 text-[var(--color-text)] shadow-2xl outline-none"
    >
      {items.map((entry) => {
        if (entry.type === 'separator') {
          return (
            <div
              key={entry.id}
              role="separator"
              className="my-1 h-px bg-[var(--color-border-subtle)]"
            />
          );
        }
        const Icon = entry.icon;
        const danger = Boolean(entry.danger);
        return (
          <button
            key={entry.id}
            type="button"
            role="menuitem"
            disabled={entry.disabled}
            onClick={() => {
              if (entry.disabled) return;
              entry.onSelect();
              onClose();
            }}
            className={cn(
              'flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors focus:outline-none',
              entry.disabled
                ? 'cursor-default text-[var(--color-text-faint)] opacity-60'
                : danger
                  ? 'text-[color-mix(in_srgb,var(--color-danger)_85%,transparent)] hover:bg-[color-mix(in_srgb,var(--color-danger)_10%,transparent)] hover:text-[var(--color-danger)] focus-visible:bg-[color-mix(in_srgb,var(--color-danger)_10%,transparent)] focus-visible:text-[var(--color-danger)]'
                  : 'text-[var(--color-text)] hover:bg-[var(--color-border-subtle)]/70 focus-visible:bg-[var(--color-border-subtle)]/70 dark:hover:bg-[var(--color-surface-subtle)] dark:focus-visible:bg-[var(--color-surface-subtle)]'
            )}
          >
            {Icon ? (
              <Icon
                className={cn(
                  'h-3.5 w-3.5 shrink-0',
                  danger ? 'text-current' : 'text-[var(--color-text-muted)]',
                  entry.disabled && 'opacity-60'
                )}
              />
            ) : (
              <span className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            )}
            <span className="min-w-0 flex-1 truncate">{entry.label}</span>
            {entry.shortcut ? (
              <span className="ml-auto shrink-0 font-mono text-2xs text-[var(--color-text-faint)]">
                {entry.shortcut}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>,
    document.body
  );
};
