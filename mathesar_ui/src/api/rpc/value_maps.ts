import { rpcMethodTypeContainer } from '@mathesar/packages/json-rpc-client-builder';

import type { ValueMapEntry } from './_common/columnDisplayOptions';

/**
 * An application-owned dictionary mapping stored column values to human labels.
 *
 * A value map is scoped to a `column_name` within a database, so it applies to
 * every column of that name across all of the database's schemas and tables
 * (unless disabled per-column via `value_map_disabled` metadata). The mapping
 * lives only in Mathesar's internal database.
 */
export interface ValueMapInfo {
  id: number;
  database_id: number;
  column_name: string;
  entries: ValueMapEntry[];
}

export const value_maps = {
  list: rpcMethodTypeContainer<
    {
      database_id: number;
    },
    ValueMapInfo[]
  >(),

  add: rpcMethodTypeContainer<
    {
      database_id: number;
      column_name: string;
      entries: ValueMapEntry[];
    },
    ValueMapInfo
  >(),

  patch: rpcMethodTypeContainer<
    {
      value_map_id: number;
      database_id: number;
      column_name?: string;
      entries?: ValueMapEntry[];
    },
    ValueMapInfo
  >(),

  delete: rpcMethodTypeContainer<
    {
      value_map_id: number;
      database_id: number;
    },
    void
  >(),
};
