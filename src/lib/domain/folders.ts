import type { FolderDTO } from './notes';

export interface FolderTreeNode extends FolderDTO {
  children: FolderTreeNode[];
  depth: number;
}

export function buildFolderTree(folders: FolderDTO[]): FolderTreeNode[] {
  const byId = new Map<string, FolderTreeNode>();
  for (const f of folders) {
    byId.set(f.id, { ...f, children: [], depth: 0 });
  }
  const roots: FolderTreeNode[] = [];
  for (const node of byId.values()) {
    if (node.parentId && byId.has(node.parentId) && node.parentId !== node.id) {
      byId.get(node.parentId)!.children.push(node);
    } else {
      roots.push(node);
    }
  }
  const visited = new Set<string>();
  const assignDepth = (nodes: FolderTreeNode[], depth: number) => {
    for (const n of nodes) {
      if (visited.has(n.id)) continue;
      visited.add(n.id);
      n.depth = depth;
      assignDepth(n.children, depth + 1);
    }
  };
  assignDepth(roots, 0);
  return roots;
}

export function flattenFolders(folders: FolderDTO[]): FolderTreeNode[] {
  const tree = buildFolderTree(folders);
  const out: FolderTreeNode[] = [];
  const visited = new Set<string>();
  const walk = (nodes: FolderTreeNode[]) => {
    for (const n of nodes) {
      if (visited.has(n.id)) continue;
      visited.add(n.id);
      out.push(n);
      walk(n.children);
    }
  };
  walk(tree);
  return out;
}

export function subtreeIds(folders: FolderDTO[], rootId: string): Set<string> {
  const childrenMap = new Map<string | null, string[]>();
  for (const f of folders) {
    const arr = childrenMap.get(f.parentId) ?? [];
    arr.push(f.id);
    childrenMap.set(f.parentId, arr);
  }
  const result = new Set<string>();
  const queue = [rootId];
  while (queue.length) {
    const cur = queue.shift()!;
    if (result.has(cur)) continue;
    result.add(cur);
    for (const ch of childrenMap.get(cur) ?? []) {
      if (!result.has(ch)) queue.push(ch);
    }
  }
  return result;
}

export function folderPath(folders: FolderDTO[], folderId: string | null): FolderDTO[] {
  if (!folderId) return [];
  const byId = new Map(folders.map((f) => [f.id, f]));
  const path: FolderDTO[] = [];
  const seen = new Set<string>();
  let cur = byId.get(folderId);
  while (cur && !seen.has(cur.id)) {
    seen.add(cur.id);
    path.unshift(cur);
    cur = cur.parentId ? byId.get(cur.parentId) : undefined;
  }
  return path;
}
