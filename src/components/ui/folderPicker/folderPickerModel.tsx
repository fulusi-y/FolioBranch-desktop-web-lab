import type { FolderDTO, FolderTreeNode } from '../../../lib/gitkeep';
import type { TreeItemData } from '../TreeView';

export interface FolderPickerPopoverProps {
  folders: FolderDTO[];
  selectedFolderId: string | null;
  workspaceName?: string;
  onSelectFolder: (folderId: string | null) => void;
}

export function toTreeItemData(nodes: FolderTreeNode[]): TreeItemData[] {
  return nodes.map((n) => ({
    id: n.id,
    label: n.name,
    badge:
      (n.noteCount ?? 0) > 0 ? (
        <span className="font-mono text-2xs tabular-nums text-[var(--color-text-faint)]">{n.noteCount}</span>
      ) : null,
    children: n.children.length > 0 ? toTreeItemData(n.children) : undefined,
  }));
}

export function filterTree(
  nodes: TreeItemData[],
  query: string,
): { filtered: TreeItemData[]; autoExpanded: Record<string, boolean>; matchCount: number } {
  const q = query.trim().toLowerCase();
  if (!q) return { filtered: nodes, autoExpanded: {}, matchCount: 0 };

  const autoExpanded: Record<string, boolean> = {};
  let matchCount = 0;

  const walk = (list: TreeItemData[]): TreeItemData[] => {
    const out: TreeItemData[] = [];
    for (const item of list) {
      const selfMatch = item.label.toLowerCase().includes(q);
      const childMatches = item.children ? walk(item.children) : [];
      if (selfMatch) matchCount += 1;
      if (selfMatch || childMatches.length > 0) {
        if (childMatches.length > 0) autoExpanded[item.id] = true;
        out.push({
          ...item,
          children: childMatches.length > 0 ? childMatches : item.children && selfMatch ? item.children : undefined,
        });
      }
    }
    return out;
  };

  return { filtered: walk(nodes), autoExpanded, matchCount };
}

export function collectParentIds(
  nodes: TreeItemData[],
  acc: Record<string, boolean> = {},
): Record<string, boolean> {
  for (const n of nodes) {
    if (n.children && n.children.length > 0) {
      acc[n.id] = true;
      collectParentIds(n.children, acc);
    }
  }
  return acc;
}
