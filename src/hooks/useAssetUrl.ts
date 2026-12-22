import { useContext, useEffect, useState } from 'react';
import { convertFileSrc, invoke } from '@tauri-apps/api/core';
import { isTauriRuntime } from '../lib/runtimeEngine';
import { AssetUrlModeContext } from '../components/ui/AssetUrlMode';

const resolvedCache = new Map<string, string>();
const inflight = new Map<string, Promise<string>>();

/** Drop cached absolute paths when the active workspace changes. */
export function clearAssetUrlCache(): void {
  resolvedCache.clear();
  inflight.clear();
}

function isWorkspaceAsset(src: string): boolean {
  return (
    src.startsWith('assets/') ||
    src.startsWith('./assets/') ||
    src.startsWith('/assets/')
  );
}

function isRemoteMediaUrl(src: string): boolean {
  return /^https:\/\//i.test(src.trim());
}

async function resolveAsset(src: string): Promise<string> {
  const cached = resolvedCache.get(src);
  if (cached) return cached;
  let pending = inflight.get(src);
  if (!pending) {
    pending = invoke<string>('desktop_resolve_asset', { path: src })
      .then((absolute) => {
        const url = convertFileSrc(absolute);
        resolvedCache.set(src, url);
        return url;
      })
      .finally(() => inflight.delete(src));
    inflight.set(src, pending);
  }
  return pending;
}

/**
 * Cache a remote image/audio/video through the Rust proxy.
 *
 * Desktop CSP no longer allows `https:` media directly. Rust validates the
 * URL, blocks private hosts, downloads a bounded response into the media
 * cache, and returns a scoped asset path the WebView can load.
 */
async function resolveRemoteMedia(src: string): Promise<string> {
  const cached = resolvedCache.get(src);
  if (cached) return cached;
  let pending = inflight.get(src);
  if (!pending) {
    pending = invoke<string>('desktop_cache_remote_media', { url: src })
      .then((absolute) => {
        const url = convertFileSrc(absolute);
        resolvedCache.set(src, url);
        return url;
      })
      .finally(() => inflight.delete(src));
    inflight.set(src, pending);
  }
  return pending;
}

/**
 * Resolve a workspace asset for export/print.
 *
 * Web/self-hosted pages can keep a root-relative `/assets/...` URL. Desktop
 * must go through the scoped asset protocol; a raw `assets/...` URL would
 * resolve against `tauri.localhost` and miss the user's workspace.
 */
export async function resolveWorkspaceAssetUrl(src: string): Promise<string> {
  const normalized = (src || '').trim();
  if (!isWorkspaceAsset(normalized)) return normalized;
  const canonical = normalized.replace(/^\.?\//, '');
  if (!isTauriRuntime()) return `/${canonical}`;
  return resolveAsset(canonical);
}

/**
 * Resolve a remote media URL for export/print. Web keeps the original URL;
 * desktop caches it through Rust so the print frame never needs `https:`.
 */
export async function resolveRemoteMediaUrl(src: string): Promise<string> {
  const normalized = (src || '').trim();
  if (!isRemoteMediaUrl(normalized)) return normalized;
  if (!isTauriRuntime()) return normalized;
  return resolveRemoteMedia(normalized);
}

export interface AssetResolution {
  url: string;
  /** True while a workspace-relative `assets/...` path is being resolved. */
  resolving: boolean;
}

/**
 * Resolve a Markdown-relative workspace asset (`assets/...`) to a WebView URL.
 * External URLs and the browser sandbox pass through unchanged. Desktop uses
 * Tauri's asset protocol with a scoped absolute path.
 */
export function useAssetResolution(src?: string | null): AssetResolution {
  const normalized = (src || '').trim();
  const rawMode = useContext(AssetUrlModeContext) === 'raw';
  const resolvable =
    isWorkspaceAsset(normalized) || isRemoteMediaUrl(normalized);
  const cached = resolvedCache.get(normalized);
  const [state, setState] = useState<AssetResolution>(() => ({
    url:
      rawMode
        ? normalized
        : cached ||
          (isTauriRuntime() && isRemoteMediaUrl(normalized) ? '' : normalized),
    resolving:
      !rawMode &&
      !!normalized &&
      !cached &&
      resolvable &&
      isTauriRuntime(),
  }));

  useEffect(() => {
    let cancelled = false;
    if (
      rawMode ||
      !normalized ||
      !resolvable ||
      !isTauriRuntime()
    ) {
      setState({ url: normalized, resolving: false });
      return () => {
        cancelled = true;
      };
    }
    const cachedUrl = resolvedCache.get(normalized);
    if (cachedUrl) {
      setState({ url: cachedUrl, resolving: false });
      return () => {
        cancelled = true;
      };
    }
    setState((prev) => ({
      url:
        prev.url ||
        (isRemoteMediaUrl(normalized) ? '' : normalized),
      resolving: true,
    }));
    const resolver = isWorkspaceAsset(normalized)
      ? resolveAsset(normalized)
      : resolveRemoteMedia(normalized);
    resolver
      .then((url) => {
        if (!cancelled) setState({ url, resolving: false });
      })
      .catch(() => {
        if (!cancelled) setState({ url: normalized, resolving: false });
      });
    return () => {
      cancelled = true;
    };
  }, [normalized, rawMode, resolvable]);

  return state;
}

export function useAssetUrl(src?: string | null): string {
  return useAssetResolution(src).url;
}
