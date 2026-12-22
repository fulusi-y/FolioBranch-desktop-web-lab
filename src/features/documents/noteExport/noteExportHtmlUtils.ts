import { getCspNonce } from '../../../lib/cspNonce';

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * The print iframe inherits the app's CSP. Reuse Tauri's build-time nonce so
 * the standalone document's single `<style>` block is still allowed when
 * `style-src` does not include `'unsafe-inline'`.
 */
export function styleNonceAttribute(): string {
  const nonce = getCspNonce();
  return nonce ? ` nonce="${escapeHtml(nonce)}"` : '';
}

/** Collect the app's current CSS, including theme tokens and markdown layout. */
export function collectDocumentCss(): string {
  const chunks: string[] = [];
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      for (const rule of Array.from(sheet.cssRules)) {
        chunks.push(rule.cssText);
      }
    } catch {
      if (sheet.href) chunks.push(`@import url("${sheet.href}");`);
    }
  }
  return chunks.join('\n');
}
