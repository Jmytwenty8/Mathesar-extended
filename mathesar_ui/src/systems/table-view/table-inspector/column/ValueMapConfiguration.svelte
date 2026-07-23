<script lang="ts">
  import { onMount } from 'svelte';

  import { api } from '@mathesar/api/rpc';
  import type { ValueMapEntry } from '@mathesar/api/rpc/_common/columnDisplayOptions';
  import EntriesEditor from '@mathesar/components/value-map/EntriesEditor.svelte';
  import type {
    ColumnsDataStore,
    ProcessedColumn,
  } from '@mathesar/stores/table-data';
  import { getErrorMessage } from '@mathesar/utils/errors';
  import { Button, Checkbox, LabeledInput, Spinner } from '@mathesar-component-library';

  export let column: ProcessedColumn;
  export let databaseId: number;
  export let columnsDataStore: ColumnsDataStore;

  $: columnName = column.column.name;
  $: attnum = column.column.id;
  $: isDisabled = column.column.metadata?.value_map_disabled ?? false;

  let mapId: number | undefined;
  let entries: ValueMapEntry[] = [];
  let loading = true;
  let saving = false;
  let error: string | undefined;

  $: mapExists = mapId !== undefined;
  $: hasEmptyField = entries.some(
    (e) => e.value.trim() === '' || e.label.trim() === '',
  );
  $: canSave = entries.length > 0 && !hasEmptyField && !saving;

  onMount(async () => {
    try {
      const maps = await api.value_maps.list({ database_id: databaseId }).run();
      const existing = maps.find((m) => m.column_name === columnName);
      mapId = existing?.id;
      entries = (existing?.entries ?? []).map((e) => ({ ...e }));
    } catch (e) {
      error = getErrorMessage(e);
    } finally {
      loading = false;
    }
  });

  async function save() {
    saving = true;
    error = undefined;
    try {
      const cleaned = entries.map((e) => ({
        value: e.value.trim(),
        label: e.label.trim(),
      }));
      if (mapId !== undefined) {
        await api.value_maps
          .patch({ value_map_id: mapId, database_id: databaseId, entries: cleaned })
          .run();
      } else {
        const created = await api.value_maps
          .add({ database_id: databaseId, column_name: columnName, entries: cleaned })
          .run();
        mapId = created.id;
      }
      entries = cleaned;
      await columnsDataStore.fetch();
    } catch (e) {
      error = getErrorMessage(e);
    } finally {
      saving = false;
    }
  }

  async function deleteMap() {
    if (mapId === undefined) return;
    saving = true;
    error = undefined;
    try {
      await api.value_maps
        .delete({ value_map_id: mapId, database_id: databaseId })
        .run();
      mapId = undefined;
      entries = [];
      await columnsDataStore.fetch();
    } catch (e) {
      error = getErrorMessage(e);
    } finally {
      saving = false;
    }
  }

  async function toggleDisabled(newValue: boolean) {
    saving = true;
    error = undefined;
    try {
      await columnsDataStore.setDisplayOptions(
        new Map([
          [
            attnum,
            { ...(column.column.metadata ?? {}), value_map_disabled: newValue },
          ],
        ]),
      );
      await columnsDataStore.fetch();
    } catch (e) {
      error = getErrorMessage(e);
    } finally {
      saving = false;
    }
  }
</script>

<div class="value-map-config">
  <p class="help">
    A value map shows a human label instead of the raw stored value. It applies
    to <strong>every column named “{columnName}”</strong> across all schemas and
    tables in this database. Values not listed here display as their raw value,
    and you can always type an arbitrary value when editing a cell.
  </p>

  {#if loading}
    <Spinner />
  {:else}
    {#if mapExists}
      <LabeledInput label="Disable for this table" layout="inline-input-first">
        <Checkbox
          checked={isDisabled}
          disabled={saving}
          on:change={(e) => toggleDisabled(e.detail)}
        />
      </LabeledInput>
    {/if}

    <EntriesEditor
      {entries}
      disabled={saving}
      on:change={(e) => (entries = e.detail)}
    />

    {#if hasEmptyField}
      <p class="warning">Every entry needs both a value and a label.</p>
    {/if}
    {#if error}
      <p class="error">{error}</p>
    {/if}

    <div class="actions">
      <Button appearance="primary" disabled={!canSave} on:click={save}>
        {mapExists ? 'Save map' : `Create map for “${columnName}”`}
      </Button>
      {#if mapExists}
        <Button appearance="secondary" disabled={saving} on:click={deleteMap}>
          Delete map
        </Button>
      {/if}
    </div>
  {/if}
</div>

<style lang="scss">
  .value-map-config {
    display: flex;
    flex-direction: column;
    gap: var(--sm3, 0.5rem);
    padding: var(--sm1, 0.75rem);
  }
  .help {
    color: var(--color-text-muted, #666);
    font-size: var(--text-size-small, 0.85rem);
    margin: 0;
  }
  .actions {
    display: flex;
    gap: var(--sm3, 0.5rem);
  }
  .warning {
    color: var(--color-warn, #a15c00);
    font-size: var(--text-size-small, 0.85rem);
    margin: 0;
  }
  .error {
    color: var(--color-error, #b00020);
    font-size: var(--text-size-small, 0.85rem);
    margin: 0;
  }
</style>
