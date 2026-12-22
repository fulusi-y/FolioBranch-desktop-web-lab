import type { LabelDTO, NoteListItemDTO } from '../../../lib/gitkeep';

/** Lowercase whitespace tokens; `#tag` tokens stay prefixed so docs can require the label. */
export function parsePaletteTokens(query: string): string[] {
  return query.trim().toLowerCase().split(/\s+/).filter(Boolean);
}

/** Tokens used for highlighted matches, with the optional `#` label prefix removed. */
export function tokenizeForHighlight(query: string): string[] {
  return parsePaletteTokens(query)
    .map((token) => token.replace(/^#+/, ''))
    .filter(Boolean);
}

export function scoreDocumentMatch(doc: NoteListItemDTO, tokens: string[]): number | null {
  if (tokens.length === 0) return 0;
  const title = doc.displayTitle.toLowerCase();
  const content = doc.content.toLowerCase();
  const labelNames = doc.labels.map((label) => label.name.toLowerCase());
  const hash = (doc.headHash ?? '').toLowerCase();
  let score = 0;

  for (const token of tokens) {
    if (token.startsWith('#')) {
      const term = token.replace(/^#+/, '');
      if (!term) continue;
      const exact = labelNames.some((name) => name === term);
      const matched = labelNames.some((name) => name.includes(term));
      if (!matched) return null;
      score += exact ? 60 : 45;
      continue;
    }

    let best = 0;
    if (title === token) best = 120;
    else if (title.startsWith(token)) best = 90;
    else if (title.includes(token)) best = 65;
    if (labelNames.some((name) => name === token)) best = Math.max(best, 55);
    else if (labelNames.some((name) => name.includes(token))) best = Math.max(best, 40);
    if (hash.startsWith(token)) best = Math.max(best, 30);
    else if (hash.includes(token)) best = Math.max(best, 15);
    if (content.includes(token)) best = Math.max(best, 18);
    if (best === 0) return null;
    score += best;
  }

  if (doc.pinned) score += 4;
  return score;
}

export function scoreLabelMatch(label: LabelDTO, tokens: string[]): number | null {
  if (tokens.length === 0) return 0;
  const name = label.name.toLowerCase();
  let score = 0;
  for (const token of tokens) {
    const term = token.replace(/^#+/, '');
    if (!term) continue;
    if (!name.includes(term)) return null;
    if (name === term) score += 80;
    else if (name.startsWith(term)) score += 55;
    else score += 35;
  }
  return score;
}

export function scoreActionMatch(
  label: string,
  sublabel: string | undefined,
  tokens: string[],
): number | null {
  if (tokens.length === 0) return 0;
  const labelLower = label.toLowerCase();
  const haystack = `${labelLower} ${(sublabel ?? '').toLowerCase()}`;
  let score = 0;
  for (const token of tokens) {
    if (!haystack.includes(token)) return null;
    score += labelLower.includes(token) ? 20 : 8;
  }
  return score;
}

function cleanSnippet(text: string): string {
  return text
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[`*_>#~|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function buildDocumentExcerpt(
  content: string,
  tokens: string[],
  maxLength = 96,
): string {
  const clean = cleanSnippet(content);
  if (!clean) return '';
  const lower = clean.toLowerCase();
  let matchIndex = -1;
  for (const token of tokens) {
    const term = token.replace(/^#+/, '');
    if (!term) continue;
    const found = lower.indexOf(term);
    if (found !== -1 && (matchIndex === -1 || found < matchIndex)) matchIndex = found;
  }
  if (matchIndex === -1) {
    return clean.length > maxLength ? `${clean.slice(0, maxLength - 1)}…` : clean;
  }
  const start = Math.max(0, matchIndex - Math.floor(maxLength * 0.3));
  const end = Math.min(clean.length, start + maxLength);
  return `${start > 0 ? '…' : ''}${clean.slice(start, end)}${end < clean.length ? '…' : ''}`;
}
