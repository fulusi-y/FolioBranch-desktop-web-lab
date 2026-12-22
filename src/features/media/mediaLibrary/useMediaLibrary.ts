import { useEffect, useState } from 'react';
import type React from 'react';
import { toast } from 'sonner';
import { api } from '../../../lib/api';
import type { AssetListItemDTO, ImportedAssetDTO } from '../../../lib/gitkeep';
import {
  writeMediaAssetDragData,
  type MediaLibraryMode,
  type MediaLibraryPickOptions,
} from '../mediaLibrary';
import {
  asAssetListItem,
  filtersForAccept,
} from '../mediaLibraryModel';
import { useMediaLibraryData } from './useMediaLibraryData';

export interface MediaLibraryDialogProps {
  mode: MediaLibraryMode;
  /** The image action only accepts images; other media can use the same shell later. */
  accept?: 'image' | 'media';
  multiple?: boolean;
  onPick: (asset: ImportedAssetDTO, options?: MediaLibraryPickOptions) => void;
  onPickMany?: (assets: ImportedAssetDTO[]) => void;
  onClose: () => void;
}

export function useMediaLibrary({
  mode,
  accept = 'image',
  multiple = false,
  onPick,
  onPickMany,
  onClose,
}: MediaLibraryDialogProps) {
  const data = useMediaLibraryData(accept);
  const {
    assets,
    setAssets,
    total,
    setTotal,
    loading,
    loadingMore,
    error,
    query,
    setQuery,
    debouncedQuery,
    setDebouncedQuery,
    kind,
    setKind,
    setReloadToken,
    loadPage,
  } = data;

  const [uploading, setUploading] = useState(false);
  const [replaceAll, setReplaceAll] = useState(false);
  const [deletingPath, setDeletingPath] = useState<string | null>(null);
  const [selectedAssets, setSelectedAssets] = useState<AssetListItemDTO[]>([]);
  const [draggingAsset, setDraggingAsset] = useState(false);

  useEffect(() => {
    if (!draggingAsset) return;
    const reset = () => setDraggingAsset(false);
    window.addEventListener('dragend', reset);
    window.addEventListener('drop', reset);
    return () => {
      window.removeEventListener('dragend', reset);
      window.removeEventListener('drop', reset);
    };
  }, [draggingAsset]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      onClose();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  const filters = filtersForAccept(accept);

  const toggleSelection = (asset: AssetListItemDTO) => {
    setSelectedAssets((prev) =>
      prev.some((item) => item.relativePath === asset.relativePath)
        ? prev.filter((item) => item.relativePath !== asset.relativePath)
        : [...prev, asset],
    );
  };

  const copyPath = async (asset: AssetListItemDTO) => {
    try {
      await navigator.clipboard.writeText(asset.relativePath);
      toast.success('已复制资源相对路径');
    } catch {
      toast.error('复制失败，请重试');
    }
  };

  const commitSelection = () => {
    if (selectedAssets.length === 0) return;
    if (onPickMany) {
      onPickMany(selectedAssets);
      return;
    }
    for (const asset of selectedAssets) onPick(asset);
  };

  const startAssetDrag = (
    event: React.DragEvent,
    asset: AssetListItemDTO,
  ) => {
    const dragged =
      multiple &&
      selectedAssets.some((item) => item.relativePath === asset.relativePath)
        ? selectedAssets
        : [asset];
    writeMediaAssetDragData(event.dataTransfer, dragged);
    setDraggingAsset(true);
  };

  const uploadNew = async () => {
    if (uploading) return;
    setUploading(true);
    try {
      if (multiple) {
        const imported = await api.importImages();
        if (imported.length === 0) return;
        setSelectedAssets((prev) => {
          const next = [...prev];
          for (const asset of imported) {
            if (
              !next.some((item) => item.relativePath === asset.relativePath)
            ) {
              next.push(asAssetListItem(asset));
            }
          }
          return next;
        });
        setQuery('');
        setDebouncedQuery('');
        setKind('all');
        setReloadToken((value) => value + 1);
        return;
      }
      const asset = await api.importAsset('image');
      if (asset) {
        onPick(asset, { replaceAll: mode === 'replace' && replaceAll });
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '上传图片失败');
    } finally {
      setUploading(false);
    }
  };

  const deleteAsset = async (asset: AssetListItemDTO) => {
    if (deletingPath) return;
    setDeletingPath(asset.relativePath);
    try {
      await api.deleteAsset(asset.relativePath);
      setAssets((prev) =>
        prev.filter((item) => item.relativePath !== asset.relativePath),
      );
      setTotal((prev) => Math.max(0, prev - 1));
      setSelectedAssets((prev) =>
        prev.filter((item) => item.relativePath !== asset.relativePath),
      );
      toast.success('已删除未引用资源');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '删除资源失败');
      // The asset may have become referenced while the dialog was open.
      void loadPage(0, false);
    } finally {
      setDeletingPath(null);
    }
  };

  return {
    mode,
    accept,
    multiple,
    assets,
    total,
    loading,
    loadingMore,
    uploading,
    error,
    query,
    setQuery,
    debouncedQuery,
    kind,
    setKind,
    replaceAll,
    setReplaceAll,
    deletingPath,
    selectedAssets,
    setSelectedAssets,
    draggingAsset,
    setDraggingAsset,
    filters,
    loadPage,
    toggleSelection,
    copyPath,
    commitSelection,
    startAssetDrag,
    uploadNew,
    deleteAsset,
    onPick,
    onClose,
  };
}

export type MediaLibraryState = ReturnType<typeof useMediaLibrary>;
