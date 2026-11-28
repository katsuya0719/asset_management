import { supabase } from '../lib/supabase';
import { SnapshotRepository } from './SnapshotRepository';
import { SqliteSnapshotRepository } from './SqliteSnapshotRepository';
import { SupabaseSnapshotRepository } from './SupabaseSnapshotRepository';

export type { SnapshotRepository, SnapshotEntryInput } from './SnapshotRepository';

// The only place that chooses the implementation. Swap it here for V2.5.
export const snapshotRepository: SnapshotRepository =
  new SupabaseSnapshotRepository(supabase);

// The pre-V2 on-device data. Only used for the one-time upload to Supabase.
export const localSnapshotRepository: SnapshotRepository =
  new SqliteSnapshotRepository();
