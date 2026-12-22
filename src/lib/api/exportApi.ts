import { invoke } from '@tauri-apps/api/core';
import { browserSandbox } from '../browserSandbox';
import { ApiError } from '../errors';
import type { EntitlementsDTO } from '../gitkeep';
import { isTauriRuntime } from '../runtimeEngine';
import {
  downloadBytes,
  downloadText,
  isSandbox,
  noteExportStem,
  postExportZip,
} from './core';

export const exportApi = {
  async downloadNoteMarkdownBundle(
    title: string,
    content: string,
    header: { eyebrow?: string; lead?: string; meta?: string } = {}
  ): Promise<void> {
    const stem = noteExportStem(title);
    if (await isSandbox()) {
      downloadText(content, 'text/markdown;charset=utf-8', `${stem}.md`);
      return;
    }
    if (isTauriRuntime()) {
      const bytes = await invoke<number[]>('desktop_export_note_markdown', {
        title,
        content,
        eyebrow: header.eyebrow || null,
        lead: header.lead || null,
        meta: header.meta || null,
      });
      downloadBytes(
        new Uint8Array(bytes),
        'application/zip',
        `${stem}-markdown.zip`
      );
      return;
    }
    const bytes = await postExportZip('/api/export/note-markdown', {
      title,
      content,
      eyebrow: header.eyebrow || '',
      lead: header.lead || '',
      meta: header.meta || '',
    });
    downloadBytes(bytes, 'application/zip', `${stem}-markdown.zip`);
  },

  async downloadNoteHtmlBundle(title: string, html: string): Promise<void> {
    const stem = noteExportStem(title);
    if (await isSandbox()) {
      downloadText(html, 'text/html;charset=utf-8', `${stem}.html`);
      return;
    }
    if (isTauriRuntime()) {
      const bytes = await invoke<number[]>('desktop_export_note_html', {
        title,
        html,
      });
      downloadBytes(
        new Uint8Array(bytes),
        'application/zip',
        `${stem}-html.zip`
      );
      return;
    }
    const bytes = await postExportZip('/api/export/note-html', { title, html });
    downloadBytes(bytes, 'application/zip', `${stem}-html.zip`);
  },

  async exportNotePdf(
    title: string,
    html: string
  ): Promise<{ canceled: boolean; path?: string }> {
    if (!isTauriRuntime()) {
      throw new ApiError('当前环境不支持直接导出 PDF 文件；请使用打印功能。', {
        status: 400,
      });
    }
    const result = await invoke<{ canceled?: boolean; path?: string }>(
      'desktop_export_note_pdf',
      { title, html }
    );
    return {
      canceled: Boolean(result?.canceled),
      path: result?.path,
    };
  },

  async downloadSiteBundle(
    pages: Array<{ path: string; html: string }>
  ): Promise<void> {
    if (await isSandbox()) {
      throw new ApiError('Web 演示模式不支持整库站点导出；请使用桌面版或本地引擎。', {
        status: 400,
      });
    }
    const filename = `foliobranch-site-${new Date().toISOString().slice(0, 10)}.zip`;
    if (isTauriRuntime()) {
      const bytes = await invoke<number[]>('desktop_export_site_bundle', { pages });
      downloadBytes(new Uint8Array(bytes), 'application/zip', filename);
      return;
    }
    const bytes = await postExportZip('/api/export/site-bundle', { pages });
    downloadBytes(bytes, 'application/zip', filename);
  },

  async downloadMarkdownZip(): Promise<void> {
    if (await isSandbox()) {
      browserSandbox.downloadMarkdownZip();
      return;
    }
    if (isTauriRuntime()) {
      const bytes = await invoke<number[]>('desktop_export_markdown_zip');
      const blob = new Blob([new Uint8Array(bytes)], { type: 'application/zip' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `foliobranch-markdown-${new Date().toISOString().slice(0, 10)}.zip`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
      return;
    }
    const res = await fetch('/api/export/markdown-zip');
    if (!res.ok) {
      let obj: Record<string, unknown> = {};
      try {
        obj = (await res.json()) as Record<string, unknown>;
      } catch {
        // ignore
      }
      throw new ApiError(obj.error ? String(obj.error) : `导出失败 (${res.status})`, {
        status: res.status,
        code: obj.code ? String(obj.code) : undefined,
        feature: obj.feature ? String(obj.feature) : undefined,
        entitlements: obj.entitlements as EntitlementsDTO | undefined,
      });
    }
    const blob = await res.blob();
    const disp = res.headers.get('Content-Disposition') || '';
    const match = disp.match(/filename="?([^"]+)"?/i);
    const filename = match ? match[1] : `foliobranch-markdown-${new Date().toISOString().slice(0, 10)}.zip`;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },
};
