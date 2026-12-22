/**
 * Layout a gallery as justified rows.
 *
 * The DOM stays owned by ProseMirror/MarkdownView: each gallery item is still
 * a <p> with an image. We only assign explicit width/height to the items so
 * flexbox wraps them into full-width rows without cropping or letterboxing.
 */
export interface JustifiedGalleryOptions {
  targetHeight?: number;
  gap?: number;
}

export function applyJustifiedGalleryLayout(
  grid: HTMLElement,
  options: JustifiedGalleryOptions = {},
): void {
  const targetHeight = options.targetHeight ?? 240;
  const gap = options.gap ?? 8;
  const width = grid.clientWidth;
  if (width <= 0) return;

  const items = Array.from(grid.querySelectorAll<HTMLElement>('p')).filter(
    (item) => item.querySelector('img:not(.ProseMirror-separator)'),
  );
  if (items.length === 0) return;

  const entries = items.map((item) => {
    const image = item.querySelector<HTMLImageElement>(
      'img:not(.ProseMirror-separator)',
    );
    const ratio =
      image && image.naturalWidth > 0 && image.naturalHeight > 0
        ? image.naturalWidth / image.naturalHeight
        : 1;
    return { item, ratio };
  });

  const rows: Array<typeof entries> = [];
  let row: typeof entries = [];
  let rowRatio = 0;
  for (const entry of entries) {
    row.push(entry);
    rowRatio += entry.ratio;
    const rowWidth = rowRatio * targetHeight + gap * (row.length - 1);
    if (rowWidth >= width) {
      rows.push(row);
      row = [];
      rowRatio = 0;
    }
  }
  if (row.length > 0) rows.push(row);
  const previousCount = Number.parseInt(
    grid.dataset.justifiedCount ?? '0',
    10,
  );
  const columnCount = Math.max(previousCount, entries.length);
  for (let index = 1; index <= columnCount; index += 1) {
    grid.style.removeProperty(`--md-jw-${index}`);
    grid.style.removeProperty(`--md-jh-${index}`);
  }
  grid.dataset.justifiedCount = String(entries.length);

  let itemIndex = 0;
  rows.forEach((current, rowIndex) => {
    const isLast = rowIndex === rows.length - 1;
    const gapTotal = gap * Math.max(0, current.length - 1);
    const ratioTotal = current.reduce((sum, entry) => sum + entry.ratio, 0);
    const available = Math.max(1, width - gapTotal);
    const naturalHeight = available / ratioTotal;
    const height = isLast
      ? Math.max(1, Math.floor(Math.min(targetHeight, naturalHeight)))
      : Math.max(1, Math.floor(naturalHeight));
    const fillRow = !isLast || naturalHeight <= targetHeight;
    const rowWidth = fillRow ? available : ratioTotal * targetHeight;
    let usedWidth = 0;
    current.forEach((entry, index) => {
      const last = index === current.length - 1;
      const itemWidth = last
        ? Math.max(1, rowWidth - usedWidth)
        : Math.max(1, Math.floor((entry.ratio / ratioTotal) * rowWidth));
      usedWidth += itemWidth;
      itemIndex += 1;
      grid.style.setProperty(`--md-jw-${itemIndex}`, `${itemWidth}px`);
      grid.style.setProperty(`--md-jh-${itemIndex}`, `${height}px`);
    });
  });
}

/** Keep justified layout in sync with image loads, resizes and editor edits. */
export function watchJustifiedGallery(grid: HTMLElement): () => void {
  let frame = 0;
  const run = () => {
    if (frame) cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      frame = 0;
      applyJustifiedGalleryLayout(grid);
    });
  };

  run();
  const resizeObserver = new ResizeObserver(run);
  resizeObserver.observe(grid);
  const mutationObserver = new MutationObserver(run);
  mutationObserver.observe(grid, { childList: true, subtree: true });
  grid.addEventListener('load', run, true);

  return () => {
    if (frame) cancelAnimationFrame(frame);
    resizeObserver.disconnect();
    mutationObserver.disconnect();
    grid.removeEventListener('load', run, true);
  };
}
