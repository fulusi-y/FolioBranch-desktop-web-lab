import { resolveRemoteMediaUrl, resolveWorkspaceAssetUrl } from '../hooks/useAssetUrl';

const WORKSPACE_ASSET_RE = /^(?:\.\/|\/)?assets\//;
const CSS_URL_RE = /url\(\s*(['"]?)([^'")]+)\1\s*\)/g;

async function safeResolveWorkspaceAssetUrl(value: string): Promise<string> {
  try {
    return await resolveWorkspaceAssetUrl(value);
  } catch {
    return value;
  }
}

async function safeResolveRemoteMediaUrl(value: string): Promise<string> {
  try {
    return await resolveRemoteMediaUrl(value);
  } catch {
    return value;
  }
}

async function resolveMediaUrl(value: string): Promise<string> {
  const normalized = normalizeWorkspaceAssetPath(value);
  if (normalized) return safeResolveWorkspaceAssetUrl(normalized);
  if (/^https:\/\//i.test(value.trim())) {
    return safeResolveRemoteMediaUrl(value.trim());
  }
  return value;
}

function normalizeWorkspaceAssetPath(value: string): string | null {
  if (!WORKSPACE_ASSET_RE.test(value)) return null;
  return value.replace(/^\.?\//, '');
}

/**
 * Mermaid renders as a blob image in the app so its internal styles stay out
 * of the parent CSP. Replace that blob with a self-contained data URL before
 * saving/printing the document.
 */
function materializeMermaidImages(root: HTMLElement): void {
  root.querySelectorAll<HTMLImageElement>('img[data-mermaid-svg]').forEach((image) => {
    const encoded = image.dataset.mermaidSvg;
    if (!encoded) return;
    image.setAttribute('src', `data:image/svg+xml;base64,${encoded}`);
    image.removeAttribute('data-mermaid-svg');
  });
}

/**
 * Prefix workspace asset URLs for a portable bundle. This only touches URL
 * bearing attributes and CSS url() values; code blocks and prose stay intact.
 */
export function rewriteExportedAssetUrls(
  root: HTMLElement,
  prefix: string,
): void {
  materializeMermaidImages(root);
  root.querySelectorAll<HTMLElement>('[src], [poster], [href]').forEach((element) => {
    for (const attribute of ['src', 'poster', 'href']) {
      const value = element.getAttribute(attribute);
      if (!value) continue;
      const normalized = normalizeWorkspaceAssetPath(value);
      if (normalized) element.setAttribute(attribute, `${prefix}${normalized}`);
    }
  });

  root.querySelectorAll<HTMLElement>('[srcset]').forEach((element) => {
    const value = element.getAttribute('srcset');
    if (!value) return;
    const next = value
      .split(',')
      .map((candidate) => {
        const trimmed = candidate.trim();
        const [url, ...descriptor] = trimmed.split(/\s+/);
        const normalized = normalizeWorkspaceAssetPath(url);
        return [normalized ? `${prefix}${normalized}` : url, ...descriptor]
          .filter(Boolean)
          .join(' ');
      })
      .join(', ');
    element.setAttribute('srcset', next);
  });

  root.querySelectorAll<HTMLElement>('[style]').forEach((element) => {
    const style = element.getAttribute('style');
    if (!style || (!style.includes('assets/') && !style.includes('https://'))) {
      return;
    }
    element.setAttribute(
      'style',
      style.replace(CSS_URL_RE, (_match, quote: string, value: string) => {
        const normalized = normalizeWorkspaceAssetPath(value);
        return normalized ? `url(${quote}${prefix}${normalized}${quote})` : _match;
      }),
    );
  });
}

async function resolveStyleAssetUrls(style: string): Promise<string> {
  if (!style.includes('assets/') && !style.includes('https://')) return style;
  const matches = [...style.matchAll(CSS_URL_RE)];
  if (matches.length === 0) return style;
  const resolved = await Promise.all(
    matches.map(async (match) => {
      return resolveMediaUrl(match[2]);
    }),
  );
  let index = 0;
  return style.replace(CSS_URL_RE, (_match, quote: string) => {
    const value = resolved[index++];
    return `url(${quote}${value}${quote})`;
  });
}

/**
 * Resolve every workspace asset in a print/PDF tree to a URL the print frame
 * can actually load. Web keeps `/assets/...`; desktop uses the scoped asset
 * protocol via `desktop_resolve_asset`.
 */
export async function resolvePrintAssetUrls(root: HTMLElement): Promise<void> {
  materializeMermaidImages(root);
  const elements = [...root.querySelectorAll<HTMLElement>('[src], [poster], [href], [srcset], [style]')];
  await Promise.all(
    elements.map(async (element) => {
      for (const attribute of ['src', 'poster']) {
        const value = element.getAttribute(attribute);
        if (!value) continue;
        element.setAttribute(attribute, await resolveMediaUrl(value));
      }
      const href = element.getAttribute('href');
      if (href) {
        const normalized = normalizeWorkspaceAssetPath(href);
        if (normalized) {
          element.setAttribute('href', await safeResolveWorkspaceAssetUrl(normalized));
        }
      }
      const srcset = element.getAttribute('srcset');
      if (srcset) {
        const resolvedSet = await Promise.all(
          srcset.split(',').map(async (candidate) => {
            const trimmed = candidate.trim();
            const [url, ...descriptor] = trimmed.split(/\s+/);
            const resolved = await resolveMediaUrl(url);
            return [resolved, ...descriptor].filter(Boolean).join(' ');
          }),
        );
        element.setAttribute('srcset', resolvedSet.join(', '));
      }
      const style = element.getAttribute('style');
      if (style) {
        const resolvedStyle = await resolveStyleAssetUrls(style);
        if (resolvedStyle !== style) element.setAttribute('style', resolvedStyle);
      }
    }),
  );
}

function splitStyleDeclarations(style: string): string[] {
  const declarations: string[] = [];
  let current = '';
  let quote = '';
  let depth = 0;
  for (const char of style) {
    if (quote) {
      current += char;
      if (char === quote) quote = '';
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      current += char;
      continue;
    }
    if (char === '(') depth += 1;
    if (char === ')') depth = Math.max(0, depth - 1);
    if (char === ';' && depth === 0) {
      if (current.trim()) declarations.push(current.trim());
      current = '';
      continue;
    }
    current += char;
  }
  if (current.trim()) declarations.push(current.trim());
  return declarations;
}

/**
 * Move serialized `style` attributes into a generated CSS block.
 *
 * React applies inline styles through CSSOM, which CSP allows. Cloning the
 * rendered DOM for export/print serializes those styles as `style` attributes,
 * which `style-src-attr 'none'` would block. Hoisting them into the document's
 * nonced `<style>` block keeps the export visually identical without weakening
 * the app CSP.
 */
export function hoistInlineStyles(root: HTMLElement): string {
  const rules: string[] = [];
  let index = 0;
  root.querySelectorAll<HTMLElement>('[style]').forEach((element) => {
    const style = element.getAttribute('style')?.trim();
    if (!style) return;
    const key = `s${(index += 1)}`;
    element.setAttribute('data-export-style', key);
    element.removeAttribute('style');
    const declarations = splitStyleDeclarations(style)
      .map((declaration) =>
        declaration.replace(/\s*!important\s*$/i, '').trim(),
      )
      .filter(Boolean)
      .map((declaration) => `${declaration} !important`)
      .join('; ');
    if (declarations) {
      rules.push(
        `.note-export-page [data-export-style="${key}"] { ${declarations}; }`,
      );
    }
  });
  return rules.join('\n');
}

/** Make lazy/collapsed print content eager and visible. */
export function preparePrintContent(root: HTMLElement): void {
  root.querySelectorAll<HTMLImageElement>('img').forEach((image) => {
    image.removeAttribute('loading');
    image.setAttribute('loading', 'eager');
    image.setAttribute('decoding', 'sync');
  });
  root.querySelectorAll<HTMLMediaElement>('video, audio').forEach((media) => {
    media.removeAttribute('autoplay');
  });
  root.querySelectorAll<HTMLDetailsElement>('details').forEach((details) => {
    details.open = true;
  });
}

/** Wait until every Mermaid diagram has finished rendering or failed. */
export async function waitForMermaidReady(
  root: HTMLElement,
  timeoutMs = 10_000,
): Promise<void> {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    if (!root.querySelector('[data-md-mermaid-state="loading"]')) return;
    await new Promise<void>((resolve) => {
      window.setTimeout(resolve, 50);
    });
  }
}
