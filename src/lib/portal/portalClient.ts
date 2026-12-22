import { invoke } from '@tauri-apps/api/core';
import { getDesktopShellInfo, isTauriRuntime } from '../runtimeEngine';

export function getPortalApiBaseUrl(): string {
  const runtimeOverride = (
    window as unknown as { __FOLIOBRANCH_PORTAL_API__?: string }
  ).__FOLIOBRANCH_PORTAL_API__?.trim();
  const desktopPortalUrl = getDesktopShellInfo()?.portalUrl?.trim();
  const raw =
    runtimeOverride ||
    desktopPortalUrl ||
    (import.meta.env.VITE_PORTAL_API_URL as string | undefined)?.trim() ||
    '';
  if (!raw) return '';
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return '';
    if (
      parsed.protocol === 'http:' &&
      !['127.0.0.1', 'localhost', '[::1]', '::1'].includes(parsed.hostname)
    ) {
      return '';
    }
    return raw.replace(/\/+$/, '');
  } catch {
    return '';
  }
}

function bearerToken(headers?: HeadersInit): string | undefined {
  if (!headers) return undefined;
  const authorization = new Headers(headers).get('Authorization');
  if (!authorization?.toLowerCase().startsWith('bearer ')) return undefined;
  const token = authorization.slice(7).trim();
  return token || undefined;
}

export async function portalRequest<T>(path: string, init?: RequestInit): Promise<T> {
  if (isTauriRuntime()) {
    // Desktop keeps the WebView on a closed CSP: cloud traffic goes through
    // the Rust portal proxy instead of connect-src https:.
    const method = (init?.method || 'GET').toUpperCase();
    let body: unknown = null;
    if (init?.body) {
      try {
        body = JSON.parse(String(init.body));
      } catch {
        body = null;
      }
    }
    const result = await invoke<{
      status: number;
      data: T & { error?: string };
    }>('portal_request', {
      method,
      path,
      body,
      token: bearerToken(init?.headers) ?? null,
    });
    if (result.status < 200 || result.status >= 300) {
      const message =
        typeof result.data?.error === 'string' && result.data.error.trim()
          ? result.data.error
          : '账户服务暂时不可用，请稍后重试';
      throw new Error(message);
    }
    return result.data;
  }

  const base = getPortalApiBaseUrl();
  const response = await fetch(`${base}${path}`, {
    ...init,
    headers: {
      Accept: 'application/json',
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...init?.headers,
    },
  });
  const data = (await response.json().catch(() => ({}))) as T & {
    error?: string;
    code?: string;
  };
  if (!response.ok) {
    const message =
      typeof data.error === 'string' && data.error.trim()
        ? data.error
        : '账户服务暂时不可用，请稍后重试';
    throw new Error(message);
  }
  return data as T;
}
