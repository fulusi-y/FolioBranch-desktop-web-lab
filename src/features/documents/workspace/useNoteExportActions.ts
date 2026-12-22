import { useState } from 'react';
import { toast } from 'sonner';
import { api } from '../../../lib/api';
import { noteDisplayTitle } from '../../../lib/gitkeep';
import { getDesktopShellInfo, isTauriRuntime } from '../../../lib/runtimeEngine';
import { printStandaloneHtml, renderStandaloneNoteHtml } from '../noteExport';
import type { NoteDocumentState, NotePopoverKind } from './noteWorkspaceTypes';

interface UseNoteExportActionsOptions {
  doc: NoteDocumentState;
  setOpenPopover: React.Dispatch<React.SetStateAction<NotePopoverKind>>;
}

export function useNoteExportActions({ doc, setOpenPopover }: UseNoteExportActionsOptions) {
  const [exportingNote, setExportingNote] = useState<
    'markdown' | 'html' | 'pdf' | 'print' | null
  >(null);

  const noteExportTitle = () => noteDisplayTitle(doc.title, doc.content);
  const noteExportHeader = () => ({
    eyebrow: doc.detail?.eyebrow,
    lead: doc.detail?.lead,
    meta: doc.detail?.meta,
  });

  const handleExportMarkdownBundle = async () => {
    if (exportingNote) return;
    setExportingNote('markdown');
    try {
      await api.downloadNoteMarkdownBundle(
        noteExportTitle(),
        doc.content,
        noteExportHeader()
      );
      toast.success('已导出 Markdown 资源包');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Markdown 导出失败');
    } finally {
      setExportingNote(null);
      setOpenPopover('none');
    }
  };

  const handleExportHtmlBundle = async () => {
    if (exportingNote) return;
    setExportingNote('html');
    try {
      const html = await renderStandaloneNoteHtml(
        noteExportTitle(),
        doc.content,
        noteExportHeader()
      );
      await api.downloadNoteHtmlBundle(noteExportTitle(), html);
      toast.success('已导出 HTML 资源包');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'HTML 导出失败');
    } finally {
      setExportingNote(null);
      setOpenPopover('none');
    }
  };

  // PDF and printing share the same HTML + paged CSS projection, but the
  // desktop interaction is direct: “导出 PDF” writes a .pdf through a native
  // save dialog (WebView2 PrintToPdf), while “打印…” opens the system printer
  // dialog. Browser/web builds have no direct PDF writer and label the print
  // dialog fallback honestly.
  const supportsNativePdfExport =
    isTauriRuntime() && getDesktopShellInfo()?.platform === 'windows';

  const handleExportPdf = async () => {
    if (exportingNote) return;
    setExportingNote('pdf');
    try {
      const html = await renderStandaloneNoteHtml(noteExportTitle(), doc.content, {
        ...noteExportHeader(),
        mode: 'print',
      });
      if (!supportsNativePdfExport) {
        await printStandaloneHtml(html);
        toast.info('已打开打印对话框，请选择“另存为 PDF”');
        return;
      }
      const result = await api.exportNotePdf(noteExportTitle(), html);
      if (!result.canceled) {
        toast.success('PDF 已导出', {
          description: result.path,
        });
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'PDF 导出失败');
    } finally {
      setExportingNote(null);
      setOpenPopover('none');
    }
  };

  const handlePrintNote = async () => {
    if (exportingNote) return;
    setExportingNote('print');
    try {
      const html = await renderStandaloneNoteHtml(noteExportTitle(), doc.content, {
        ...noteExportHeader(),
        mode: 'print',
      });
      await printStandaloneHtml(html);
      toast.info('已打开系统打印对话框');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '打印失败');
    } finally {
      setExportingNote(null);
      setOpenPopover('none');
    }
  };

  return {
    exportingNote,
    supportsNativePdfExport,
    handleExportMarkdownBundle,
    handleExportHtmlBundle,
    handleExportPdf,
    handlePrintNote,
  };
}

export type NoteExportActionsState = ReturnType<typeof useNoteExportActions>;
