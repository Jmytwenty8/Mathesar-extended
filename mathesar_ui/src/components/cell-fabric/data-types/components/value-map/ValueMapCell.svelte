<script lang="ts">
  import { createEventDispatcher } from 'svelte';

  import type { ValueMapEntry } from '@mathesar/api/rpc/_common/columnDisplayOptions';
  import CellValue from '@mathesar/components/CellValue.svelte';
  import { AttachableDropdown, TextInput } from '@mathesar-component-library';

  import CellWrapper from '../CellWrapper.svelte';
  import type { CellTypeProps } from '../typeDefinitions';

  import {
    filterValueMapEntries,
    makeValueMapLabelGetter,
    resolveTypedValue,
  } from '../../valueMap';

  type $$Props = CellTypeProps<string> & { entries: ValueMapEntry[] };

  const dispatch = createEventDispatcher();

  export let isActive: $$Props['isActive'];
  export let value: $$Props['value'] = undefined;
  export let setValue: (newValue: string | null | undefined) => void;
  export let disabled: $$Props['disabled'];
  export let isIndependentOfSheet: $$Props['isIndependentOfSheet'] = false;
  export let entries: ValueMapEntry[] = [];

  let cellRef: HTMLElement;
  let isEditMode = false;
  let query = '';

  $: getLabel = makeValueMapLabelGetter(entries);
  $: displayValue =
    value === null || value === undefined ? value : getLabel(value);
  $: suggestions = isEditMode ? filterValueMapEntries(entries, query) : [];

  function enterEditMode() {
    if (disabled) return;
    query = value === null || value === undefined ? '' : String(value);
    isEditMode = true;
  }

  function commit(newValue: string | null) {
    if (newValue !== value) {
      setValue(newValue);
    }
    isEditMode = false;
  }

  function commitTyped() {
    commit(resolveTypedValue(entries, query));
  }

  function pick(entry: ValueMapEntry) {
    commit(entry.value);
    cellRef?.focus();
  }

  function handleKeyDown(e: KeyboardEvent) {
    if (isEditMode) {
      switch (e.key) {
        case 'Enter':
          commitTyped();
          e.preventDefault();
          break;
        case 'Escape':
          isEditMode = false;
          break;
        case 'Tab':
          commitTyped();
          dispatch('movementKeyDown', { originalEvent: e, key: e.key });
          break;
        default:
          // Let the text input handle typing and cursor movement.
          break;
      }
      return;
    }
    switch (e.key) {
      case 'Enter':
        enterEditMode();
        e.preventDefault();
        break;
      case 'ArrowLeft':
      case 'ArrowRight':
      case 'ArrowUp':
      case 'ArrowDown':
      case 'Tab':
        dispatch('movementKeyDown', { originalEvent: e, key: e.key });
        break;
      default:
        break;
    }
  }

  function handleInputBlur() {
    if (isEditMode) {
      commitTyped();
    }
  }
</script>

<CellWrapper
  bind:element={cellRef}
  {isActive}
  {disabled}
  {isIndependentOfSheet}
  mode={isEditMode ? 'edit' : 'default'}
  on:dblclick={enterEditMode}
  on:keydown={handleKeyDown}
  on:mouseenter
>
  {#if isEditMode}
    <TextInput
      focusOnMount={true}
      {disabled}
      value={query}
      onValueChange={(v) => {
        query = v ?? '';
      }}
      on:blur={handleInputBlur}
    />
    <AttachableDropdown
      trigger={cellRef}
      isOpen={suggestions.length > 0}
      class="value-map-cell-dropdown retain-active-cell"
    >
      <ul class="value-map-suggestions">
        {#each suggestions as entry (entry.value)}
          <li>
            <button
              type="button"
              class="suggestion"
              on:mousedown|preventDefault={() => pick(entry)}
            >
              <span class="label">{entry.label}</span>
              <span class="raw">{entry.value}</span>
            </button>
          </li>
        {/each}
      </ul>
    </AttachableDropdown>
  {:else}
    <div class="content" class:nowrap={!isActive && !isIndependentOfSheet}>
      <CellValue value={displayValue} />
    </div>
  {/if}
</CellWrapper>

<style lang="scss">
  .content {
    overflow: hidden;
    position: relative;
    text-overflow: ellipsis;
    &.nowrap {
      white-space: nowrap;
    }
  }
  :global(.dropdown.content.value-map-cell-dropdown) {
    border: 1px solid var(--color-border-grid);
    max-width: 320px;
  }
  .value-map-suggestions {
    list-style: none;
    margin: 0;
    padding: 0;
    max-height: 240px;
    overflow-y: auto;
  }
  .suggestion {
    display: flex;
    justify-content: space-between;
    gap: var(--sm3, 0.5rem);
    width: 100%;
    border: none;
    background: transparent;
    text-align: left;
    padding: var(--sm4, 0.25rem) var(--sm3, 0.5rem);
    cursor: pointer;

    &:hover {
      background: var(--color-hover, rgba(0, 0, 0, 0.05));
    }

    .raw {
      color: var(--color-text-muted, #888);
      font-size: var(--text-size-small, 0.85rem);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
</style>
