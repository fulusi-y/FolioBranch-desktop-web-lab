import React, { useEffect, useState } from 'react';
import { FileText, Folder, RotateCcw, StickyNote, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { dispatchDataChanged, EVT_DATA_CHANGED } from '../hooks/usePrefs';
import { api } from '../lib/api';
import { timeAgo, type FolderDTO, type NoteListItemDTO } from '../lib/gitkeep';

export const TrashPage: React.FC = () => {
  const [notes, setNotes] = useState<NoteListItemDTO[]>([]);
  const [folders, setFolders] = useState<FolderDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const loadTrash = async () => {
    setLoading(true);
    try {
      const [nList, fRes] = await Promise.all([api.listNotes({ trash: true }), api.listFolders(true)]);
      setNotes(nList);
      setFolders(fRes.folders);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '加载回收站失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTrash();
    const handler = () => loadTrash();
    window.addEventListener(EVT_DATA_CHANGED, handler);
    return () => window.removeEventListener(EVT_DATA_CHANGED, handler);
  }, []);

  const restoreNote = async (n: NoteListItemDTO) => {
    try {
      await api.restoreNote(n.id);
      dispatchDataChanged();
      toast.success(`已恢复「${n.displayTitle}」`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '恢复失败');
    }
  };

  const hardDeleteNote = async (n: NoteListItemDTO) => {
    try {
      await api.deleteNote(n.id, true);
      setConfirmId(null);
      dispatchDataChanged();
      toast.success(`已彻底删除「${n.displayTitle}」，历史结构事件保留可读`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '彻底删除失败');
    }
  };

  const restoreFolder = async (f: FolderDTO) => {
    try {
      await api.restoreFolder(f.id);
      dispatchDataChanged();
      toast.success(`已恢复文件夹「${f.name}」`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '恢复文件夹失败');
    }
  };

  const hardDeleteFolder = async (f: FolderDTO) => {
    try {
      await api.deleteFolder(f.id, true);
      setConfirmId(null);
      dispatchDataChanged();
      toast.success(`已彻底删除文件夹「${f.name}」`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '彻底删除失败');
    }
  };

  const total = notes.length + folders.length;

  return (
    <div className="h-full overflow-y-auto bg-transparent">
      <div className="mx-auto max-w-4xl space-y-6 px-6 py-7">
        <div className="border-b border-[var(--color-border)] pb-4">
          <h2 className="folio-page-title font-serif-editorial text-xl font-semibold text-[var(--color-text)]">
            回收站
          </h2>
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">
            已软删除的笔记、小记与文件夹保存在此处。彻底删除后不可恢复，但时间线中的结构事件快照仍可追溯阅读。
          </p>
        </div>

        {loading ? (
          <div className="space-y-3">
            <div className="h-14 animate-pulse rounded-xl bg-[var(--color-surface-subtle)]" />
            <div className="h-14 animate-pulse rounded-xl bg-[var(--color-surface-subtle)]" />
          </div>
        ) : total === 0 ? (
          <div className="ui-archive-empty rounded-xl border border-dashed border-[var(--color-border-strong)] px-6 py-12 text-center">
            <div
              className="ui-perforation mx-auto mb-5 w-40 max-w-full"
              aria-hidden="true"
            />
            <Trash2 className="mx-auto h-6 w-6 text-[var(--color-text-faint)]" />
            <p className="mt-2 text-sm text-[var(--color-text-muted)]">回收站是空的</p>
            <p className="mt-1 text-2xs text-[var(--color-text-faint)]">
              删除的笔记、小记与文件夹会暂存在这里，直到彻底清除。
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {folders.length > 0 ? (
              <section className="space-y-2">
                <h3 className="text-xs font-semibold text-[var(--color-text-muted)]">
                  文件夹（{folders.length}）
                </h3>
                <div className="divide-y divide-[var(--color-border)] rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
                  {folders.map((f) => (
                    <div key={f.id} className="flex items-center justify-between gap-4 px-4 py-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <Folder className="h-4 w-4 shrink-0 text-[var(--color-text-faint)]" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-[var(--color-text)]">{f.name}</p>
                          <p className="text-xs text-[var(--color-text-faint)] tabular-nums">
                            删除于 {f.deletedAt ? timeAgo(f.deletedAt) : '未知'}
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          onClick={() => restoreFolder(f)}
                          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[var(--color-accent-strong)] hover:bg-[color-mix(in_srgb,var(--color-accent)_10%,transparent)]"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>恢复</span>
                        </button>
                        {confirmId === `f-${f.id}` ? (
                          <button
                            type="button"
                            onClick={() => hardDeleteFolder(f)}
                            className="rounded-lg bg-[var(--color-danger)] px-2.5 py-1.5 text-xs font-medium text-[var(--color-on-danger)] hover:bg-[var(--color-danger-strong)]"
                          >
                            确认彻底删除
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmId(`f-${f.id}`)}
                            className="rounded-lg px-2.5 py-1.5 text-xs text-[var(--color-danger)] hover:bg-[color-mix(in_srgb,var(--color-danger)_10%,transparent)]"
                          >
                            彻底删除
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            {notes.length > 0 ? (
              <section className="space-y-2">
                <h3 className="text-xs font-semibold text-[var(--color-text-muted)]">
                  文档与小记（{notes.length}）
                </h3>
                <div className="divide-y divide-[var(--color-border)] rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
                  {notes.map((n) => (
                    <div key={n.id} className="flex items-center justify-between gap-4 px-4 py-3">
                      <div className="flex min-w-0 items-center gap-3">
                        {n.type === 'memo' ? (
                          <StickyNote className="h-4 w-4 shrink-0 text-[var(--color-highlight)]" />
                        ) : (
                          <FileText className="h-4 w-4 shrink-0 text-[var(--color-accent)]" />
                        )}
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-[var(--color-text)]">
                            {n.displayTitle}
                          </p>
                          <p className="text-xs text-[var(--color-text-faint)] tabular-nums">
                            {n.type === 'memo' ? '小记' : '笔记'} · {n.commitCount} 次提交 · 删除于{' '}
                            {n.deletedAt ? timeAgo(n.deletedAt) : '未知'}
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          onClick={() => restoreNote(n)}
                          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[var(--color-accent-strong)] hover:bg-[color-mix(in_srgb,var(--color-accent)_10%,transparent)]"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>恢复</span>
                        </button>
                        {confirmId === `n-${n.id}` ? (
                          <button
                            type="button"
                            onClick={() => hardDeleteNote(n)}
                            className="rounded-lg bg-[var(--color-danger)] px-2.5 py-1.5 text-xs font-medium text-[var(--color-on-danger)] hover:bg-[var(--color-danger-strong)]"
                          >
                            确认彻底删除
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmId(`n-${n.id}`)}
                            className="rounded-lg px-2.5 py-1.5 text-xs text-[var(--color-danger)] hover:bg-[color-mix(in_srgb,var(--color-danger)_10%,transparent)]"
                          >
                            彻底删除
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
};
