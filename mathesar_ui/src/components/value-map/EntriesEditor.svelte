<script lang="ts">
  import { createEventDispatcher } from 'svelte';

  import type { ValueMapEntry } from '@mathesar/api/rpc/_common/columnDisplayOptions';
  import { Button, TextInput } from '@mathesar-component-library';

  /**
   * Fully-controlled editor for value→label entries. It never mutates `entries`;
   * every edit dispatches `change` with a NEW array so the parent's array-level
   * reactives (e.g. validity) recompute. Uses `value`/`onValueChange` rather than
   * `bind:value` — binding an each-item member does not invalidate the array.
   */
  export let entries: ValueMapEntry[] = [];
  export let disabled = false;

  const dispatch = createEventDispatcher<{ change: ValueMapEntry[] }>();

  function setField(index: number, field: 'value' | 'label', v: string) {
    dispatch(
      'change',
      entries.map((e, i) => (i === index ? { ...e, [field]: v } : e)),
    );
  }

  function addEntry() {
    dispatch('change', [...entries, { value: '', label: '' }]);
  }

  function removeEntry(index: number) {
    dispatch(
      'change',
      entries.filter((_, i) => i !== index),
    );
  }
</script>

<div class="entries-editor">
  <div class="entries">
    {#each entries as entry, index (index)}
      <div class="entry">
        <TextInput
          value={entry.value}
          {disabled}
          placeholder="Stored value"
          onValueChange={(v) => setField(index, 'value', v ?? '')}
        />
        <TextInput
          value={entry.label}
          {disabled}
          placeholder="Label"
          onValueChange={(v) => setField(index, 'label', v ?? '')}
        />
        <Button
          appearance="secondary"
          {disabled}
          on:click={() => removeEntry(index)}
        >
          Remove
        </Button>
      </div>
    {/each}
  </div>

  <Button appearance="secondary" {disabled} on:click={addEntry}>
    Add entry
  </Button>
</div>

<style lang="scss">
  .entries-editor {
    display: flex;
    flex-direction: column;
    gap: var(--sm3, 0.5rem);
  }
  .entries {
    display: flex;
    flex-direction: column;
    gap: var(--sm4, 0.25rem);
  }
  .entry {
    display: grid;
    grid-template-columns: 1fr 1fr auto;
    gap: var(--sm4, 0.25rem);
    align-items: center;
  }
</style>
