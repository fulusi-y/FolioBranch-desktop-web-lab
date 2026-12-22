import type { ImportedAssetDTO } from '../gitkeep';

/** Strip the content-hash prefix so alt text stays human readable. */
export function assetDisplayName(asset: ImportedAssetDTO): string {
  return asset.fileName.replace(/^[a-f0-9]{12}-/, '') || asset.originalName || 'asset';
}

export interface GalleryImage {
  src: string;
  alt?: string;
}

const PASTE_EXTENSIONS: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
  'image/bmp': 'bmp',
  'audio/mpeg': 'mp3',
  'audio/wav': 'wav',
  'audio/x-wav': 'wav',
  'audio/ogg': 'ogg',
  'audio/mp4': 'm4a',
  'audio/flac': 'flac',
  'audio/opus': 'opus',
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'video/quicktime': 'mov',
  'video/ogg': 'ogv',
};

const PASTE_FILE_EXTENSIONS = new Set(Object.values(PASTE_EXTENSIONS));

export function isSupportedClipboardAsset(type: string): boolean {
  const normalized = type.toLowerCase();
  return (
    normalized.startsWith('image/') ||
    normalized.startsWith('audio/') ||
    normalized.startsWith('video/')
  );
}

/** Clipboard blobs often have an empty or generic name; build a safe one. */
export function clipboardAssetName(blob: Blob): string {
  const fromName =
    blob instanceof File ? blob.name.split('.').pop()?.toLowerCase() : undefined;
  const extension =
    PASTE_EXTENSIONS[blob.type.toLowerCase()] ||
    (fromName && PASTE_FILE_EXTENSIONS.has(fromName) ? fromName : 'png');
  const suffix = Math.random().toString(36).slice(2, 6);
  return `pasted-${Date.now()}-${suffix}.${extension}`;
}
