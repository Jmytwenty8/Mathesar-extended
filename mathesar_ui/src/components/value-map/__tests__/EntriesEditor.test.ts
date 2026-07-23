import '@testing-library/jest-dom';
import { fireEvent, render } from '@testing-library/svelte';
import { describe, expect, test } from 'vitest';

import EntriesEditor from '../EntriesEditor.svelte';

describe('EntriesEditor', () => {
  test('emits a new entries array when typing into the value field', async () => {
    let latest: { value: string; label: string }[] | undefined;
    const { getByPlaceholderText, component } = render(EntriesEditor, {
      props: { entries: [{ value: '', label: '' }] },
    });
    component.$on('change', (e) => {
      latest = e.detail;
    });

    await fireEvent.input(getByPlaceholderText('Stored value'), {
      target: { value: 'nil' },
    });

    expect(latest).toEqual([{ value: 'nil', label: '' }]);
  });

  test('emits a new entries array when typing into the label field', async () => {
    let latest: { value: string; label: string }[] | undefined;
    const { getByPlaceholderText, component } = render(EntriesEditor, {
      props: { entries: [{ value: 'nil', label: '' }] },
    });
    component.$on('change', (e) => {
      latest = e.detail;
    });

    await fireEvent.input(getByPlaceholderText('Label'), {
      target: { value: 'system' },
    });

    expect(latest).toEqual([{ value: 'nil', label: 'system' }]);
  });

  test('add and remove emit updated arrays', async () => {
    let latest: { value: string; label: string }[] | undefined;
    const { getByText, component } = render(EntriesEditor, {
      props: { entries: [{ value: 'nil', label: 'system' }] },
    });
    component.$on('change', (e) => {
      latest = e.detail;
    });

    await fireEvent.click(getByText('Add entry'));
    expect(latest).toEqual([
      { value: 'nil', label: 'system' },
      { value: '', label: '' },
    ]);
  });
});
