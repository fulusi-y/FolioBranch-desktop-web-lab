import type { LabelDTO } from '../../lib/gitkeep';
import type { LabelSort } from './labelsTypes';

export function sortLabels(labels: LabelDTO[], labelSort: LabelSort): LabelDTO[] {
  const list = [...labels];
  list.sort((a, b) => {
    if (labelSort === 'count') {
      const diff = (b.noteCount ?? 0) - (a.noteCount ?? 0);
      if (diff !== 0) return diff;
      return a.name.localeCompare(b.name, 'zh-CN');
    }
    return a.name.localeCompare(b.name, 'zh-CN');
  });
  return list;
}

export function filterLabelsByQuery(labels: LabelDTO[], query: string): LabelDTO[] {
  const q = query.trim().toLowerCase();
  if (!q) return labels;
  return labels.filter((l) => l.name.toLowerCase().includes(q));
}

export function getUnusedLabels(labels: LabelDTO[]): LabelDTO[] {
  return labels.filter((l) => (l.noteCount ?? 0) === 0 && (l.archivedCount ?? 0) === 0);
}

export function getMaxLabelCount(labels: LabelDTO[]): number {
  return Math.max(1, ...labels.map((l) => l.noteCount ?? 0));
}
