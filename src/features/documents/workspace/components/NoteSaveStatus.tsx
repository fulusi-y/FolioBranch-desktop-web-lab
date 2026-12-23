import React from 'react';
import type { NoteDocumentState, NotePopoverKind } from '../noteWorkspaceTypes';

interface NoteSaveStatusProps {
  doc: NoteDocumentState;
  charCount: number;
  openPopover: NotePopoverKind;
  setOpenPopover: React.Dispatch<React.SetStateAction<NotePopoverKind>>;
  executeDiscard: () => Promise<void>;
}

export const NoteSaveStatus: React.FC<NoteSaveStatusProps> = ({
  doc,
  charCount,
  openPopover,
  setOpenPopover,
  executeDiscard,
}) => (
    <div className="hidden 2xl:flex items-center gap-1.5 text-2xs text-[var(--color-text-faint)] whitespace-nowrap shrink-0">
      <span className="mx-0.5 h-3.5 w-px bg-[color-mix(in_srgb,var(--color-border)_60%,transparent)]" aria-hidden="true" />
      {doc.saveState === 'error' ? (
        <>
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-danger)]" />
          <span
            className="text-[var(--color-danger)]"
            title={doc.saveError ?? '自动保存失败'}
          >
            保存失败
          </span>
          <button
            type="button"
            onClick={() => void doc.retrySave()}
            className="ml-1 rounded px-1.5 py-0.5 text-[var(--color-text-muted)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)]"
          >
            重试
          </button>
        </>
      ) : doc.isDirty ? (
        <>
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-highlight)]" />
          <span className="text-[var(--color-highlight-strong)]">未保存</span>
          {doc.boundId ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenPopover(openPopover === 'discard' ? 'none' : 'discard')}
                className="ml-1 rounded px-1.5 py-0.5 text-[var(--color-text-muted)] hover:bg-[color-mix(in_srgb,var(--color-danger)_10%,transparent)] hover:text-[var(--color-danger)]"
              >
                还原
              </button>
              {openPopover === 'discard' ? (
                <div className="absolute left-0 top-full z-40 mt-1.5 w-60 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 shadow-xl">
                  <p className="text-xs font-medium text-[var(--color-text)]">确认还原未保存修改？</p>
                  <p className="mt-1 text-2xs text-[var(--color-text-muted)] whitespace-normal">
                    将恢复到最新提交 {doc.detail?.headCommit?.hash}。
                  </p>
                  <div className="mt-3 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setOpenPopover('none')}
                      className="rounded-lg px-2.5 py-1 text-xs text-[var(--color-text-muted)] hover:bg-[var(--color-surface-subtle)]"
                    >
                      取消
                    </button>
                    <button
                      type="button"
                      onClick={executeDiscard}
                      className="rounded-lg bg-[var(--color-danger)] px-2.5 py-1 text-xs font-medium text-[var(--color-on-danger)] hover:bg-[var(--color-danger-strong)]"
                    >
                      确认还原
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}
        </>
      ) : doc.detail?.headCommit ? (
        <span className="font-mono tabular-nums" title="当前内容与最新提交同步">
          {doc.detail.headCommit.hash}
        </span>
      ) : (
        <span>空白草稿</span>
      )}
      {charCount > 0 ? (
        <>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{charCount} 字</span>
        </>
      ) : null}
    </div>
);
