// Ids for saved sessions and routines.

/** A new id. The time plus a random part is unique enough for one person on one phone. */
export function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
