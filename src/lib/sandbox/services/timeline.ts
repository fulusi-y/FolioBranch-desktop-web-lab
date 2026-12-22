import { ApiError } from '../../errors';
import { requirePro } from '../entitlements';
import { activeWs, loadState } from '../store';
import { shortHash } from '../utils';
import { createMinimalZip } from '../zip';
import {
  diffStat,
  folderPath,
  lineDiff,
  noteDisplayTitle,
  type CommitInspectDTO,
  type TimelineEntryDTO,
} from '../../gitkeep';

export const timelineSandbox = {
  getTimeline(limit = 150): TimelineEntryDTO[] {
    const state = loadState();
    const ws = activeWs(state);
    const entries: TimelineEntryDTO[] = [];

    for (const c of ws.commits) {
      const note = ws.notes.find((n) => n.id === c.noteId);
      const branch = ws.branches.find((b) => b.id === c.branchId);
      const parent = c.parentId ? ws.commits.find((p) => p.id === c.parentId) : null;
      const stats = diffStat(lineDiff(parent?.content || '', c.content));
      const fChain = note?.folderId ? folderPath(ws.folders, note.folderId) : [];
      const labels = note ? ws.labels.filter((l) => note.labelIds.includes(l.id)).map((l) => l.name) : [];

      entries.push({
        entryType: 'commit',
        id: c.id,
        hash: c.hash,
        message: c.message,
        createdAt: c.createdAt,
        actionCategory: c.message.startsWith('[新增]')
          ? 'create'
          : c.message.startsWith('[整理]')
            ? 'organize'
            : 'edit',
        isAuto: c.isAuto,
        isInitial: !c.parentId,
        addedLines: stats.added,
        removedLines: stats.removed,
        contentPreview: c.content.split('\n').filter(Boolean).slice(0, 3).join('\n'),
        noteId: c.noteId,
        noteType: note?.type || 'note',
        noteTitle: note ? noteDisplayTitle(note.title, note.content) : noteDisplayTitle(c.title, c.content),
        noteDeleted: Boolean(note?.deletedAt),
        folderId: note?.folderId || null,
        folderName: fChain[fChain.length - 1]?.name || null,
        folderPath: fChain.length > 0 ? fChain.map((f) => f.name).join(' / ') : null,
        noteLabels: labels,
        branchName: branch?.name || 'main',
      });
    }

    for (const ev of ws.events) {
      entries.push({
        entryType: 'event',
        id: ev.id,
        hash: shortHash(ev.id),
        message: ev.message,
        createdAt: ev.createdAt,
        actionCategory: ev.kind === 'hard_delete' ? 'delete' : 'organize',
        kind: ev.kind,
        noteId: ev.noteId,
        noteType: ev.noteType,
        noteTitle: ev.noteTitle,
        noteExists: Boolean(ev.noteId && ws.notes.some((n) => n.id === ev.noteId && !n.deletedAt)),
      });
    }

    entries.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return entries.slice(0, limit);
  },

  getCommitInspect(commitId: string): CommitInspectDTO {
    const state = loadState();
    const ws = activeWs(state);
    const c = ws.commits.find((item) => item.id === commitId);
    if (!c) throw new ApiError('提交记录不存在', { status: 404 });
    const note = ws.notes.find((n) => n.id === c.noteId);
    const branch = ws.branches.find((b) => b.id === c.branchId);
    const branchCommits = ws.commits.filter((x) => x.branchId === c.branchId);
    const head = branchCommits[branchCommits.length - 1];
    const parent = c.parentId ? ws.commits.find((x) => x.id === c.parentId) || null : null;
    const fChain = note?.folderId ? folderPath(ws.folders, note.folderId) : [];

    return {
      commit: { ...c, tags: ws.tags.filter((t) => t.commitId === c.id) },
      parentCommit: parent
        ? {
            id: parent.id,
            hash: parent.hash,
            title: parent.title,
            content: parent.content,
            message: parent.message,
            createdAt: parent.createdAt,
          }
        : null,
      branchName: branch?.name || 'main',
      isHead: head?.id === c.id,
      siblings: branchCommits
        .slice(-12)
        .reverse()
        .map((x) => ({ id: x.id, hash: x.hash, message: x.message, createdAt: x.createdAt })),
      note: {
        id: note?.id || c.noteId,
        type: note?.type || 'note',
        title: note?.title || c.title,
        displayTitle: noteDisplayTitle(note?.title ?? c.title, note?.content ?? c.content),
        color: note?.color || 'default',
        folderId: note?.folderId || null,
        folderPath: fChain.length > 0 ? fChain.map((f) => f.name).join(' / ') : null,
        labels: note ? ws.labels.filter((l) => note.labelIds.includes(l.id)).map((l) => l.name) : [],
        deletedAt: note?.deletedAt || null,
      },
    };
  },

  exportBackup(): Record<string, unknown> {
    const state = loadState();
    return {
      exportedAt: new Date().toISOString(),
      mode: 'browser-sandbox',
      activeWorkspaceId: state.activeWorkspaceId,
      workspaces: state.workspaces,
    };
  },

  downloadMarkdownZip(): void {
    const state = loadState();
    requirePro(
      state,
      'markdownZipExport',
      '整库按目录树结构批量导出 Markdown (.zip) 属于 Pro 专业版能力（免费版支持单篇导出与全库 JSON 备份）'
    );
    const ws = activeWs(state);
    const files: Array<{ name: string; content: string }> = [];
    for (const n of ws.notes) {
      if (n.deletedAt) continue;
      const safeTitle = noteDisplayTitle(n.title, n.content).replace(/[\\/:*?"<>|]/g, '_');
      const dir =
        n.type === 'memo'
          ? 'memos'
          : n.folderId
            ? folderPath(ws.folders, n.folderId)
                .map((f) => f.name.replace(/[\\/:*?"<>|]/g, '_'))
                .join('/') || 'notes'
            : 'notes';
      const labels = ws.labels.filter((l) => n.labelIds.includes(l.id)).map((l) => l.name);
      const fm = `---\ntitle: "${safeTitle}"\ntype: ${n.type}\nlabels: [${labels.map((x) => `"${x}"`).join(', ')}]\n---\n\n`;
      files.push({ name: `${dir}/${safeTitle}-${n.id.slice(-4)}.md`, content: fm + n.content });
    }
    const blob = createMinimalZip(files);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `foliobranch-sandbox-${new Date().toISOString().slice(0, 10)}.zip`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },

};
