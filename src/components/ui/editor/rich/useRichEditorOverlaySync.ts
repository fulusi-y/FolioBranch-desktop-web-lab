import { useCallback } from 'react';
import type { Dispatch, RefObject, SetStateAction } from 'react';
import type { Editor } from '@tiptap/react';
import { loadInsertRecents } from '../../../../lib/insertRecents';
import { detectCaretTrigger, type TriggerState } from './richEditorTriggers';

interface UseRichEditorOverlaySyncOptions {
  compact: boolean;
  editableRef: RefObject<boolean>;
  wrapperRef: RefObject<HTMLDivElement | null>;
  triggerRef: { current: TriggerState | null };
  setTrigger: Dispatch<SetStateAction<TriggerState | null>>;
  setBubbleRect: Dispatch<SetStateAction<{ top: number; left: number } | null>>;
  setGutterTop: Dispatch<SetStateAction<number | null>>;
  setInTable: Dispatch<SetStateAction<boolean>>;
  setInCodeBlock: Dispatch<SetStateAction<boolean>>;
  setInsertRecents: Dispatch<SetStateAction<string[]>>;
  setSelectedIndex: Dispatch<SetStateAction<number>>;
}

export function useRichEditorOverlaySync({
  compact,
  editableRef,
  wrapperRef,
  triggerRef,
  setTrigger,
  setBubbleRect,
  setGutterTop,
  setInTable,
  setInCodeBlock,
  setInsertRecents,
  setSelectedIndex,
}: UseRichEditorOverlaySyncOptions) {
  return useCallback(
    (ed: Editor) => {
      if (!editableRef.current) {
        setTrigger(null);
        setBubbleRect(null);
        setInTable(false);
        setInCodeBlock(false);
        return;
      }
      if (!ed.isFocused) {
        setTrigger(null);
        setBubbleRect(null);
        setInCodeBlock(false);
        return;
      }

      const currentTrigger = triggerRef.current;
      if (currentTrigger?.mode === 'slash' && currentTrigger.manual) {
        setBubbleRect(null);
        setInTable(ed.isActive('table'));
        setInCodeBlock(ed.isActive('codeBlock'));
        return;
      }

      const detectedTrigger = detectCaretTrigger(ed);
      const nextTrigger =
        detectedTrigger?.mode === 'slash' && compact
          ? { ...detectedTrigger, variant: 'capture' as const }
          : detectedTrigger;
      if (nextTrigger?.mode === 'slash' && !currentTrigger) {
        setInsertRecents(loadInsertRecents());
      }
      setTrigger((prev) => {
        if (!nextTrigger) return null;
        if (!prev || prev.mode !== nextTrigger.mode || prev.query !== nextTrigger.query) {
          setSelectedIndex(0);
        }
        return nextTrigger;
      });

      setInTable(ed.isActive('table'));
      setInCodeBlock(ed.isActive('codeBlock'));

      const { selection } = ed.state;
      if (!nextTrigger && !selection.empty && !ed.isActive('codeBlock')) {
        try {
          const fromCoords = ed.view.coordsAtPos(selection.from);
          const toCoords = ed.view.coordsAtPos(selection.to);
          const midLeft = (fromCoords.left + toCoords.left) / 2;
          const top = Math.min(fromCoords.top, toCoords.top);
          setBubbleRect({ top, left: midLeft });
        } catch {
          setBubbleRect(null);
        }
      } else {
        setBubbleRect(null);
      }

      if (!compact && wrapperRef.current) {
        try {
          const caretCoords = ed.view.coordsAtPos(selection.from);
          const wrapRect = wrapperRef.current.getBoundingClientRect();
          const relTop = caretCoords.top - wrapRect.top;
          if (relTop >= -8) {
            setGutterTop(relTop);
          }
        } catch {
          setGutterTop(null);
        }
      }
    },
    [compact, editableRef, setBubbleRect, setGutterTop, wrapperRef],
  );
}
