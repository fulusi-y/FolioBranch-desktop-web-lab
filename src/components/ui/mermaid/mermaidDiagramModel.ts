import { getCspNonce } from '../../../lib/cspNonce';

export interface MermaidImage {
  url: string;
  /** Base64 SVG kept for portable HTML/PDF export. */
  encoded: string;
}

export function encodeSvg(svg: string): string {
  const bytes = new TextEncoder().encode(svg);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

export function normalizeCssColor(value: string): string {
  const normalized = value.trim();
  const srgb = /^color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?\)$/i.exec(
    normalized,
  );
  if (srgb) {
    const [r, g, b] = [srgb[1], srgb[2], srgb[3]].map((channel) =>
      Math.round(Number(channel) * 255),
    );
    const alpha = srgb[4] ? Number(srgb[4]) : 1;
    return alpha < 1
      ? `rgba(${r}, ${g}, ${b}, ${alpha})`
      : `rgb(${r}, ${g}, ${b})`;
  }
  return normalized;
}

/**
 * Mermaid builds a temporary SVG with an internal `<style>` element and
 * inserts it into the document while measuring. Give any style it creates the
 * Tauri nonce so strict `style-src` does not block the temporary render.
 * Renders are serialized because the patch is process-wide.
 */
let mermaidRenderQueue: Promise<unknown> = Promise.resolve();

export function withMermaidNonce<T>(task: () => Promise<T>): Promise<T> {
  const nonce = getCspNonce();
  const run = mermaidRenderQueue.then(async () => {
    if (!nonce) return task();
    const original = document.createElement;
    document.createElement = function (
      this: Document,
      tagName: string,
      options?: ElementCreationOptions,
    ) {
      const element = original.call(document, tagName, options);
      if (String(tagName).toLowerCase() === 'style') {
        (element as HTMLStyleElement).nonce = nonce;
      }
      return element;
    } as typeof document.createElement;
    const originalAppend = document.body.appendChild.bind(document.body);
    document.body.appendChild = function (node: Node) {
      if (node instanceof Element) {
        const svg =
          node.tagName.toLowerCase() === 'svg'
            ? node
            : node.querySelector('svg');
        if (svg?.getAttribute('id')?.startsWith('folio-mermaid-')) {
          svg.querySelectorAll('[style]').forEach((element) => {
            element.removeAttribute('style');
          });
          svg.removeAttribute('style');
          if (node instanceof HTMLElement) node.removeAttribute('style');
        }
      }
      return originalAppend(node);
    } as typeof document.body.appendChild;
    try {
      return await task();
    } finally {
      document.createElement = original;
      document.body.appendChild = originalAppend;
    }
  });
  mermaidRenderQueue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}
