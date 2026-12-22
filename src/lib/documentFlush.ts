/**
 * Document flush registry.
 *
 * Workspace and shell switches unmount every mounted document. Before the
 * active workspace changes, the controller must flush pending worktree edits
 * while the old workspace is still active. The registry keeps that boundary in
 * one place instead of threading flush callbacks through the whole tree.
 */

type DocumentFlusher = () => Promise<boolean>;

const flushers = new Map<string, DocumentFlusher>();

export function registerDocumentFlush(
  key: string,
  flush: DocumentFlusher,
): () => void {
  flushers.set(key, flush);
  return () => {
    if (flushers.get(key) === flush) flushers.delete(key);
  };
}

export interface DocumentFlushResult {
  ok: boolean;
  failed: string[];
}

export async function flushAllDocuments(): Promise<DocumentFlushResult> {
  const entries = [...flushers.entries()];
  const results = await Promise.all(
    entries.map(async ([key, flush]) => {
      try {
        return { key, ok: await flush() };
      } catch {
        return { key, ok: false };
      }
    }),
  );
  const failed = results.filter((result) => !result.ok).map((result) => result.key);
  return { ok: failed.length === 0, failed };
}
