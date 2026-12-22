export const OUTLINE_RAIL_WIDTH = 256;
export const OUTLINE_RAIL_GAP = 16;
export const OUTLINE_RAIL_MARGIN = 16;

export interface UseNoteLayoutOptions {
  noteId: string | null;
  boundId: string | null;
  active: boolean;
  zenMode: boolean;
  initialOpenTimeline: boolean;
  editorId: string;
  splitPreview: boolean;
  readOnly: boolean;
  loading: boolean;
  outlineLength: number;
}

interface ZenLayoutInput {
  viewportWidth: number;
  editorId: string;
  splitPreview: boolean;
  sheetBounds: { left: number; right: number } | null;
}

export function computeZenLayout({
  viewportWidth,
  editorId,
  splitPreview,
  sheetBounds,
}: ZenLayoutInput) {
  const zenSplitCanvas = editorId === 'source' && splitPreview;
  const zenEstimatedMaxSheet = zenSplitCanvas
    ? viewportWidth >= 1536
      ? 1200
      : 1120
    : viewportWidth >= 1536
      ? 880
      : 820;
  const zenEstimatedSheetWidth = Math.min(
    zenEstimatedMaxSheet,
    Math.max(0, viewportWidth - 48),
  );
  const zenSheetLeft = sheetBounds?.left ?? (viewportWidth - zenEstimatedSheetWidth) / 2;
  const zenSheetRight = sheetBounds?.right ?? (viewportWidth + zenEstimatedSheetWidth) / 2;
  const zenWideLayout = zenSheetLeft >= 296 && zenSheetRight + 16 + 256 + 16 <= viewportWidth;
  return { zenSheetLeft, zenWideLayout };
}

interface NoteLayoutPositionsInput {
  sheetBounds: { left: number; right: number } | null;
  viewportWidth: number;
  zenToolbarWidth: number;
  zenWideLayout: boolean;
  zenSheetLeft: number;
}

export function computeNoteLayoutPositions({
  sheetBounds,
  viewportWidth,
  zenToolbarWidth,
  zenWideLayout,
  zenSheetLeft,
}: NoteLayoutPositionsInput) {
  const rightRailAnchor = sheetBounds ? sheetBounds.right + 16 : viewportWidth - 292;
  const zenToolbarMaxWidth = sheetBounds ? Math.max(168, sheetBounds.left - 28) : undefined;
  const zenToolbarLeft = sheetBounds
    ? Math.max(12, sheetBounds.left - 16 - (zenToolbarWidth || 96))
    : Math.max(12, zenSheetLeft - 16 - (zenToolbarWidth || 96));
  const outlineToggleLeft = zenWideLayout
    ? rightRailAnchor
    : Math.min(rightRailAnchor, Math.max(12, viewportWidth - 100));
  const outlinePanelLeft = zenWideLayout
    ? rightRailAnchor
    : Math.min(rightRailAnchor, Math.max(12, viewportWidth - 268));
  const exitFocusLeftEdge = viewportWidth - 16 - 36;
  const outlinePanelTop = outlinePanelLeft + 256 + 8 <= exitFocusLeftEdge ? 24 : 64;
  return {
    zenToolbarLeft,
    zenToolbarMaxWidth,
    outlineToggleLeft,
    outlinePanelLeft,
    outlinePanelTop,
    exitFocusLeftEdge,
  };
}
