import React from 'react';
import {
  Archive,
  ArrowDownLeft,
  Code2,
  Download,
  FileDown,
  FileText,
  FolderInput,
  MoreHorizontal,
  Pin,
  Printer,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { downloadMarkdownFile, noteDisplayTitle } from '../../../../lib/gitkeep';
import type { NoteDocumentState, NotePopoverKind } from '../noteWorkspaceTypes';
import type { NoteExportActionsState } from '../useNoteExportActions';
import type { NoteSaveActionsState } from '../useNoteSaveActions';

interface NoteMoreMenuProps {
  doc: NoteDocumentState;
  readOnly: boolean;
  openPopover: NotePopoverKind;
  setOpenPopover: React.Dispatch<React.SetStateAction<NotePopoverKind>>;
  exportActions: NoteExportActionsState;
  save: NoteSaveActionsState;
}

export const NoteMoreMenu: React.FC<NoteMoreMenuProps> = ({
  doc,
  readOnly,
  openPopover,
  setOpenPopover,
  exportActions,
  save,
}) => {
  const {
    exportingNote,
    supportsNativePdfExport,
    handleExportMarkdownBundle,
    handleExportHtmlBundle,
    handleExportPdf,
    handlePrintNote,
  } = exportActions;
  const { handleDemoteOrPromote, handleDeleteNote } = save;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpenPopover(openPopover === 'more' ? 'none' : 'more')}
        className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-surface-subtle)] dark:hover:bg-[var(--color-surface-subtle)] shrink-0"
        aria-label="更多操作"
      >
        <MoreHorizontal className="h-4 w-4" />
      </button>
      {openPopover === 'more' ? (
        <div
          data-testid="note-more-menu"
          className="absolute right-0 top-full z-40 mt-1.5 w-64 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-1.5 text-xs shadow-xl"
        >
          {!readOnly && doc.boundId && doc.detail ? (
            <>
              <div className="px-2.5 pb-1 pt-1 text-2xs font-semibold uppercase tracking-[0.1em] text-[var(--color-text-faint)]">
                文档
              </div>
              <button
                type="button"
                onClick={async () => {
                  await doc.togglePin();
                  setOpenPopover('none');
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left hover:bg-[var(--color-surface-subtle)]"
              >
                <Pin className="h-3.5 w-3.5 text-[var(--color-text-muted)]" />
                <span>{doc.pinned ? '取消置顶' : '置顶笔记'}</span>
              </button>
              <button
                type="button"
                onClick={async () => {
                  await doc.toggleArchive();
                  setOpenPopover('none');
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left hover:bg-[var(--color-surface-subtle)]"
              >
                <Archive className="h-3.5 w-3.5 text-[var(--color-text-muted)]" />
                <span>{doc.archived ? '取消归档' : '归档'}</span>
              </button>
              <button
                type="button"
                onClick={() => setOpenPopover('folder')}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left hover:bg-[var(--color-surface-subtle)]"
              >
                <FolderInput className="h-3.5 w-3.5 text-[var(--color-text-muted)]" />
                <span>移动文件夹…</span>
              </button>
              <button
                type="button"
                onClick={handleDemoteOrPromote}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left hover:bg-[var(--color-surface-subtle)]"
              >
                <ArrowDownLeft className="h-3.5 w-3.5 text-[var(--color-highlight)]" />
                <span>{doc.detail.type === 'note' ? '降级为小记' : '升级为笔记'}</span>
              </button>
              <div className="my-1 border-t border-[var(--color-border-subtle)]" />
            </>
          ) : null}

          <div className="px-2.5 pb-1 pt-1 text-2xs font-semibold uppercase tracking-[0.1em] text-[var(--color-text-faint)]">
            导出
          </div>
          <button
            type="button"
            onClick={() => {
              downloadMarkdownFile(noteDisplayTitle(doc.title, doc.content), doc.content);
              setOpenPopover('none');
              toast.success('已导出 Markdown 文件');
            }}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left hover:bg-[var(--color-surface-subtle)]"
          >
            <Download className="h-3.5 w-3.5 text-[var(--color-accent)]" />
            <span>导出 .md 文件</span>
          </button>

          <button
            type="button"
            disabled={exportingNote !== null}
            onClick={() => void handleExportMarkdownBundle()}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left hover:bg-[var(--color-surface-subtle)] disabled:opacity-50"
          >
            <FileText className="h-3.5 w-3.5 text-[var(--color-text-muted)]" />
            <span>
              {exportingNote === 'markdown'
                ? '正在打包 Markdown…'
                : '导出 Markdown 资源包'}
            </span>
          </button>

          <button
            type="button"
            disabled={exportingNote !== null}
            onClick={() => void handleExportHtmlBundle()}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left hover:bg-[var(--color-surface-subtle)] disabled:opacity-50"
          >
            <Code2 className="h-3.5 w-3.5 text-[var(--color-text-muted)]" />
            <span>
              {exportingNote === 'html'
                ? '正在生成 HTML…'
                : '导出 HTML 资源包'}
            </span>
          </button>

          {supportsNativePdfExport ? (
            <>
              <button
                type="button"
                disabled={exportingNote !== null}
                onClick={() => void handleExportPdf()}
                title="直接保存为 PDF 文件（A4 分页，保留页脚页码）"
                data-export-id="pdf"
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left hover:bg-[var(--color-surface-subtle)] disabled:opacity-50"
              >
                <FileDown className="h-3.5 w-3.5 text-[var(--color-text-muted)]" />
                <span>
                  {exportingNote === 'pdf'
                    ? '正在生成 PDF…'
                    : '导出 PDF'}
                </span>
              </button>
              <button
                type="button"
                disabled={exportingNote !== null}
                onClick={() => void handlePrintNote()}
                title="打开系统打印对话框（可选择打印机或另存为 PDF）"
                data-export-id="print"
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left hover:bg-[var(--color-surface-subtle)] disabled:opacity-50"
              >
                <Printer className="h-3.5 w-3.5 text-[var(--color-text-muted)]" />
                <span>
                  {exportingNote === 'print' ? '正在准备打印…' : '打印…'}
                </span>
              </button>
            </>
          ) : (
            <button
              type="button"
              disabled={exportingNote !== null}
              onClick={() => void handlePrintNote()}
              title="浏览器环境通过系统打印对话框另存为 PDF；桌面版可直接导出 PDF 文件"
              data-export-id="print"
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left hover:bg-[var(--color-surface-subtle)] disabled:opacity-50"
            >
              <Printer className="h-3.5 w-3.5 text-[var(--color-text-muted)]" />
              <span>
                {exportingNote === 'print'
                  ? '正在准备 PDF…'
                  : '打印 / 另存为 PDF…'}
              </span>
            </button>
          )}

          {!readOnly ? (
            <>
              <div className="my-1 border-t border-[var(--color-border)]" />

              <button
                type="button"
                onClick={handleDeleteNote}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[var(--color-danger)] hover:bg-[color-mix(in_srgb,var(--color-danger)_10%,transparent)]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>移入回收站</span>
              </button>
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};
