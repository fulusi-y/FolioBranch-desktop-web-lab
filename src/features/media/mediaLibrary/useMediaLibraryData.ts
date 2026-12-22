import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { api } from '../../../lib/api';
import type { AssetListItemDTO } from '../../../lib/gitkeep';
import { MEDIA_PAGE_SIZE, type MediaKind } from '../mediaLibraryModel';

export function useMediaLibraryData(accept: 'image' | 'media') {
  const [assets, setAssets] = useState<AssetListItemDTO[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [kind, setKind] = useState<MediaKind>('all');
  const [reloadToken, setReloadToken] = useState(0);
  const requestIdRef = useRef(0);

  useEffect(() => {
    const timer = window.setTimeout(
      () => setDebouncedQuery(query.trim()),
      250,
    );
    return () => window.clearTimeout(timer);
  }, [query]);

  const loadPage = useCallback(
    async (offset: number, append: boolean) => {
      const requestId = ++requestIdRef.current;
      if (append) setLoadingMore(true);
      else {
        setLoading(true);
        setError(null);
      }
      try {
        const page = await api.listAssets({
          query: debouncedQuery,
          kind: accept === 'image' ? 'image' : kind,
          offset,
          limit: MEDIA_PAGE_SIZE,
        });
        if (requestId !== requestIdRef.current) return;
        setAssets((prev) => {
          if (!append) return page.items;
          const known = new Set(prev.map((asset) => asset.relativePath));
          return [
            ...prev,
            ...page.items.filter((asset) => !known.has(asset.relativePath)),
          ];
        });
        setTotal(page.total);
      } catch (err) {
        if (requestId !== requestIdRef.current) return;
        if (append) {
          toast.error(err instanceof Error ? err.message : '加载更多资源失败');
        } else {
          setError(err instanceof Error ? err.message : '读取媒体库失败');
        }
      } finally {
        if (requestId === requestIdRef.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [accept, debouncedQuery, kind],
  );

  useEffect(() => {
    void loadPage(0, false);
  }, [loadPage, reloadToken]);

  return {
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
    reloadToken,
    setReloadToken,
    loadPage,
  };
}

export type MediaLibraryDataState = ReturnType<typeof useMediaLibraryData>;
