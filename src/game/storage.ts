// localStorage, wrapped so the game still works when storage is blocked or full.
const PREFIX = 'seat2042:';

export function readStore<T>(key: string): T | null {
  try {
    const v = window.localStorage.getItem(PREFIX + key);
    return v ? (JSON.parse(v) as T) : null;
  } catch {
    return null;
  }
}

export function writeStore(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // Storage unavailable: the game carries on without saving.
  }
}

export function removeStore(key: string): void {
  try {
    window.localStorage.removeItem(PREFIX + key);
  } catch {
    // ignore
  }
}

// One-time hints: remembered per player.
export type HintId = 'firstAnswer' | 'firstRoll' | 'firstCapital';
const seenInMemory = new Set<HintId>();
export function hintSeen(id: HintId): boolean {
  if (seenInMemory.has(id)) return true;
  return !!readStore<Record<string, boolean>>('hints')?.[id];
}
export function markHintSeen(id: HintId): void {
  seenInMemory.add(id);
  writeStore('hints', { ...(readStore<Record<string, boolean>>('hints') ?? {}), [id]: true });
}
