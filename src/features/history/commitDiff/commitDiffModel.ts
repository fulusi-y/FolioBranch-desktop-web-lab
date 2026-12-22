import {
  lineDiff,
  type CommitInspectDTO,
  type DiffLine,
} from '../../../lib/gitkeep';

export interface NumberedDiffRow {
  kind: DiffLine['kind'];
  text: string;
  oldNo: number | null;
  newNo: number | null;
}

export type DiffRenderItem =
  | { type: 'line'; row: NumberedDiffRow; index: number }
  | { type: 'collapsed'; count: number; id: string };

const CONTEXT_LINES = 3;

export function buildNumberedDiff(oldText: string, newText: string): NumberedDiffRow[] {
  const raw = lineDiff(oldText, newText);
  let oldNo = 1;
  let newNo = 1;
  return raw.map((line) => {
    if (line.kind === 'same') {
      return { kind: 'same', text: line.text, oldNo: oldNo++, newNo: newNo++ };
    }
    if (line.kind === 'del') {
      return { kind: 'del', text: line.text, oldNo: oldNo++, newNo: null };
    }
    return { kind: 'add', text: line.text, oldNo: null, newNo: newNo++ };
  });
}

export function collapseUnchangedRows(
  rows: NumberedDiffRow[],
  onlyChanges: boolean,
): DiffRenderItem[] {
  if (!onlyChanges || rows.length === 0) {
    return rows.map((row, index) => ({ type: 'line', row, index }));
  }

  const changedIndices: number[] = [];
  rows.forEach((r, idx) => {
    if (r.kind !== 'same') changedIndices.push(idx);
  });

  if (changedIndices.length === 0) {
    return rows.map((row, index) => ({ type: 'line', row, index }));
  }

  const visible = new Array<boolean>(rows.length).fill(false);
  for (const idx of changedIndices) {
    const start = Math.max(0, idx - CONTEXT_LINES);
    const end = Math.min(rows.length - 1, idx + CONTEXT_LINES);
    for (let i = start; i <= end; i++) visible[i] = true;
  }

  const out: DiffRenderItem[] = [];
  let i = 0;
  while (i < rows.length) {
    if (visible[i]) {
      out.push({ type: 'line', row: rows[i], index: i });
      i++;
    } else {
      const start = i;
      while (i < rows.length && !visible[i]) i++;
      const skipped = i - start;
      // Don't collapse tiny 1-2 line gaps; just show them directly
      if (skipped <= 2) {
        for (let j = start; j < i; j++) {
          out.push({ type: 'line', row: rows[j], index: j });
        }
      } else {
        out.push({ type: 'collapsed', count: skipped, id: `skip-${start}-${i}` });
      }
    }
  }
  return out;
}

export function resolveSiblingCommits(data: CommitInspectDTO | null) {
  // siblings is ordered newest -> oldest
  const siblingIndex = data
    ? data.siblings.findIndex((s) => s.id === data.commit.id)
    : -1;
  const olderSibling =
    data && siblingIndex >= 0 && siblingIndex < data.siblings.length - 1
      ? data.siblings[siblingIndex + 1]
      : null;
  const newerSibling = data && siblingIndex > 0 ? data.siblings[siblingIndex - 1] : null;
  const versionNumber = data && siblingIndex >= 0 ? data.siblings.length - siblingIndex : null;
  return { siblingIndex, olderSibling, newerSibling, versionNumber };
}
