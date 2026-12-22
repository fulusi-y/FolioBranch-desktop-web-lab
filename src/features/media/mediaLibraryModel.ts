import type { AssetListItemDTO, ImportedAssetDTO } from '../../lib/gitkeep';

export type MediaKind = 'all' | 'image' | 'audio' | 'video';

export const MEDIA_FILTERS: { id: MediaKind; label: string }[] = [
  { id: 'all', label: '全部' },
  { id: 'image', label: '图片' },
  { id: 'audio', label: '音频' },
  { id: 'video', label: '视频' },
];

export const MEDIA_PAGE_SIZE = 80;

export function formatAssetSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function asAssetListItem(asset: ImportedAssetDTO): AssetListItemDTO {
  return {
    ...asset,
    referenced: false,
    modifiedAt: '',
    referenceCount: 0,
    historyReferenceCount: 0,
  };
}

export function filtersForAccept(
  accept: 'image' | 'media',
): { id: MediaKind; label: string }[] {
  return accept === 'image'
    ? MEDIA_FILTERS.filter((item) => item.id === 'all' || item.id === 'image')
    : MEDIA_FILTERS;
}

export function isAssetUnreferenced(asset: AssetListItemDTO): boolean {
  return asset.referenceCount === 0 && asset.historyReferenceCount === 0;
}

export function assetReferenceLabel(asset: AssetListItemDTO): string {
  if (asset.referenceCount > 0) return `引用 ${asset.referenceCount} 次`;
  if (asset.historyReferenceCount > 0) return '仅历史版本引用';
  return '未引用';
}

export function assetHistoryHint(asset: AssetListItemDTO): string | undefined {
  return asset.historyReferenceCount > 0
    ? `历史版本另有 ${asset.historyReferenceCount} 处引用`
    : undefined;
}
