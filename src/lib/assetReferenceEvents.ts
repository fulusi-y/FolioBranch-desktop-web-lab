/**
 * Cross-note asset reference rewrite notification.
 *
 * The Rust engine rewrites persisted note bodies; every mounted editor keeps
 * its own working copy, so they need to apply the same path replacement to
 * unsaved local state without discarding other edits.
 */
export const EVT_ASSET_REFERENCES_REPLACED = 'gitkeep:asset-references-replaced';

export interface AssetReferencesReplacedDetail {
  from: string;
  to: string;
}

export function dispatchAssetReferencesReplaced(
  detail: AssetReferencesReplacedDetail,
): void {
  window.dispatchEvent(
    new CustomEvent<AssetReferencesReplacedDetail>(
      EVT_ASSET_REFERENCES_REPLACED,
      { detail },
    ),
  );
}

const ASSET_PATH_CHAR = /[\p{L}\p{N}/_.-]/u;

/** Replace complete asset path tokens in a Markdown string. */
export function replaceAssetReferencesInText(
  content: string,
  from: string,
  to: string,
): { content: string; count: number } {
  if (!from || from === to || !content.includes(from)) {
    return { content, count: 0 };
  }
  let result = '';
  let cursor = 0;
  let count = 0;
  let found = content.indexOf(from, cursor);
  while (found !== -1) {
    const start = found;
    const end = start + from.length;
    const previous = start > 0 ? content[start - 1] : '';
    const previousOk =
      !previous ||
      (previous === '/'
        ? start === 1 || content.slice(0, start).endsWith('./')
        : !ASSET_PATH_CHAR.test(previous));
    const following = end < content.length ? content[end] : '';
    const followingOk = !following || !ASSET_PATH_CHAR.test(following);
    if (previousOk && followingOk) {
      result += content.slice(cursor, start) + to;
      count += 1;
    } else {
      result += content.slice(cursor, end);
    }
    cursor = end;
    found = content.indexOf(from, cursor);
  }
  result += content.slice(cursor);
  return { content: result, count };
}
