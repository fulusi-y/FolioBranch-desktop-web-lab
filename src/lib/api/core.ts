import { invoke } from '@tauri-apps/api/core';
import { ApiError } from '../errors';
import type { EntitlementsDTO } from '../gitkeep';
import { ensureRuntimeMode, isTauriRuntime } from '../runtimeEngine';

function apiErrorFrom(value: unknown): ApiError {
  const obj =
    typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : {};
  return new ApiError(obj.error ? String(obj.error) : '桌面本地引擎请求失败', {
    status: typeof obj.status === 'number' ? obj.status : 500,
    code: obj.code ? String(obj.code) : undefined,
    feature: obj.feature ? String(obj.feature) : undefined,
    entitlements: obj.entitlements as EntitlementsDTO | undefined,
  });
}

async function desktopRequest<T>(url: string, init?: RequestInit): Promise<T> {
  const method = (init?.method || 'GET').toUpperCase();
  let body: unknown;
  if (init?.body) {
    try {
      body = JSON.parse(String(init.body));
    } catch {
      body = {};
    }
  }
  try {
    return await invoke<T>('desktop_api', { method, path: url, body });
  } catch (error) {
    throw apiErrorFrom(error);
  }
}

export async function request<T>(url: string, init?: RequestInit): Promise<T> {
  if (isTauriRuntime()) {
    return desktopRequest<T>(url, init);
  }

  const res = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
  });
  const text = await res.text();
  let data: unknown = {};
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { error: text };
    }
  }
  if (!res.ok) {
    const obj = typeof data === 'object' && data !== null ? (data as Record<string, unknown>) : {};
    const msg = obj.error ? String(obj.error) : `请求失败 (${res.status})`;
    throw new ApiError(msg, {
      status: res.status,
      code: obj.code ? String(obj.code) : undefined,
      feature: obj.feature ? String(obj.feature) : undefined,
      entitlements: obj.entitlements as EntitlementsDTO | undefined,
    });
  }
  return data as T;
}

export async function isSandbox(): Promise<boolean> {
  return (await ensureRuntimeMode()) === 'browser-sandbox';
}

export function noteExportStem(title: string): string {
  const stem = title
    .trim()
    .replace(/[\\/:*?"<>|]+/g, '-')
    .replace(/\s+/g, ' ')
    .slice(0, 80)
    .trim();
  return stem || 'note';
}

export async function postExportZip(path: string, body: unknown): Promise<Uint8Array> {
  const res = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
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
  return new Uint8Array(await res.arrayBuffer());
}

export function downloadBytes(
  bytes: Uint8Array,
  type: string,
  filename: string
): void {
  const blob = new Blob([bytes as unknown as BlobPart], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function downloadText(text: string, type: string, filename: string): void {
  downloadBytes(new TextEncoder().encode(text), type, filename);
}
