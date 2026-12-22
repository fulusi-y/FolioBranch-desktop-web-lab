import React, { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { isTauriRuntime } from '../../lib/runtimeEngine';
import { DictationButton } from './DictationButton';

interface DictationSheetActionProps {
  /** The paper / sheet element the action should stay attached to. */
  sheetRef: React.RefObject<HTMLElement | null>;
  /** The scrollport that clips the paper while the manuscript scrolls. */
  viewportRef: React.RefObject<HTMLElement | null>;
}

interface SheetActionPosition {
  right: number;
  top: number;
}

const SHEET_RIGHT_INSET = 24;
const SHEET_BOTTOM_INSET = 96;
const BUTTON_SIZE = 32;
const MIN_VISIBLE_HEIGHT = 96;

/**
 * Dictation is positioned data, not part of the manuscript flow.
 *
 * Keep the button inside the visible bottom-right corner of the paper:
 * - while the paper is taller than the viewport, it sits at the viewport
 *   bottom (inside the paper's right/bottom padding);
 * - when the paper's real bottom comes into view, it follows that corner;
 * - it never occupies layout space and never drifts with content.
 */
export const DictationSheetAction: React.FC<DictationSheetActionProps> = ({
  sheetRef,
  viewportRef,
}) => {
  const [position, setPosition] = useState<SheetActionPosition | null>(null);
  const frameRef = useRef<number | null>(null);
  const runtime = isTauriRuntime();

  const measure = useCallback(() => {
    if (!runtime) {
      setPosition(null);
      return;
    }
    const sheet = sheetRef.current;
    const viewport = viewportRef.current;
    if (!sheet || !viewport) {
      setPosition(null);
      return;
    }
    const sheetRect = sheet.getBoundingClientRect();
    const viewportRect = viewport.getBoundingClientRect();
    const visibleTop = Math.max(sheetRect.top, viewportRect.top);
    const visibleBottom = Math.min(sheetRect.bottom, viewportRect.bottom);
    if (visibleBottom - visibleTop < MIN_VISIBLE_HEIGHT) {
      setPosition(null);
      return;
    }

    const rightEdge = Math.min(sheetRect.right, viewportRect.right);
    const right = Math.max(
      8,
      window.innerWidth - rightEdge + SHEET_RIGHT_INSET,
    );
    const top = Math.max(
      8,
      visibleBottom - SHEET_BOTTOM_INSET - BUTTON_SIZE,
    );
    setPosition((prev) =>
      prev && prev.right === right && prev.top === top
        ? prev
        : { right, top },
    );
  }, [runtime, sheetRef, viewportRef]);

  useLayoutEffect(() => {
    measure();
    const sheet = sheetRef.current;
    const viewport = viewportRef.current;
    if (!sheet || !viewport) return;

    const schedule = () => {
      if (frameRef.current !== null) return;
      frameRef.current = requestAnimationFrame(() => {
        frameRef.current = null;
        measure();
      });
    };

    viewport.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.visualViewport?.addEventListener('resize', schedule);
    const observer = new ResizeObserver(schedule);
    observer.observe(sheet);
    observer.observe(viewport);

    return () => {
      viewport.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.visualViewport?.removeEventListener('resize', schedule);
      observer.disconnect();
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
    };
  }, [measure, sheetRef, viewportRef]);

  if (!runtime || !position) return null;

  return (
    <div
      className="pointer-events-none fixed z-20"
      style={{ right: position.right, top: position.top }}
      data-dictation-sheet-action
    >
      <DictationButton compact />
    </div>
  );
};
