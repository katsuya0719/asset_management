import { SnapshotRepository } from './SnapshotRepository';
import { SqliteSnapshotRepository } from './SqliteSnapshotRepository';

export type { SnapshotRepository, SnapshotEntryInput } from './SnapshotRepository';

// The only place that chooses the implementation. Swap it here for V2/V2.5.
export const snapshotRepository: SnapshotRepository =
  new SqliteSnapshotRepository();
