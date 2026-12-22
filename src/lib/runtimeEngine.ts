import { useEffect, useState } from 'react';

export type RuntimeEngineMode = 'local-engine' | 'browser-sandbox';

export interface DesktopShellInfo {
  runtime: 'tauri';
  version?: string;
  platform?: string;
  arch?: string;
  machineId?: string;
  portalUrl?: string;
  engineUrl?: string;
}

export function getDesktopShellInfo(): DesktopShellInfo | null {
  if (typeof window === 'undefined') return null;
  const info = (window as unknown as { __FOLIOBRANCH_DESKTOP__?: DesktopShellInfo })
    .__FOLIOBRANCH_DESKTOP__;
  return info && info.runtime === 'tauri' ? info : null;
}

export function isDesktopShell(): boolean {
  return getDesktopShellInfo() !== null;
}

/**
 * True only inside an actual Tauri webview, where IPC is injected. The marker
 * alone is also used by headless tests and the web preview to exercise desktop
 * layout, so data access must not assume `invoke` exists just because
 * `isDesktopShell()` is true.
 */
export function isTauriRuntime(): boolean {
  if (typeof window === 'undefined') return false;
  return '__TAURI_INTERNALS__' in (window as unknown as Record<string, unknown>);
}

let cachedMode: RuntimeEngineMode | null = null;
let inflightProbe: Promise<RuntimeEngineMode> | null = null;
const listeners = new Set<(mode: RuntimeEngineMode) => void>();

const SANDBOX_SESSION_KEY = 'foliobranch.sandboxEntered';

function isExplicitSandboxQuery(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const sp = new URLSearchParams(window.location.search);
    const mode = sp.get('mode');
    return mode === 'demo' || mode === 'sandbox' || sp.get('sandbox') === '1';
  } catch {
    return false;
  }
}

export function getCachedRuntimeMode(): RuntimeEngineMode | null {
  return cachedMode;
}

export function isBrowserSandboxMode(): boolean {
  return cachedMode === 'browser-sandbox';
}

function setCachedMode(next: RuntimeEngineMode): RuntimeEngineMode {
  cachedMode = next;
  listeners.forEach((cb) => cb(next));
  return next;
}

export async function ensureRuntimeMode(): Promise<RuntimeEngineMode> {
  if (cachedMode !== null) return cachedMode;
  if (inflightProbe) return inflightProbe;

  inflightProbe = (async () => {
    if (isDesktopShell() && isTauriRuntime()) {
      return setCachedMode('local-engine');
    }
    if (isExplicitSandboxQuery()) {
      return setCachedMode('browser-sandbox');
    }

    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? window.setTimeout(() => controller.abort(), 1400) : null;
    try {
      const res = await fetch('/api/health', {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: controller?.signal,
      });
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      if (!res.ok || !ct.includes('application/json')) {
        return setCachedMode('browser-sandbox');
      }
      const data = (await res.json()) as { ok?: boolean; engine?: string };
      if (data && data.ok === true) {
        return setCachedMode('local-engine');
      }
      return setCachedMode('browser-sandbox');
    } catch {
      return setCachedMode('browser-sandbox');
    } finally {
      if (timer !== null) window.clearTimeout(timer);
      inflightProbe = null;
    }
  })();

  return inflightProbe;
}

export function useRuntimeMode(): {
  mode: RuntimeEngineMode | null;
  isSandbox: boolean;
  isLocalEngine: boolean;
} {
  const [mode, setMode] = useState<RuntimeEngineMode | null>(() => cachedMode);

  useEffect(() => {
    let active = true;
    const sub = (next: RuntimeEngineMode) => {
      if (active) setMode(next);
    };
    listeners.add(sub);
    ensureRuntimeMode().then((resolved) => {
      if (active) setMode(resolved);
    });
    return () => {
      active = false;
      listeners.delete(sub);
    };
  }, []);

  return {
    mode,
    isSandbox: mode === 'browser-sandbox',
    isLocalEngine: mode === 'local-engine',
  };
}

export function hasEnteredSandboxSession(): boolean {
  try {
    return sessionStorage.getItem(SANDBOX_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function markSandboxSessionEntered(): void {
  try {
    sessionStorage.setItem(SANDBOX_SESSION_KEY, '1');
  } catch {
    // ignore storage errors
  }
}
