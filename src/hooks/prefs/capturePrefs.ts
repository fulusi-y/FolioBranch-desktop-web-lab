import { useCallback, useEffect, useState } from 'react';
import {
  EVT_CAPTURE,
  KEY_CAPTURE_SURFACE,
  LEGACY_CAPTURE_MAP,
} from './prefsConstants';

// ---------- Capture Surface Pref (global + broadcast) ----------
export function loadCaptureSurfacePref(): string {
  try {
    const raw = localStorage.getItem(KEY_CAPTURE_SURFACE) || 'quick';
    return LEGACY_CAPTURE_MAP[raw] ?? raw;
  } catch {
    return 'quick';
  }
}

export function saveCaptureSurfacePref(id: string): void {
  try {
    localStorage.setItem(KEY_CAPTURE_SURFACE, id);
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent(EVT_CAPTURE, { detail: id }));
}

export function useCaptureSurfacePref(): [string, (id: string) => void] {
  const [surfaceId, setSurfaceId] = useState<string>(() => loadCaptureSurfacePref());

  useEffect(() => {
    const handler = () => setSurfaceId(loadCaptureSurfacePref());
    window.addEventListener(EVT_CAPTURE, handler);
    window.addEventListener('storage', handler);
    return () => {
      window.removeEventListener(EVT_CAPTURE, handler);
      window.removeEventListener('storage', handler);
    };
  }, []);

  const update = useCallback((id: string) => {
    saveCaptureSurfacePref(id);
    setSurfaceId(id);
  }, []);

  return [surfaceId, update];
}
