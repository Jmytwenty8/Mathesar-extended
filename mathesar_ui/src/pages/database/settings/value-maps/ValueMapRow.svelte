<script lang="ts">
  import { api } from '@mathesar/api/rpc';
  import type { ValueMapInfo } from '@mathesar/api/rpc/value_maps';
  import GridTableCell from '@mathesar/components/grid-table/GridTableCell.svelte';
  import { iconDeleteMajor, iconEdit } from '@mathesar/icons';
  import { confirm } from '@mathesar/stores/confirmation';
  import { toast } from '@mathesar/stores/toast';
  import { getErrorMessage } from '@mathesar/utils/errors';
  import { Button, Icon, SpinnerButton } from '@mathesar-component-library';

  export let map: ValueMapInfo;
  export let databaseId: number;
  export let onEdit: (map: ValueMapInfo) => void;
  export let onChanged: () => void;

  $: preview = map.entries
    .slice(0, 3)
    .map((e) => `${e.value} → ${e.label}`)
    .join(', ');

  async function deleteMap() {
    try {
      await api.value_maps
        .delete({ value_map_id: map.id, database_id: databaseId })
        .run();
      toast.success('Value map deleted');
      onChanged();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }
</script>

<GridTableCell>{map.column_name}</GridTableCell>
<GridTableCell>
  <span class="count">{map.entries.length}</span>
  {#if preview}<span class="preview">{preview}{map.entries.length > 3 ? '…' : ''}</span>{/if}
</GridTableCell>
<GridTableCell>
  <div class="actions">
    <Button appearance="secondary" on:click={() => onEdit(map)}>
      <Icon {...iconEdit} size="0.8em" />
      <span>Edit</span>
    </Button>
    <SpinnerButton
      appearance="danger"
      label=""
      tooltip="Delete value map"
      icon={iconDeleteMajor}
      confirm={() =>
        confirm({
          title: `Delete the value map for “${map.column_name}”?`,
          body: [
            'Columns with this name will show their raw stored value again.',
            'This does not change your connected database.',
          ],
          proceedButton: { label: 'Delete value map', icon: iconDeleteMajor },
        })}
      onClick={deleteMap}
    />
  </div>
</GridTableCell>

<style lang="scss">
  .count {
    font-variant-numeric: tabular-nums;
    margin-right: var(--sm4, 0.25rem);
  }
  .preview {
    color: var(--color-text-muted, #888);
    font-size: var(--text-size-small, 0.85rem);
  }
  .actions {
    display: flex;
    gap: var(--sm3, 0.5rem);
    align-items: center;
  }
</style>
