import type { NumberedDiffRow } from './commitDiffModel';

export type ReviewBlockKind = 'add' | 'del' | 'replace';

export interface ReviewBlock {
  index: number;
  kind: ReviewBlockKind;
  startIndex: number;
  endIndex: number;
  added: number;
  removed: number;
  preview: string;
}

const PREVIEW_LIMIT = 64;

export function reviewBlockKindLabel(kind: ReviewBlockKind): string {
  if (kind === 'add') return '新增';
  if (kind === 'del') return '删除';
  return '替换';
}

function summarizeBlock(rows: NumberedDiffRow[], start: number, end: number, index: number): ReviewBlock {
  let added = 0;
  let removed = 0;
  let preview = '';
  for (let i = start; i <= end; i += 1) {
    const row = rows[i];
    if (row.kind === 'add') added += 1;
    else if (row.kind === 'del') removed += 1;
    if (!preview && row.text.trim()) {
      preview = row.text.trim().replace(/\s+/g, ' ').slice(0, PREVIEW_LIMIT);
    }
  }
  return {
    index,
    kind: added > 0 && removed > 0 ? 'replace' : added > 0 ? 'add' : 'del',
    startIndex: start,
    endIndex: end,
    added,
    removed,
    preview: preview || '（空行）',
  };
}

/**
 * Group contiguous added/removed rows into numbered review blocks.
 * Pure function over the existing numbered diff rows so dialog UI and tests
 * share one source of truth; no backend / API changes are involved.
 */
export function buildReviewBlocks(rows: NumberedDiffRow[]): ReviewBlock[] {
  const blocks: ReviewBlock[] = [];
  let start = -1;
  for (let i = 0; i <= rows.length; i += 1) {
    const changed = i < rows.length && rows[i].kind !== 'same';
    if (changed) {
      if (start === -1) start = i;
      continue;
    }
    if (start !== -1) {
      blocks.push(summarizeBlock(rows, start, i - 1, blocks.length + 1));
      start = -1;
    }
  }
  return blocks;
}

/** Map each original diff-row index to the review block that owns it. */
export function buildReviewBlockLookup(blocks: ReviewBlock[]): Map<number, number> {
  const lookup = new Map<number, number>();
  for (const block of blocks) {
    for (let i = block.startIndex; i <= block.endIndex; i += 1) {
      lookup.set(i, block.index);
    }
  }
  return lookup;
}
