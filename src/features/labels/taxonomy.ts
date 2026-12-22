import type { LabelDTO } from '../../lib/gitkeep';
import type { LabelSort, TaxonomyNode } from './labelsTypes';

export function buildTaxonomyTree(labels: LabelDTO[], sortBy: LabelSort): TaxonomyNode[] {
  const root: TaxonomyNode = {
    segment: '',
    fullPath: '',
    label: null,
    children: [],
    descendantLabelIds: [],
    totalCount: 0,
    memoCount: 0,
    docCount: 0,
    archivedCount: 0,
  };

  for (const lb of labels) {
    const segments = lb.name
      .split('/')
      .map((s) => s.trim())
      .filter(Boolean);
    const parts = segments.length > 0 ? segments : [lb.name];
    let current = root;
    let pathAcc = '';
    for (let i = 0; i < parts.length; i++) {
      const seg = parts[i];
      pathAcc = pathAcc ? `${pathAcc}/${seg}` : seg;
      let child = current.children.find((c) => c.segment === seg);
      if (!child) {
        child = {
          segment: seg,
          fullPath: pathAcc,
          label: null,
          children: [],
          descendantLabelIds: [],
          totalCount: 0,
          memoCount: 0,
          docCount: 0,
          archivedCount: 0,
        };
        current.children.push(child);
      }
      if (i === parts.length - 1) {
        child.label = lb;
      }
      current = child;
    }
  }

  const finalize = (node: TaxonomyNode) => {
    const ids: string[] = [];
    let total = 0;
    let memos = 0;
    let docs = 0;
    let archived = 0;
    if (node.label) {
      ids.push(node.label.id);
      total += node.label.noteCount ?? 0;
      memos += node.label.memoCount ?? 0;
      docs += node.label.docCount ?? 0;
      archived += node.label.archivedCount ?? 0;
    }
    for (const child of node.children) {
      const res = finalize(child);
      ids.push(...res.ids);
      total += res.total;
      memos += res.memos;
      docs += res.docs;
      archived += res.archived;
    }
    node.descendantLabelIds = ids;
    node.totalCount = total;
    node.memoCount = memos;
    node.docCount = docs;
    node.archivedCount = archived;
    node.children.sort((a, b) => {
      if (sortBy === 'count') {
        if (b.totalCount !== a.totalCount) return b.totalCount - a.totalCount;
        return a.segment.localeCompare(b.segment, 'zh-CN');
      }
      return a.segment.localeCompare(b.segment, 'zh-CN');
    });
    return { ids, total, memos, docs, archived };
  };

  finalize(root);
  return root.children;
}
