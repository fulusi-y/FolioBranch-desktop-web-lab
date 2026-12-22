import type { NoteDetailDTO, NoteType } from '../../lib/gitkeep';
import type { DocumentWorkingSnapshot } from './types';

export function hasDraftContent(title: string, content: string): boolean {
  return Boolean(title.trim() || content.trim());
}

export function isWorkingTreeDirty(
  snapshot: Pick<DocumentWorkingSnapshot, 'title' | 'content' | 'headTitle' | 'headContent'>,
): boolean {
  return snapshot.title !== snapshot.headTitle || snapshot.content !== snapshot.headContent;
}

export function isPersistedWorkingCopy(
  detail: NoteDetailDTO | null,
  title: string,
  content: string,
): boolean {
  return Boolean(detail && title === detail.title && content === detail.content);
}

export function defaultCreateCommitMessage(type: NoteType): string {
  return type === 'memo' ? '[新增] 记录小记' : '[新增] 创建笔记';
}

export function defaultEditCommitMessage(type: NoteType, isAuto: boolean): string {
  if (isAuto) return '[修改] 自动备份';
  return type === 'memo' ? '[修改] 更新小记' : '[修改] 更新内容';
}
