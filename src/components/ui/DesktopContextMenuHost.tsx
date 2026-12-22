import React, { useEffect, useRef, useState } from 'react';
import { CheckSquare, Copy } from 'lucide-react';
import { isDesktopShell } from '../../lib/runtimeEngine';
import { ContextMenu, type ContextMenuEntry } from './ContextMenu';
import {
  copyPlainText,
  selectElementContents,
} from './desktopContextMenu/clipboardActions';
import {
  MOD,
  findTextControl,
  isTextControlEditable,
  readSelection,
  resolveSnapshot,
  type SelectionSnapshot,
  type TextSelectionMemory,
} from './desktopContextMenu/selectionModel';
import { buildTextContextMenuItems } from './desktopContextMenu/textContextMenuItems';

interface MenuState {
  x: number;
  y: number;
  items: ContextMenuEntry[];
  ariaLabel: string;
}

/**
 * Desktop-only context menu host.
 *
 * The native WebView2 browser menu (Refresh / Save as / Print / Inspect) has
 * no place in a desktop writing app. Components such as the tab strip and the
 * Markdown editor render their own menus and call `preventDefault()`; this host
 * catches every remaining right-click and replaces it with a themed text
 * editing / copy menu or suppresses it entirely. Website/browser builds keep
 * the browser's native menu.
 */
export const DesktopContextMenuHost: React.FC = () => {
  const [menu, setMenu] = useState<MenuState | null>(null);
  const rightDownRef = useRef<SelectionSnapshot | null>(null);
  const selectionMemoryRef = useRef<TextSelectionMemory | null>(null);

  useEffect(() => {
    if (!isDesktopShell()) return undefined;

    const onMouseDown = (event: MouseEvent) => {
      if (event.button !== 2) return;
      if (!(event.target instanceof Element)) return;
      const control = findTextControl(event.target);
      if (control) {
        rightDownRef.current = readSelection(control);
        selectionMemoryRef.current = null;
        return;
      }
      rightDownRef.current = null;
      const selection = window.getSelection();
      if (selection && !selection.isCollapsed && selection.toString().trim()) {
        const range = selection.getRangeAt(0).cloneRange();
        selectionMemoryRef.current = {
          text: selection.toString(),
          range,
          rects: Array.from(range.getClientRects()).map((rect) => ({
            left: rect.left,
            top: rect.top,
            right: rect.right,
            bottom: rect.bottom,
          })),
        };
      } else {
        selectionMemoryRef.current = null;
      }
    };

    const onContextMenu = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) {
        event.preventDefault();
        setMenu(null);
        return;
      }
      if (event.target.closest('[role="menu"]')) {
        event.preventDefault();
        return;
      }
      if (event.defaultPrevented) return;

      const control = findTextControl(event.target);
      if (control) {
        event.preventDefault();
        const snapshot = resolveSnapshot(control, rightDownRef.current);
        rightDownRef.current = null;
        selectionMemoryRef.current = null;
        const editable = isTextControlEditable(control);
        const items = buildTextContextMenuItems(snapshot, editable);
        setMenu({ x: event.clientX, y: event.clientY, items, ariaLabel: '文本编辑' });
        return;
      }

      event.preventDefault();
      rightDownRef.current = null;
      const liveSelection = window.getSelection();
      let selectedText =
        liveSelection && !liveSelection.isCollapsed ? liveSelection.toString() : '';
      const memory = selectionMemoryRef.current;
      selectionMemoryRef.current = null;
      if (!selectedText.trim() && memory) {
        const inside = memory.rects.some(
          (rect) =>
            event.clientX >= rect.left &&
            event.clientX <= rect.right &&
            event.clientY >= rect.top &&
            event.clientY <= rect.bottom,
        );
        if (inside) selectedText = memory.text;
      }
      if (selectedText.trim()) {
        setMenu({
          x: event.clientX,
          y: event.clientY,
          ariaLabel: '文本操作',
          items: [
            {
              id: 'copy-selection',
              label: '复制',
              icon: Copy,
              shortcut: `${MOD}+C`,
              onSelect: () => void copyPlainText(selectedText),
            },
          ],
        });
        return;
      }
      const readingRoot = event.target.closest('.gk-markdown');
      if (readingRoot) {
        setMenu({
          x: event.clientX,
          y: event.clientY,
          ariaLabel: '阅读操作',
          items: [
            {
              id: 'copy-reading-text',
              label: '复制全文',
              icon: Copy,
              onSelect: () =>
                void copyPlainText((readingRoot as HTMLElement).innerText || readingRoot.textContent || ''),
            },
            {
              id: 'select-reading-all',
              label: '全选',
              icon: CheckSquare,
              shortcut: `${MOD}+A`,
              onSelect: () => selectElementContents(readingRoot),
            },
          ],
        });
        return;
      }
      setMenu(null);
    };

    document.addEventListener('mousedown', onMouseDown, true);
    document.addEventListener('contextmenu', onContextMenu, false);
    return () => {
      document.removeEventListener('mousedown', onMouseDown, true);
      document.removeEventListener('contextmenu', onContextMenu, false);
    };
  }, []);

  if (!menu) return null;
  return (
    <ContextMenu
      x={menu.x}
      y={menu.y}
      items={menu.items}
      ariaLabel={menu.ariaLabel}
      onClose={() => setMenu(null)}
    />
  );
};
