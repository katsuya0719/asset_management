import type { Snapshot, SnapshotEntry } from './types.ts';

export type SnapshotEntryInput = Omit<SnapshotEntry, 'id' | 'snapshot_id'>;

/**
 * Data access boundary for snapshots. Hooks and screens depend only on this
 * interface, so the storage backend can be swapped (SQLite -> Supabase ->
 * PowerSync) without touching them.
 */
export interface SnapshotRepository {
  /** Prepare the backend (open DB, run migrations, ...). Call once at startup. */
  init(): Promise<void>;
  upsertSnapshot(
    year: number,
    month: number,
    entries: SnapshotEntryInput[]
  ): Promise<void>;
  getLatestSnapshot(): Promise<Snapshot | null>;
  getSnapshotByYearMonth(year: number, month: number): Promise<Snapshot | null>;
  /** Latest `count` snapshots in chronological order (oldest first). */
  getSnapshotsByRange(count: number): Promise<Snapshot[]>;
  deleteSnapshot(id: string): Promise<void>;
}
