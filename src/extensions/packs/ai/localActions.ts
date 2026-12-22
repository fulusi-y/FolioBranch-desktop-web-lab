import type { AILocalHandler } from '../../contracts/ai';

export interface LocalAIDraft {
  after: string;
  summary: string;
}

const SECTION_HEADINGS = {
  summary: 'AI 摘要',
  tasks: 'AI 待办',
  outline: 'AI 大纲',
} as const;

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function upsertSection(
  content: string,
  heading: string,
  block: string,
): string {
  const sectionRe = new RegExp(
    `(?:^|\\n)## ${escapeRegExp(heading)}\\n[\\s\\S]*?(?=\\n## |$)`,
  );
  const cleaned = content.replace(sectionRe, '\n').trimEnd();
  return `${cleaned}${cleaned ? '\n\n' : ''}## ${heading}\n\n${block.trim()}\n`;
}

function stripInlineMarkdown(text: string): string {
  return text
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_~`>#]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function summarizeContent(content: string): string | null {
  const lines = content.split('\n');
  const parts: string[] = [];
  let inFence = false;

  for (const raw of lines) {
    const line = raw.trim();
    if (/^(`{3,}|~{3,})/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence || !line) continue;
    if (/^(#{1,6})\s+/.test(line)) continue;
    if (/^:{2,}/.test(line)) continue;
    if (/^<!--/.test(line)) continue;
    if (/^[-*+]\s+\[[ xX]\]/.test(line)) {
      parts.push(stripInlineMarkdown(line.replace(/^[-*+]\s+\[[ xX]\]\s*/, '')));
      continue;
    }
    parts.push(stripInlineMarkdown(line));
    if (parts.join(' ').length > 420) break;
  }

  const summary = parts.join(' ').slice(0, 420).trim();
  return summary.length >= 20 ? summary : null;
}

function extractTasks(content: string): string[] {
  const tasks: string[] = [];
  const seen = new Set<string>();

  for (const raw of content.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    let candidate = '';
    const unchecked = /^[-*+]\s+\[\s\]\s+(.+)$/.exec(line);
    if (unchecked) {
      candidate = unchecked[1];
    } else if (
      /^[-*+]\s+/.test(line) &&
      /(待办|TODO|下一步|跟进|行动|需要|计划|安排)/i.test(line)
    ) {
      candidate = line.replace(/^[-*+]\s+/, '');
    }
    candidate = stripInlineMarkdown(candidate).replace(/^\[[ xX]\]\s*/, '');
    if (candidate.length < 2) continue;
    const key = candidate.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    tasks.push(candidate);
    if (tasks.length >= 20) break;
  }

  return tasks;
}

function buildOutline(content: string): string[] {
  const headings: { level: number; text: string }[] = [];
  let inFence = false;
  for (const raw of content.split('\n')) {
    const line = raw.trim();
    if (/^(`{3,}|~{3,})/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const match = /^(#{1,6})\s+(.+)$/.exec(line);
    if (match) {
      headings.push({ level: match[1].length, text: match[2].trim() });
    }
  }
  return headings.map(
    (heading) =>
      `${'  '.repeat(Math.max(0, heading.level - 1))}- ${heading.text}`,
  );
}

/**
 * Offline deterministic actions. They never call a model and never write
 * directly; the caller turns the result into a proposal that the user reviews.
 */
export function runLocalAIAction(
  handler: AILocalHandler,
  content: string,
  _title: string,
): LocalAIDraft | null {
  if (!content.trim()) return null;

  if (handler === 'summary') {
    const summary = summarizeContent(content);
    if (!summary) return null;
    const block = `:::callout{type="info" title="AI 摘要"}\n${summary}\n:::`;
    return {
      after: upsertSection(content, SECTION_HEADINGS.summary, block),
      summary,
    };
  }

  if (handler === 'tasks') {
    const tasks = extractTasks(content);
    if (!tasks.length) return null;
    const block = tasks.map((task) => `- [ ] ${task}`).join('\n');
    return {
      after: upsertSection(content, SECTION_HEADINGS.tasks, block),
      summary: `提取 ${tasks.length} 个待办`,
    };
  }

  if (handler === 'outline') {
    const outline = buildOutline(content);
    if (outline.length < 2) return null;
    return {
      after: upsertSection(content, SECTION_HEADINGS.outline, outline.join('\n')),
      summary: `整理 ${outline.length} 个标题`,
    };
  }

  return null;
}
