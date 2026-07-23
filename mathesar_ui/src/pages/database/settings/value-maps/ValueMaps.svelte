<script lang="ts">
  import { onMount } from 'svelte';

  import { api } from '@mathesar/api/rpc';
  import type { ValueMapInfo } from '@mathesar/api/rpc/value_maps';
  import GridTable from '@mathesar/components/grid-table/GridTable.svelte';
  import GridTableCell from '@mathesar/components/grid-table/GridTableCell.svelte';
  import InfoBox from '@mathesar/components/message-boxes/InfoBox.svelte';
  import { DatabaseSettingsRouteContext } from '@mathesar/contexts/DatabaseSettingsRouteContext';
  import { iconAddNew } from '@mathesar/icons';
  import { modal } from '@mathesar/stores/modal';
  import { getErrorMessage } from '@mathesar/utils/errors';
  import { Button, Icon, Spinner } from '@mathesar-component-library';

  import SettingsContentLayout from '../SettingsContentLayout.svelte';

  import ValueMapModal from './ValueMapModal.svelte';
  import ValueMapRow from './ValueMapRow.svelte';

  const routeContext = DatabaseSettingsRouteContext.get();
  const modalController = modal.spawnModalController();

  $: databaseId = $routeContext.database.id;

  let maps: ValueMapInfo[] = [];
  let loading = true;
  let error: string | undefined;
  let target: ValueMapInfo | undefined;
  let openToken = 0;

  async function refresh() {
    error = undefined;
    try {
      maps = await api.value_maps.list({ database_id: databaseId }).run();
    } catch (e) {
      error = getErrorMessage(e);
    }
  }

  onMount(async () => {
    await refresh();
    loading = false;
  });

  function create() {
    target = undefined;
    openToken += 1;
    modalController.open();
  }

  function edit(map: ValueMapInfo) {
    target = map;
    openToken += 1;
    modalController.open();
  }
</script>

<SettingsContentLayout>
  <svelte:fragment slot="title">Value maps</svelte:fragment>
  <svelte:fragment slot="actions">
    {#if !loading}
      <Button appearance="primary" on:click={create}>
        <Icon {...iconAddNew} />
        <span>Create value map</span>
      </Button>
    {/if}
  </svelte:fragment>

  <InfoBox>
    A value map displays a human-readable label instead of a raw stored value.
    Each map is scoped to a column name and applies to every column with that
    name across all schemas and tables in this database. The connected database
    is never modified.
  </InfoBox>

  {#if loading}
    <Spinner />
  {:else if maps.length === 0}
    <p class="empty">No value maps yet. Create one to get started.</p>
  {:else}
    <div class="value-maps-table">
      <GridTable>
        <GridTableCell header>Column name</GridTableCell>
        <GridTableCell header>Entries</GridTableCell>
        <GridTableCell header>Actions</GridTableCell>
        {#each maps as map (map.id)}
          <ValueMapRow {map} {databaseId} onEdit={edit} onChanged={refresh} />
        {/each}
      </GridTable>
    </div>
  {/if}

  {#if error}
    <p class="error">{error}</p>
  {/if}
</SettingsContentLayout>

<ValueMapModal
  controller={modalController}
  {databaseId}
  {target}
  {openToken}
  onSaved={refresh}
/>

<style lang="scss">
  .value-maps-table {
    --Grid-table__template-columns: 3fr 4fr 2fr;
    margin-top: var(--sm1, 0.75rem);
  }
  .empty {
    color: var(--color-text-muted, #666);
    margin-top: var(--sm1, 0.75rem);
  }
  .error {
    color: var(--color-error, #b00020);
  }
</style>
