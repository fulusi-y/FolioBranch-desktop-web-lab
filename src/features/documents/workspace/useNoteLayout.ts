import { useEffect, useRef, useState } from 'react';
import {
  computeNoteLayoutPositions,
  computeZenLayout,
  OUTLINE_RAIL_GAP,
  OUTLINE_RAIL_MARGIN,
  OUTLINE_RAIL_WIDTH,
  type UseNoteLayoutOptions,
} from './noteLayoutModel';

export function useNoteLayout({
  noteId,
  boundId,
  active,
  zenMode,
  initialOpenTimeline,
  editorId,
  splitPreview,
  readOnly,
  loading,
  outlineLength,
}: UseNoteLayoutOptions) {
  const [rightDrawer, setRightDrawer] = useState<'none' | 'timeline' | 'outline'>(
    initialOpenTimeline ? 'timeline' : 'none'
  );
  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window === 'undefined' ? 1440 : window.innerWidth
  );
  const [isWideViewport, setIsWideViewport] = useState(() => viewportWidth >= 1180);
  const zenOutlineRef = useRef(false);
  const zenWasWideRef = useRef(false);
  const [zenBarHovered, setZenBarHovered] = useState(false);
  const [zenBarFocused, setZenBarFocused] = useState(false);
  const [sheetBounds, setSheetBounds] = useState<{ left: number; right: number } | null>(null);
  const [zenToolbarWidth, setZenToolbarWidth] = useState(0);
  const zenToolbarRef = useRef<HTMLDivElement>(null);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const editorCanvasRef = useRef<HTMLDivElement | null>(null);
  const sheetRef = useRef<HTMLElement | null>(null);

  const [outlineDock, setOutlineDock] = useState<{
    left: number;
    top: number;
    canDock: boolean;
  } | null>(null);

  // Focus mode has two responsive layouts:
  // - Wide: the floating toolbar / outline rail sit beside the paper sheet,
  //   aligned to its edges (only when the real remaining gutters can fit them).
  // - Compact: a slim in-flow top bar carries the toolbar + actions, a popover
  //   holds expanded controls, and side panels become modal slide-over drawers.
  // Decide from the actual sheet bounds (with an estimate for the first frame)
  // so controls never overlap the manuscript at medium/narrow widths.
  const { zenSheetLeft, zenWideLayout } = computeZenLayout({
    viewportWidth,
    editorId,
    splitPreview,
    sheetBounds,
  });

  useEffect(() => {
    const onResize = () => {
      setViewportWidth(window.innerWidth);
      setIsWideViewport(window.innerWidth >= 1180);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Keep focus-mode floating controls anchored to the paper edges rather than
  // the viewport edges, so wide screens do not leave large empty gaps.
  useEffect(() => {
    if (!zenMode) {
      // Drop measurements from the previous focus session so re-entering
      // after a window resize starts from the current viewport estimate.
      setSheetBounds(null);
      return undefined;
    }
    const updateBounds = () => {
      const rect = sheetRef.current?.getBoundingClientRect();
      if (!rect) return;
      setSheetBounds((prev) =>
        prev && Math.abs(prev.left - rect.left) < 0.5 && Math.abs(prev.right - rect.right) < 0.5
          ? prev
          : { left: rect.left, right: rect.right }
      );
    };
    updateBounds();
    window.addEventListener('resize', updateBounds);
    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && sheetRef.current) {
      observer = new ResizeObserver(updateBounds);
      observer.observe(sheetRef.current);
    }
    return () => {
      window.removeEventListener('resize', updateBounds);
      observer?.disconnect();
    };
  }, [zenMode]);

  useEffect(() => {
    if (!zenMode) return undefined;
    const element = zenToolbarRef.current;
    if (!element) return undefined;
    const updateWidth = () => setZenToolbarWidth(element.getBoundingClientRect().width);
    updateWidth();
    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(updateWidth);
      observer.observe(element);
    }
    return () => observer?.disconnect();
  }, [zenMode, zenWideLayout]);

  // Non-focus outline placement: dock a sticky card beside the paper when the
  // right gutter can actually fit it; otherwise fall back to an overlay drawer
  // below the note toolbar / read-only banner.
  useEffect(() => {
    if (zenMode) {
      setOutlineDock(null);
      return undefined;
    }
    const measure = () => {
      const rootEl = rootRef.current;
      const sheetEl = sheetRef.current;
      if (!rootEl || !sheetEl) return;
      const rootRect = rootEl.getBoundingClientRect();
      const sheetRect = sheetEl.getBoundingClientRect();
      if (rootRect.width <= 0 || sheetRect.width <= 0) return;
      const canvasRect = editorCanvasRef.current?.getBoundingClientRect();
      const left = sheetRect.right - rootRect.left + OUTLINE_RAIL_GAP;
      const top = (canvasRect ? canvasRect.top - rootRect.top : 44) + 24;
      const canDock = left + OUTLINE_RAIL_WIDTH + OUTLINE_RAIL_MARGIN <= rootRect.width;
      setOutlineDock((prev) =>
        prev &&
        Math.abs(prev.left - left) < 0.5 &&
        Math.abs(prev.top - top) < 0.5 &&
        prev.canDock === canDock
          ? prev
          : { left, top, canDock }
      );
    };
    measure();
    window.addEventListener('resize', measure);
    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(measure);
      if (rootRef.current) observer.observe(rootRef.current);
      if (sheetRef.current) observer.observe(sheetRef.current);
      if (editorCanvasRef.current) observer.observe(editorCanvasRef.current);
    }
    return () => {
      window.removeEventListener('resize', measure);
      observer?.disconnect();
    };
  }, [zenMode, active, editorId, splitPreview, readOnly, loading]);

  const outlineAutoRef = useRef(false);

  useEffect(() => {
    outlineAutoRef.current = false;
  }, [noteId]);

  useEffect(() => {
    if (outlineAutoRef.current || initialOpenTimeline) return;
    if (!boundId || outlineLength < 3) return;
    if (zenMode || !outlineDock) return;
    // Only auto-open when the outline can sit beside the paper; opening a
    // scrim-covered drawer by default on medium windows is disruptive.
    outlineAutoRef.current = true;
    if (outlineDock.canDock) setRightDrawer('outline');
  }, [boundId, initialOpenTimeline, outlineLength, outlineDock, zenMode]);

  // Focus mode shows the outline rail by default only when the sheet has
  // room for it, and never re-opens it after the user explicitly closes it.
  // If the window shrinks out of the wide layout, collapse the rail instead
  // of turning it into a surprise modal overlay covering the manuscript.
  useEffect(() => {
    if (!zenMode) {
      zenOutlineRef.current = false;
      zenWasWideRef.current = false;
      setZenBarHovered(false);
      setZenBarFocused(false);
      return;
    }
    if (!zenOutlineRef.current) {
      zenOutlineRef.current = true;
      if (zenWideLayout) {
        if (rightDrawer === 'none') setRightDrawer('outline');
      } else if (rightDrawer === 'outline') {
        setRightDrawer('none');
      }
    } else if (zenWasWideRef.current && !zenWideLayout) {
      setRightDrawer((current) => (current === 'outline' ? 'none' : current));
    }
    zenWasWideRef.current = zenWideLayout;
  }, [zenMode, zenWideLayout, rightDrawer]);

  const {
    zenToolbarLeft,
    zenToolbarMaxWidth,
    outlineToggleLeft,
    outlinePanelLeft,
    outlinePanelTop,
    exitFocusLeftEdge,
  } = computeNoteLayoutPositions({
    sheetBounds,
    viewportWidth,
    zenToolbarWidth,
    zenWideLayout,
    zenSheetLeft,
  });
  const zenBarExpanded = zenBarHovered || zenBarFocused;

  return {
    rootRef,
    editorCanvasRef,
    sheetRef,
    zenToolbarRef,
    rightDrawer,
    setRightDrawer,
    viewportWidth,
    isWideViewport,
    zenBarHovered,
    setZenBarHovered,
    zenBarFocused,
    setZenBarFocused,
    sheetBounds,
    zenBarExpanded,
    zenWideLayout,
    zenToolbarLeft,
    zenToolbarMaxWidth,
    outlineToggleLeft,
    outlinePanelLeft,
    outlinePanelTop,
    exitFocusLeftEdge,
    outlineDock,
    zenSheetLeft,
  };
}

export type NoteLayoutState = ReturnType<typeof useNoteLayout>;
