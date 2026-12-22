import { ApiError } from '../errors';
import {
  noteDisplayTitle,
  type BranchDTO,
  type NoteDetailDTO,
  type NoteListItemDTO,
} from '../gitkeep';
import type { SandboxWorkspaceData } from './types';
import { uid } from './utils';

export function serializeNoteListItem(ws: SandboxWorkspaceData, n: SandboxWorkspaceData['notes'][number]): NoteListItemDTO {
  const noteBranches = ws.branches.filter((b) => b.noteId === n.id);
  const activeBr = noteBranches.find((b) => b.id === n.activeBranchId) || noteBranches[0] || null;
  const branchCommits = ws.commits.filter((c) => c.noteId === n.id && (!activeBr || c.branchId === activeBr.id));
  const head = branchCommits[branchCommits.length - 1] || null;
  const labels = ws.labels.filter((l) => n.labelIds.includes(l.id));
  const isDirty = head ? head.title !== n.title || head.content !== n.content : true;
  return {
    id: n.id,
    type: n.type,
    title: n.title,
    displayTitle: noteDisplayTitle(n.title, n.content),
    content: n.content,
    eyebrow: n.eyebrow || '',
    lead: n.lead || '',
    meta: n.meta || '',
    recipe: n.recipe || '',
    color: n.color,
    pinned: n.pinned,
    archived: n.archived,
    activeBranchId: activeBr?.id || null,
    activeBranchName: activeBr?.name || 'main',
    headHash: head?.hash || null,
    isDirty,
    folderId: n.folderId,
    createdAt: n.createdAt,
    updatedAt: n.updatedAt,
    deletedAt: n.deletedAt,
    labels,
    commitCount: ws.commits.filter((c) => c.noteId === n.id).length,
    branchCount: noteBranches.length,
  };
}

export function serializeNoteDetail(
  ws: SandboxWorkspaceData,
  noteId: string,
  branchId?: string
): NoteDetailDTO {
  const n = ws.notes.find((item) => item.id === noteId);
  if (!n) throw new ApiError('文档不存在', { status: 404 });

  const noteBranches = ws.branches.filter((b) => b.noteId === n.id);
  const targetBr =
    (branchId ? noteBranches.find((b) => b.id === branchId) : null) ||
    noteBranches.find((b) => b.id === n.activeBranchId) ||
    noteBranches[0] ||
    null;

  const branches: BranchDTO[] = noteBranches.map((b) => {
    const cs = ws.commits.filter((c) => c.branchId === b.id);
    const head = cs[cs.length - 1] || null;
    return {
      ...b,
      commitCount: cs.length,
      headHash: head?.hash || null,
    };
  });

  const commits = ws.commits
    .filter((c) => c.noteId === n.id && (!targetBr || c.branchId === targetBr.id))
    .slice()
    .reverse()
    .map((c) => ({
      ...c,
      tags: ws.tags.filter((t) => t.commitId === c.id),
    }));

  const headCommit = commits[0] || null;
  const folder = n.folderId ? ws.folders.find((f) => f.id === n.folderId) || null : null;
  const labels = ws.labels.filter((l) => n.labelIds.includes(l.id));
  const isDirty = headCommit ? headCommit.title !== n.title || headCommit.content !== n.content : true;

  return {
    id: n.id,
    type: n.type,
    title: n.title,
    displayTitle: noteDisplayTitle(n.title, n.content),
    content: n.content,
    eyebrow: n.eyebrow || '',
    lead: n.lead || '',
    meta: n.meta || '',
    recipe: n.recipe || '',
    color: n.color,
    pinned: n.pinned,
    archived: n.archived,
    activeBranchId: targetBr?.id || n.activeBranchId,
    folderId: n.folderId,
    folder: folder ? { id: folder.id, name: folder.name, parentId: folder.parentId, deletedAt: folder.deletedAt } : null,
    createdAt: n.createdAt,
    updatedAt: n.updatedAt,
    deletedAt: n.deletedAt,
    labels,
    branches,
    commits,
    allTags: ws.tags.filter((t) => t.noteId === n.id),
    headCommit,
    isDirty,
  };
}

export function ensureLabelIds(ws: SandboxWorkspaceData, labelIds?: string[], labelNames?: string[]): string[] {
  const result = new Set<string>(labelIds || []);
  for (const rawName of labelNames || []) {
    const clean = rawName.trim().replace(/^#/, '');
    if (!clean) continue;
    let found = ws.labels.find((l) => l.name.toLowerCase() === clean.toLowerCase());
    if (!found) {
      found = { id: uid('lbl'), name: clean };
      ws.labels.push(found);
    }
    result.add(found.id);
  }
  return Array.from(result);
}
