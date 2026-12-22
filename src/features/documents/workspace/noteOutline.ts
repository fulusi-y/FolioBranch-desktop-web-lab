import { parseDirectiveAttributes } from '../../../lib/markdownDirectives';
import type { OutlineHeading } from './noteWorkspaceTypes';

export function cleanOutlineText(text: string): string {
  return text
    .replace(/\s+#+\s*$/, '')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/__(.*?)__/g, '$1')
    .trim();
}

export function parseOutline(md: string): OutlineHeading[] {
  const out: OutlineHeading[] = [];
  const lines = (md || '').split('\n');
  let inFence = false;
  lines.forEach((raw, idx) => {
    const trimmed = raw.trim();
    if (/^(`{3,}|~{3,})/.test(trimmed)) {
      inFence = !inFence;
      return;
    }
    if (inFence) return;
    const section = trimmed.match(/^(:{3,})\s*section\s*(?:\{([^}]*)\})?\s*$/);
    if (section) {
      const attrs = parseDirectiveAttributes(section[2] || '');
      const text = cleanOutlineText(attrs.title || '');
      if (text) out.push({ level: 2, text, line: idx + 1 });
      return;
    }
    const m = trimmed.match(/^(#{1,6})\s+(.+)$/);
    if (m) {
      const text = cleanOutlineText(m[2]);
      if (text) out.push({ level: m[1].length, text, line: idx + 1 });
    }
  });
  return out;
}

export function computeLeadingH1(content: string): string | null {
  for (const raw of content.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    if (/^(`{3,}|~{3,})/.test(line)) return null;
    const match = line.match(/^#\s+(.+)$/);
    return match ? cleanOutlineText(match[1]) : null;
  }
  return null;
}

interface JumpToOutlineHeadingOptions {
  heading: OutlineHeading;
  editorId: string;
  content: string;
  textarea: HTMLTextAreaElement | null;
  canvas: HTMLDivElement | null;
}

export function jumpToOutlineHeading({
  heading,
  editorId,
  content,
  textarea,
  canvas,
}: JumpToOutlineHeadingOptions): void {
  if (editorId === 'source' && textarea) {
    const lines = content.split('\n');
    const lineIndex = Math.max(0, heading.line - 1);
    const offset = lines
      .slice(0, lineIndex)
      .reduce((total, line) => total + line.length + 1, 0);
    textarea.focus();
    textarea.setSelectionRange(offset, offset + (lines[lineIndex]?.length ?? 0));
    const lineHeight = Number.parseFloat(getComputedStyle(textarea).lineHeight) || 24;
    textarea.scrollTop = Math.max(0, lineIndex * lineHeight - textarea.clientHeight / 3);
    return;
  }

  const headings = Array.from(
    canvas?.querySelectorAll(
      '.gk-markdown h1, .gk-markdown h2, .gk-markdown h3, .gk-markdown h4, .gk-markdown h5, .gk-markdown h6'
    ) ?? []
  ) as HTMLElement[];
  const target = headings.find((element) => (element.textContent || '').trim() === heading.text);
  if (!target) return;
  target.scrollIntoView({ behavior: 'smooth', block: 'center' });
  target.classList.add('md-outline-flash');
  window.setTimeout(() => target.classList.remove('md-outline-flash'), 1200);
}
