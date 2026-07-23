<script lang="ts">
  import { api } from '@mathesar/api/rpc';
  import type { ValueMapEntry } from '@mathesar/api/rpc/_common/columnDisplayOptions';
  import type { ValueMapInfo } from '@mathesar/api/rpc/value_maps';
  import EntriesEditor from '@mathesar/components/value-map/EntriesEditor.svelte';
  import { toast } from '@mathesar/stores/toast';
  import { getErrorMessage } from '@mathesar/utils/errors';
  import {
    Button,
    ControlledModal,
    LabeledInput,
    type ModalController,
    SpinnerButton,
    TextInput,
    portalToWindowFooter,
  } from '@mathesar-component-library';

  export let controller: ModalController;
  export let databaseId: number;
  export let target: ValueMapInfo | undefined = undefined;
  /** Bumped by the parent on every open so fields reset for create vs edit. */
  export let openToken = 0;
  export let onSaved: () => void = () => {};

  let columnName = '';
  let entries: ValueMapEntry[] = [];

  // Reset whenever the modal is (re)opened, using the current target.
  $: openToken, resetFields(target);

  function resetFields(t: ValueMapInfo | undefined) {
    columnName = t?.column_name ?? '';
    entries = (t?.entries ?? [{ value: '', label: '' }]).map((e) => ({ ...e }));
  }

  $: hasEmptyField = entries.some(
    (e) => e.value.trim() === '' || e.label.trim() === '',
  );
  $: canSave = columnName.trim() !== '' && entries.length > 0 && !hasEmptyField;

  async function proceed() {
    const cleaned = entries.map((e) => ({
      value: e.value.trim(),
      label: e.label.trim(),
    }));
    try {
      if (target) {
        await api.value_maps
          .patch({
            value_map_id: target.id,
            database_id: databaseId,
            column_name: columnName.trim(),
            entries: cleaned,
          })
          .run();
      } else {
        await api.value_maps
          .add({
            database_id: databaseId,
            column_name: columnName.trim(),
            entries: cleaned,
          })
          .run();
      }
      toast.success('Value map saved');
      onSaved();
      controller.close();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }
</script>

<ControlledModal {controller}>
  <span slot="title">{target ? 'Edit value map' : 'Create value map'}</span>

  <div class="body">
    <LabeledInput label="Column name" layout="stacked">
      <TextInput bind:value={columnName} placeholder="e.g. tenant_id" />
    </LabeledInput>
    <p class="hint">
      Applies to every column with this name across all schemas and tables in
      this database.
    </p>

    <EntriesEditor {entries} on:change={(e) => (entries = e.detail)} />
    {#if hasEmptyField}
      <p class="warning">Every entry needs both a value and a label.</p>
    {/if}
  </div>

  <div use:portalToWindowFooter class="footer">
    <Button appearance="secondary" on:click={() => controller.close()}>
      Cancel
    </Button>
    <SpinnerButton
      appearance="primary"
      disabled={!canSave}
      label={target ? 'Save' : 'Create'}
      onClick={proceed}
    />
  </div>
</ControlledModal>

<style lang="scss">
  .body {
    display: flex;
    flex-direction: column;
    gap: var(--sm2, 0.625rem);
  }
  .hint {
    color: var(--color-text-muted, #666);
    font-size: var(--text-size-small, 0.85rem);
    margin: 0;
  }
  .warning {
    color: var(--color-warn, #a15c00);
    font-size: var(--text-size-small, 0.85rem);
    margin: 0;
  }
  .footer {
    display: flex;
    gap: var(--sm3, 0.5rem);
    justify-content: flex-end;
  }
</style>
