import { Selection } from '@tiptap/pm/state';
import type { Editor } from '@tiptap/react';
import { loadInsertRecents } from '../../../../lib/insertRecents';
import type { BlockActionsTarget } from '../BlockActionsMenu';
import type { TriggerState } from './richEditorTriggers';

interface UseRichEditorSurfaceActionsOptions {
  editor: Editor | null;
  compact: boolean;
  trigger: TriggerState | null;
  wrapperRef: React.RefObject<HTMLDivElement | null>;
  editorRef: { current: Editor | null };
  contextSelectionRef: { current: Selection | null };
  setTrigger: React.Dispatch<React.SetStateAction<TriggerState | null>>;
  setSelectedIndex: React.Dispatch<React.SetStateAction<number>>;
  setInsertRecents: React.Dispatch<React.SetStateAction<string[]>>;
  setBlockActions: React.Dispatch<React.SetStateAction<BlockActionsTarget | null>>;
  setBubbleRect: React.Dispatch<React.SetStateAction<{ top: number; left: number } | null>>;
  setContextMenu: React.Dispatch<React.SetStateAction<{ x: number; y: number } | null>>;
}

export function useRichEditorSurfaceActions(options: UseRichEditorSurfaceActionsOptions) {
  const {
    editor,
    compact,
    trigger,
    wrapperRef,
    contextSelectionRef,
    setTrigger,
    setSelectedIndex,
    setInsertRecents,
    setBlockActions,
    setBubbleRect,
    setContextMenu,
  } = options;

const openQuickInsert = () => {
  if (!editor) return;
  editor.chain().focus().run();
  const pos = editor.state.selection.from;
  try {
    const coords = editor.view.coordsAtPos(pos);
    setSelectedIndex(0);
    setInsertRecents(loadInsertRecents());
    setTrigger({
      mode: 'slash',
      variant: 'quick',
      manual: true,
      query: '',
      from: pos,
      to: pos,
      coords: { caretTop: coords.top, caretBottom: coords.bottom, left: coords.left },
    });
  } catch {
    // ignore if view not ready
  }
};

const browseAllInsertCommands = () => {
  setTrigger((prev) =>
    prev?.mode === 'slash'
      ? { ...prev, variant: 'palette', manual: true, query: '' }
      : prev,
  );
  setSelectedIndex(0);
  setInsertRecents(loadInsertRecents());
};

// Clicking empty padding below the last line focuses the editor at the end.
// Focus synchronously: Tiptap's `focus()` command defers to requestAnimationFrame,
// so a fast first keystroke after clicking the blank canvas could be lost.
// `Selection.atEnd` mirrors Tiptap's `focus('end')` and handles atom endings.
const handleSurfaceMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
  if (!editor) return;
  if (e.button === 2) {
    // Native right-mousedown collapses the selection before `contextmenu`
    // fires; remember it so “文本操作” can still see what the user selected.
    contextSelectionRef.current = editor.state.selection;
  }
  if (e.target === e.currentTarget) {
    e.preventDefault();
    const selection = Selection.atEnd(editor.state.doc);
    editor.view.dispatch(editor.state.tr.setSelection(selection));
    editor.view.focus();
  }
};

const handleContextMenu = (event: React.MouseEvent<HTMLDivElement>) => {
  if (!editor) return;
  const eventTarget = event.target as HTMLElement | null;
  // Inputs inside NodeView chrome (directive / math / caption / media
  // inspectors) use the desktop text edit menu instead of the block menu.
  if (eventTarget?.closest('input, textarea, select')) return;
  event.preventDefault();
  const remembered = contextSelectionRef.current;
  contextSelectionRef.current = null;
  const click = editor.view.posAtCoords({
    left: event.clientX,
    top: event.clientY,
  });
  const clickInsideSelection =
    remembered !== null &&
    !remembered.empty &&
    click !== null &&
    click.pos >= remembered.from &&
    click.pos <= remembered.to;
  try {
    if (clickInsideSelection && remembered) {
      editor.view.dispatch(editor.state.tr.setSelection(remembered));
    } else if (!click) {
      const selection = Selection.atEnd(editor.state.doc);
      editor.view.dispatch(editor.state.tr.setSelection(selection));
    } else {
      const current = editor.state.selection;
      if (click.pos < current.from || click.pos > current.to) {
        const selection = Selection.near(editor.state.doc.resolve(click.pos));
        editor.view.dispatch(editor.state.tr.setSelection(selection));
      }
    }
  } catch {
    // A stale remembered selection should never block the context menu.
  }
  setTrigger(null);
  setBlockActions(null);
  setBubbleRect(null);
  setContextMenu({ x: event.clientX, y: event.clientY });
};

// Keep the compact insert menu inside the quick-capture dialog instead of
// letting it escape through the viewport-fixed portal.
const popupBounds =
  compact && trigger?.mode === 'slash'
    ? (wrapperRef.current
        ?.closest('[data-quick-capture-dialog]')
        ?.getBoundingClientRect() as DOMRect | undefined)
    : undefined;

  return {
    openQuickInsert,
    browseAllInsertCommands,
    handleSurfaceMouseDown,
    handleContextMenu,
    popupBounds,
  };
}
