import { randomUUID } from 'expo-crypto';
import {
  SupabaseSnapshotRepository,
  type SnapshotRepository,
} from '@asset-management/shared';
import { supabase } from '../lib/supabase';
import { SqliteSnapshotRepository } from './SqliteSnapshotRepository';

export type { SnapshotRepository, SnapshotEntryInput } from '@asset-management/shared';

// The only place that chooses the implementation. Swap it here for V2.5.
export const snapshotRepository: SnapshotRepository =
  new SupabaseSnapshotRepository(supabase, randomUUID);

// The pre-V2 on-device data. Only used for the one-time upload to Supabase.
export const localSnapshotRepository: SnapshotRepository =
  new SqliteSnapshotRepository();
