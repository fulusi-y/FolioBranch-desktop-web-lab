/**
 * Read the CSP nonce Tauri injects into the built HTML.
 *
 * Tauri adds a nonce to its own script/style tags and includes the matching
 * source in the CSP. Dynamically created `<style>` elements (appearance packs,
 * print documents) must reuse that nonce when `style-src` no longer allows
 * `'unsafe-inline'`. Web/self-hosted builds have no CSP nonce; callers fall
 * back to normal inline styles there.
 */
export function getCspNonce(): string | undefined {
  if (typeof document === 'undefined') return undefined;
  const element = document.querySelector<HTMLScriptElement | HTMLStyleElement>(
    'script[nonce], style[nonce]',
  );
  // CSP hides the content attribute; the IDL `nonce` property still exposes it.
  const nonce = element?.nonce?.trim();
  return nonce || undefined;
}
