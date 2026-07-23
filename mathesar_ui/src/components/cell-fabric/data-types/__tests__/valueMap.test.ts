import { describe, expect, test } from 'vitest';

import {
  filterValueMapEntries,
  makeValueMapLabelGetter,
  resolveTypedValue,
} from '../valueMap';

const entries = [
  { value: '00000000-0000-0000-0000-000000000000', label: 'System' },
  { value: '11111111-1111-1111-1111-111111111111', label: 'Acme' },
];

describe('makeValueMapLabelGetter', () => {
  const getLabel = makeValueMapLabelGetter(entries);

  test('maps a known value to its label', () => {
    expect(getLabel('00000000-0000-0000-0000-000000000000')).toBe('System');
    expect(getLabel('11111111-1111-1111-1111-111111111111')).toBe('Acme');
  });

  test('falls back to the raw value when unmapped', () => {
    expect(getLabel('99999999-9999-9999-9999-999999999999')).toBe(
      '99999999-9999-9999-9999-999999999999',
    );
  });

  test('renders null and undefined as empty', () => {
    expect(getLabel(null)).toBe('');
    expect(getLabel(undefined)).toBe('');
  });
});

describe('filterValueMapEntries', () => {
  test('returns all entries for an empty query', () => {
    expect(filterValueMapEntries(entries, '')).toEqual(entries);
    expect(filterValueMapEntries(entries, '   ')).toEqual(entries);
  });

  test('matches on label, case-insensitively', () => {
    expect(filterValueMapEntries(entries, 'sys')).toEqual([entries[0]]);
    expect(filterValueMapEntries(entries, 'ACME')).toEqual([entries[1]]);
  });

  test('matches on the raw value too', () => {
    expect(filterValueMapEntries(entries, '1111')).toEqual([entries[1]]);
  });

  test('returns nothing when no entry matches', () => {
    expect(filterValueMapEntries(entries, 'zzz')).toEqual([]);
  });
});

describe('resolveTypedValue', () => {
  test('maps an exact label back to its value (so typing a label + Enter picks it)', () => {
    expect(resolveTypedValue(entries, 'System')).toBe(entries[0].value);
    expect(resolveTypedValue(entries, ' acme ')).toBe(entries[1].value);
  });

  test('keeps an arbitrary typed value as free text', () => {
    expect(resolveTypedValue(entries, '99999999-9999-9999-9999-999999999999')).toBe(
      '99999999-9999-9999-9999-999999999999',
    );
  });

  test('treats an empty query as null', () => {
    expect(resolveTypedValue(entries, '')).toBeNull();
    expect(resolveTypedValue(entries, '   ')).toBeNull();
  });
});
