export function extractHeadingTitle(content: string): string {
  for (const raw of (content || '').split('\n')) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const h1 = trimmed.match(/^#\s+(.+)$/);
    if (h1) return h1[1].trim().slice(0, 60);
    break;
  }
  return '';
}

/** Strip inline Markdown so an auto title never leaks `![](...)` syntax. */
function stripInlineMarkdownForTitle(text: string): string {
  return text
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/!?\[([^\]]*)\]\[[^\]]*\]/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/__(.*?)__/g, '$1')
    .replace(/<[^>]+>/g, '')
    .trim();
}

const IMAGE_ONLY_LINE_RE = /^\s*(?:!\[[^\]]*\]\([^)]*\)\s*)+$/;

export function noteDisplayTitle(title: string, content: string): string {
  const t = (title || '').trim();
  if (t) return t;
  let imageFallback = '';
  for (const raw of (content || '').split('\n')) {
    let line = raw.trim();
    if (!line) continue;
    if (
      line.startsWith('```') ||
      line.startsWith('~~~') ||
      line === '---' ||
      line === '***' ||
      line === '___'
    ) {
      continue;
    }
    line = line
      .replace(/^>\s?/, '')
      .replace(/^#{1,6}\s+/, '')
      .replace(/^[-*+]\s+(\[[ xX]\]\s+)?/, '')
      .replace(/^\d+[.)]\s+/, '');
    const cleaned = stripInlineMarkdownForTitle(line);
    if (!cleaned) continue;
    // Prefer real prose/headings; only use an image alt when the document
    // contains no textual title at all.
    if (IMAGE_ONLY_LINE_RE.test(line)) {
      if (!imageFallback) imageFallback = cleaned;
      continue;
    }
    return cleaned.slice(0, 30);
  }
  return imageFallback ? imageFallback.slice(0, 30) : '（无标题）';
}

export function previewText(content: string, maxLines = 6): string {
  const lines = (content || '')
    .split('\n')
    .map((l) => l.trimEnd())
    .filter((l) => l.trim().length > 0);
  return lines.slice(0, maxLines).join('\n');
}

export function mdPreview(content: string, maxChars = 160): string {
  const lines = (content || '').split('\n');
  const out: string[] = [];
  let inFence = false;
  for (const raw of lines) {
    const t = raw.trim();
    if (/^(`{3,}|~{3,})/.test(t)) {
      inFence = !inFence;
      continue;
    }
    if (inFence || !t) continue;
    if (/^\|[-:\s|]+\|$/.test(t)) continue; // table separator
    let line = t;
    if (line.startsWith('|') && line.endsWith('|')) {
      line = line
        .slice(1, -1)
        .split('|')
        .map((c) => c.trim())
        .filter(Boolean)
        .join(' · ');
    }
    line = line
      .replace(/^#{1,6}\s+/, '')
      .replace(/^>\s?/, '')
      .replace(/^-\s+\[[ xX]\]\s+/, '• ')
      .replace(/^[-*+]\s+/, '')
      .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/[*_~`]/g, '')
      .trim();
    if (line) out.push(line);
    if (out.join(' ').length >= maxChars) break;
  }
  const joined = out.join(' ');
  return joined.length > maxChars ? `${joined.slice(0, maxChars)}…` : joined;
}

export function shouldSuggestPromote(content: string): boolean {
  const lines = (content || '').split('\n').filter((l) => l.trim().length > 0);
  return lines.length >= 10 || (content || '').length >= 400;
}
