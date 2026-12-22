const EXPLICIT_FIGURE_NUMBER_RE =
  /^\s*(?:图|figure|fig\.?)\s*(?:\d+|[〇零一二三四五六七八九十百]+)(?=\s*[：:、.\-—]|\s|$)/i;

/**
 * Captions are auto-numbered as `图 N` by CSS counter. Authors (and migrated
 * documents) often already include an explicit label such as `图 1：`; detect
 * that to avoid printing `图 1 图 1：...`.
 */
export function captionHasExplicitFigureNumber(caption?: string | null): boolean {
  if (!caption) return false;
  return EXPLICIT_FIGURE_NUMBER_RE.test(caption);
}

export function figureNumberingOff(caption?: string | null): 'off' | undefined {
  return captionHasExplicitFigureNumber(caption) ? 'off' : undefined;
}
