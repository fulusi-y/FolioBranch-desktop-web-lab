import { invoke } from '@tauri-apps/api/core';
import { isTauriRuntime } from './runtimeEngine';

/**
 * Open a web checkout in the user's default browser. In the Tauri webview we
 * go through the opener plugin so the payment page is not trapped inside the
 * app window; in a normal browser we use a new tab.
 */
export async function openExternalUrl(url: string): Promise<void> {
  if (isTauriRuntime()) {
    await invoke('open_external_url', { url });
    return;
  }
  window.open(url, '_blank', 'noopener,noreferrer');
}
