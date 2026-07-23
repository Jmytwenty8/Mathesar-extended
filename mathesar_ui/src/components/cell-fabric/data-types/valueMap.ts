import type { ValueMapEntry } from '@mathesar/api/rpc/_common/columnDisplayOptions';

/**
 * Builds a value→label lookup for a value-map column.
 *
 * - A value present in `entries` resolves to its label.
 * - A value not in `entries` falls back to its raw string value.
 * - `null`/`undefined` render as an empty string.
 */
export function makeValueMapLabelGetter(entries: ValueMapEntry[]) {
  const map = new Map(entries.map((e) => [e.value, e.label]));
  return (value?: string | null): string => {
    if (value === null || value === undefined) {
      return '';
    }
    return map.get(value) ?? String(value);
  };
}

/**
 * Entries whose label or raw value contains the query (case-insensitive). An
 * empty query returns all entries. Used to drive combobox suggestions.
 */
export function filterValueMapEntries(
  entries: ValueMapEntry[],
  query: string,
): ValueMapEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) {
    return entries;
  }
  return entries.filter(
    (e) =>
      e.label.toLowerCase().includes(q) || e.value.toLowerCase().includes(q),
  );
}

/**
 * Resolve what to store when a user commits typed text in a value-map cell:
 * - empty → `null`
 * - an exact label or value match (case-insensitive) → that entry's raw value,
 *   so typing a label and pressing Enter selects it
 * - anything else → the typed text as-is (free-text entry)
 */
export function resolveTypedValue(
  entries: ValueMapEntry[],
  query: string,
): string | null {
  const trimmed = query.trim();
  if (trimmed === '') {
    return null;
  }
  const lower = trimmed.toLowerCase();
  const match = entries.find(
    (e) => e.label.toLowerCase() === lower || e.value.toLowerCase() === lower,
  );
  return match ? match.value : trimmed;
}
