import type { Editor } from '@tiptap/react';
import type { ImportedAssetDTO } from '../../lib/gitkeep';

export const MEDIA_LIBRARY_EVENT = 'foliobranch:open-media-library';
export const MEDIA_ASSET_DRAG_MIME = 'application/x-foliobranch-assets';

export interface MediaAssetDragPayload {
  assets: ImportedAssetDTO[];
}

export function writeMediaAssetDragData(
  dataTransfer: DataTransfer,
  assets: ImportedAssetDTO[],
): void {
  dataTransfer.effectAllowed = 'copy';
  dataTransfer.setData(
    MEDIA_ASSET_DRAG_MIME,
    JSON.stringify({ assets } satisfies MediaAssetDragPayload),
  );
  dataTransfer.setData('text/plain', assets.map((asset) => asset.relativePath).join('\n'));
}

export function readMediaAssetDragData(
  dataTransfer: DataTransfer,
): ImportedAssetDTO[] {
  if (!dataTransfer.types.includes(MEDIA_ASSET_DRAG_MIME)) return [];
  try {
    const parsed = JSON.parse(
      dataTransfer.getData(MEDIA_ASSET_DRAG_MIME),
    ) as Partial<MediaAssetDragPayload>;
    if (!Array.isArray(parsed.assets)) return [];
    return parsed.assets.filter(
      (asset): asset is ImportedAssetDTO =>
        Boolean(asset) &&
        typeof asset.relativePath === 'string' &&
        typeof asset.mimeType === 'string',
    );
  } catch {
    return [];
  }
}

export type MediaLibraryMode = 'insert' | 'replace';

export interface MediaLibraryPickOptions {
  /** Replace every current-note reference to the asset being replaced. */
  replaceAll?: boolean;
}

export interface MediaLibraryRequest {
  mode: MediaLibraryMode;
  /** Enable checkbox-style multi-select; used by the gallery picker. */
  multiple?: boolean;
  onPick: (asset: ImportedAssetDTO, options?: MediaLibraryPickOptions) => void;
  onPickMany?: (assets: ImportedAssetDTO[]) => void;
}

/**
 * Open the media library for the editor that owns the current selection.
 * The event bubbles from the ProseMirror DOM to RichMarkdownEditor's host,
 * which owns the dialog. This keeps command handlers free of React state.
 */
export function openMediaLibrary(
  editor: Editor,
  request: MediaLibraryRequest,
): void {
  editor.view.dom.dispatchEvent(
    new CustomEvent<MediaLibraryRequest>(MEDIA_LIBRARY_EVENT, {
      bubbles: true,
      detail: request,
    }),
  );
}
