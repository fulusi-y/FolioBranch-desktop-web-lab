import {
  CONTAINER_CLOSE,
  CONTAINER_OPEN,
  LEAF_OPEN,
  formatDirectiveAttributes,
  parseDirectiveAttributes,
  type DirectiveSegment,
  type ParsedDirective,
} from './directiveTypes';
import { normalizeDirectiveAttrs } from './directiveNormalize';

export function parseDirectiveMarkdown(markdown: string): DirectiveSegment[] {
  if (!markdown) return [{ type: 'markdown', value: '' }];

  const lines = markdown.split(/(?<=\n)/);
  const segments: DirectiveSegment[] = [];
  let textBuffer = '';
  let inFence = false;
  let fenceMarker = '';

  const flushText = () => {
    if (textBuffer) {
      segments.push({ type: 'markdown', value: textBuffer });
      textBuffer = '';
    }
  };

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const trimmed = line.trimEnd();

    const fenceMatch = /^(\s{0,3})(`{3,}|~{3,})(.*)$/.exec(trimmed);
    if (fenceMatch) {
      const marker = fenceMatch[2];
      if (!inFence) {
        inFence = true;
        fenceMarker = marker[0];
        textBuffer += line;
        continue;
      }
      if (marker[0] === fenceMarker) {
        inFence = false;
        fenceMarker = '';
      }
      textBuffer += line;
      continue;
    }

    if (inFence) {
      textBuffer += line;
      continue;
    }

    const leaf = LEAF_OPEN.exec(trimmed);
    if (leaf) {
      const name = leaf[2];
      const attrs = normalizeDirectiveAttrs(name, 'leaf', parseDirectiveAttributes(leaf[3]));
      flushText();
      segments.push({
        type: 'directive',
        directive: {
          kind: 'leaf',
          name,
          attrs,
          content: '',
          raw: line,
        },
      });
      continue;
    }

    const open = CONTAINER_OPEN.exec(trimmed);
    if (open) {
      const fence = open[1];
      const name = open[2];
      const attrs = normalizeDirectiveAttrs(name, 'container', parseDirectiveAttributes(open[3] || ''));
      let depth = 1;
      let cursor = index + 1;
      const contentLines: string[] = [];
      let closed = false;
      let innerFence = '';

      for (; cursor < lines.length; cursor += 1) {
        const candidate = lines[cursor].trimEnd();
        const innerFenceMatch = /^(\s{0,3})(`{3,}|~{3,})(.*)$/.exec(candidate);
        if (innerFenceMatch) {
          const marker = innerFenceMatch[2];
          if (!innerFence) {
            innerFence = marker[0];
          } else if (marker[0] === innerFence) {
            innerFence = '';
          }
          contentLines.push(lines[cursor]);
          continue;
        }
        if (innerFence) {
          contentLines.push(lines[cursor]);
          continue;
        }

        const nestedOpen = CONTAINER_OPEN.exec(candidate);
        if (nestedOpen && nestedOpen[1].length >= fence.length) {
          depth += 1;
          contentLines.push(lines[cursor]);
          continue;
        }
        const close = CONTAINER_CLOSE.exec(candidate);
        if (close && close[1].length >= fence.length) {
          depth -= 1;
          if (depth === 0) {
            closed = true;
            break;
          }
          contentLines.push(lines[cursor]);
          continue;
        }
        contentLines.push(lines[cursor]);
      }

      if (closed) {
        flushText();
        segments.push({
          type: 'directive',
          directive: {
            kind: 'container',
            name,
            attrs,
            content: contentLines.join(''),
            raw: lines.slice(index, cursor + 1).join(''),
          },
        });
        index = cursor;
        continue;
      }
    }

    textBuffer += line;
  }

  flushText();
  return segments;
}

function containerFenceFor(content: string): string {
  let longest = 2;
  for (const match of content.matchAll(/^(:{3,})\s*[a-z]/gm)) {
    longest = Math.max(longest, match[1].length);
  }
  return ':'.repeat(Math.max(3, longest + 1));
}

export function formatDirective(directive: ParsedDirective): string {
  const attrText = formatDirectiveAttributes(directive.attrs);
  if (directive.kind === 'leaf') {
    return `::${directive.name}${attrText}`;
  }
  const content = directive.content.replace(/^\n+|\n+$/g, '');
  const fence = containerFenceFor(content);
  return `${fence}${directive.name}${attrText}\n${content}\n${fence}`;
}

const IMAGE_ONLY_LINE = /^\s*!\[[^\]]*\]\([^)]*\)\s*$/;
const MULTIPLE_IMAGES_LINE = /^\s*(?:!\[[^\]]*\]\([^)]*\)\s*)+$/;
const IMAGE_TOKEN = /!\[[^\]]*\]\([^)]*\)/g;

/**
 * Galleries lay images out as grid items. Multiple image-only lines without a
 * blank line, or several images on one line, become one Markdown paragraph and
 * collapse into a single grid cell; insert blank lines so each image gets its
 * own cell.
 */
export function normalizeGalleryMarkdown(content: string): string {
  if (!content) return content;
  const lines = content.split(/\r?\n/);
  const out: string[] = [];
  let previousWasImage = false;
  const pushImage = (image: string) => {
    if (out.length > 0 && out[out.length - 1].trim() !== '') out.push('');
    out.push(image);
    previousWasImage = true;
  };
  for (const line of lines) {
    const images = MULTIPLE_IMAGES_LINE.test(line) ? line.match(IMAGE_TOKEN) ?? [] : [];
    if (images.length > 1) {
      for (const image of images) pushImage(image);
      continue;
    }
    const isImage = IMAGE_ONLY_LINE.test(line);
    if (isImage && previousWasImage) out.push('');
    out.push(line);
    previousWasImage = isImage;
    if (!line.trim()) previousWasImage = false;
  }
  return out.join('\n');
}

/**
 * `remark-directive` treats the first matching fence as a close, so nesting
 * two containers with `:::` closes the outer one early in the preview.
 * Normalize container fences recursively to strictly increasing lengths; the
 * editor parser already understands nesting, and this keeps preview/export in
 * sync without changing the visible Markdown source.
 */
export function normalizeDirectiveFences(markdown: string): string {
  if (!markdown.includes(':::')) return markdown;
  const segments = parseDirectiveMarkdown(markdown);
  return segments
    .map((segment) => {
      if (segment.type === 'markdown') return segment.value;
      const directive = segment.directive;
      if (directive.kind !== 'container') return directive.raw;
      const rawContent =
        directive.name === 'gallery'
          ? normalizeGalleryMarkdown(directive.content)
          : directive.content;
      return formatDirective({
        ...directive,
        content: normalizeDirectiveFences(rawContent),
      });
    })
    .join('');
}
