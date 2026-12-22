const KEY_INSERT_RECENTS = 'gitkeep.insertRecents';
const MAX_INSERT_RECENTS = 3;

interface InsertRecentsState {
  version: 1;
  ids: string[];
}

function emptyState(): InsertRecentsState {
  return { version: 1, ids: [] };
}

function readState(): InsertRecentsState {
  if (typeof window === 'undefined') return emptyState();
  try {
    const raw = window.localStorage.getItem(KEY_INSERT_RECENTS);
    if (!raw) return emptyState();
    const parsed = JSON.parse(raw) as Partial<InsertRecentsState> | null;
    if (
      !parsed ||
      parsed.version !== 1 ||
      !Array.isArray(parsed.ids) ||
      parsed.ids.some((id) => typeof id !== 'string')
    ) {
      return emptyState();
    }
    return {
      version: 1,
      ids: parsed.ids.filter(Boolean).slice(0, MAX_INSERT_RECENTS),
    };
  } catch {
    return emptyState();
  }
}

export function loadInsertRecents(): string[] {
  return readState().ids;
}

export function rememberInsertCommand(id: string): void {
  if (!id || typeof window === 'undefined') return;
  try {
    const current = readState();
    const ids = [id, ...current.ids.filter((value) => value !== id)].slice(
      0,
      MAX_INSERT_RECENTS
    );
    window.localStorage.setItem(
      KEY_INSERT_RECENTS,
      JSON.stringify({ version: 1, ids } satisfies InsertRecentsState)
    );
  } catch {
    // Local preference is an enhancement; never break insertion.
  }
}

export function clearInsertRecents(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(KEY_INSERT_RECENTS);
  } catch {
    // ignore storage errors
  }
}
