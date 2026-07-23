import type { RawColumnWithMetadata } from '@mathesar/api/rpc/columns';
import GrowableTextArea from '@mathesar/components/GrowableTextArea.svelte';
import { TextInput, optionalNonNullable } from '@mathesar-component-library';
import type {
  ComponentAndProps,
  TextInputProps,
} from '@mathesar-component-library/types';

import TextAreaCell from './components/textarea/TextAreaCell.svelte';
import TextBoxCell from './components/textbox/TextBoxCell.svelte';
import ValueMapCell from './components/value-map/ValueMapCell.svelte';
import type { CellComponentFactory } from './typeDefinitions';
import { makeValueMapLabelGetter } from './valueMap';

/**
 * A name-scoped value map applies to this column when `value_map_entries` has
 * been injected onto its metadata by the `processedColumns` derivation (from
 * the per-database value-maps store). When it does, the grid cell renders as a
 * label + type-or-pick combobox; otherwise it's a plain text cell.
 */
function getActiveValueMapEntries(column: RawColumnWithMetadata) {
  const entries = column.metadata?.value_map_entries;
  return entries && entries.length ? entries : undefined;
}

const stringType: CellComponentFactory = {
  initialInputValue: '',
  get: (
    column: RawColumnWithMetadata,
    config?: { multiLine?: boolean },
  ): ComponentAndProps => {
    const valueMapEntries = getActiveValueMapEntries(column);
    if (valueMapEntries) {
      return { component: ValueMapCell, props: { entries: valueMapEntries } };
    }
    const typeOptions = column.type_options ?? {};
    const component = config?.multiLine ? TextAreaCell : TextBoxCell;
    return { component, props: typeOptions };
  },
  getInput: (
    column: RawColumnWithMetadata,
    config?: { multiLine?: boolean },
  ): ComponentAndProps<TextInputProps> => {
    // Value-map columns intentionally use a plain text input here (record page /
    // default-value editing): free-text entry, no dropdown. The grid uses the
    // ValueMapCell combobox instead.
    const component = config?.multiLine ? GrowableTextArea : TextInput;
    return {
      component,
      props: {
        maxlength: optionalNonNullable(column.type_options?.length),
      },
    };
  },
  getSimpleInput: (
    column: RawColumnWithMetadata,
  ): ComponentAndProps<TextInputProps> => ({
    component: TextInput,
    props: {
      maxlength: optionalNonNullable(column.type_options?.length),
    },
  }),
  getDisplayFormatter: (column: RawColumnWithMetadata) => {
    const valueMapEntries = getActiveValueMapEntries(column);
    if (valueMapEntries) {
      const getLabel = makeValueMapLabelGetter(valueMapEntries);
      return (value: unknown) => getLabel(value as string | null | undefined);
    }
    return String;
  },
};

export default stringType;
