import { api } from '../../lib/api';
import type { FolderDTO } from '../../lib/gitkeep';
import {
  renderSiteIndexHtml,
  renderStandaloneNoteHtml,
  type SiteIndexEntry,
} from './noteExport';

export interface SiteExportProgress {
  done: number;
  total: number;
  title: string;
}

export interface BuiltSitePackage {
  pages: Array<{ path: string; html: string }>;
  noteCount: number;
}

/**
 * Each note page embeds the full application stylesheet. Keep the workspace
 * export inside the backend's 64 MB HTML budget and fail before rendering.
 */
export const SITE_EXPORT_MAX_NOTES = 150;

function siteStem(title: string): string {
  const stem = title
    .trim()
    .replace(/[\\/:*?"<>|#%&\u0000-\u001f]+/g, '-')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^[-.]+|[-.]+$/g, '')
    .slice(0, 64)
    .replace(/^[-.]+|[-.]+$/g, '');
  return stem || 'note';
}

function uniqueStem(title: string, used: Set<string>): string {
  const base = siteStem(title);
  let stem = base;
  let suffix = 2;
  while (used.has(stem.toLowerCase())) {
    stem = `${base}-${suffix}`;
    suffix += 1;
  }
  used.add(stem.toLowerCase());
  return stem;
}

function folderPath(
  folderId: string | null | undefined,
  folders: Map<string, FolderDTO>,
): string {
  if (!folderId) return '未归档';
  const parts: string[] = [];
  const seen = new Set<string>();
  let current: string | null | undefined = folderId;
  while (current && !seen.has(current)) {
    seen.add(current);
    const folder = folders.get(current);
    if (!folder) break;
    parts.unshift(folder.name);
    current = folder.parentId;
  }
  return parts.length > 0 ? parts.join(' / ') : '未归档';
}

function dateLabel(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Build a portable static site: one index page, one HTML page per document,
 * and only the workspace assets those pages reference.
 *
 * Pages live in a flat `notes/` directory so every asset URL is a single
 * `../assets/...` prefix and the zip stays stable across folder renames.
 */
export async function buildWorkspaceSite(options: {
  workspaceName: string;
  onProgress?: (progress: SiteExportProgress) => void;
}): Promise<BuiltSitePackage> {
  const [notes, foldersResponse] = await Promise.all([
    api.listNotes({ type: 'note' }),
    api.listFolders(),
  ]);
  if (notes.length === 0) {
    throw new Error('当前工作区还没有可发布的文档');
  }
  if (notes.length > SITE_EXPORT_MAX_NOTES) {
    throw new Error(
      `站点导出当前最多支持 ${SITE_EXPORT_MAX_NOTES} 篇文档（每页内嵌样式）；请分批导出或先归档部分文档`
    );
  }

  const folders = new Map(foldersResponse.folders.map((folder) => [folder.id, folder]));
  const used = new Set<string>(['index']);
  const planned = notes.map((note) => {
    const title = note.displayTitle || note.title || '未命名文档';
    return { note, title, stem: uniqueStem(title, used) };
  });
  const noteHrefById = new Map(
    planned.map((entry) => [entry.note.id, `${encodeURIComponent(entry.stem)}.html`]),
  );
  const pages: Array<{ path: string; html: string }> = [];
  const indexEntries: SiteIndexEntry[] = [];
  let renderedBytes = 0;
  const renderedLimit = 60 * 1024 * 1024;

  for (let index = 0; index < planned.length; index += 1) {
    const { note, title, stem } = planned[index];
    options.onProgress?.({ done: index, total: planned.length, title });
    const detail = await api.getNote(note.id);
    const html = await renderStandaloneNoteHtml(title, detail.content, {
      eyebrow: detail.eyebrow,
      lead: detail.lead,
      meta: detail.meta,
      assetPrefix: '../',
      siteNav: {
        homeHref: '../index.html',
        workspaceName: options.workspaceName,
      },
      resolveNoteHref: (noteId) => noteHrefById.get(noteId),
    });
    renderedBytes += html.length;
    if (renderedBytes > renderedLimit) {
      throw new Error(
        '站点 HTML 已超过 60 MB；请分批导出或先归档部分文档'
      );
    }
    pages.push({ path: `notes/${stem}.html`, html });
    indexEntries.push({
      title,
      lead: detail.lead,
      meta: detail.meta,
      href: `notes/${encodeURIComponent(stem)}.html`,
      group: folderPath(detail.folderId, folders),
      updatedAt: dateLabel(detail.updatedAt),
    });
  }

  options.onProgress?.({
    done: planned.length,
    total: planned.length,
    title: '生成目录页',
  });
  const indexHtml = renderSiteIndexHtml(options.workspaceName, indexEntries);

  return {
    pages: [{ path: 'index.html', html: indexHtml }, ...pages],
    noteCount: notes.length,
  };
}
