import { getCurrentWindow } from '@tauri-apps/api/window';
import { isTauriRuntime } from './runtimeEngine';

type NativeWindowTheme = 'light' | 'dark';

let requestedTheme: NativeWindowTheme | null = null;
let syncChain: Promise<void> = Promise.resolve();

/**
 * Keep the native desktop window chrome (Windows title bar, macOS app
 * appearance) in sync with FolioBranch's in-app light/dark mode.
 *
 * The OS title bar follows the system app theme by default, which diverges
 * from the UI when the user picks light/dark inside the app. No-op outside a
 * real Tauri webview (web, browser sandbox, E2E, desktop web preview).
 */
export function applyNativeWindowTheme(isDark: boolean): void {
  if (!isTauriRuntime()) return;
  const theme: NativeWindowTheme = isDark ? 'dark' : 'light';
  if (requestedTheme === theme) return;
  requestedTheme = theme;

  syncChain = syncChain
    .then(async () => {
      // Coalesce rapid toggles: skip a queued write that is already stale.
      if (requestedTheme !== theme) return;
      try {
        await getCurrentWindow().setTheme(theme);
      } catch {
        // Missing permission or unsupported platform: keep the UI functional
        // and allow a later call to retry.
        if (requestedTheme === theme) requestedTheme = null;
      }
    })
    .catch(() => {});
}
