import AsyncStorage from '@react-native-async-storage/async-storage';
import { localSnapshotRepository, snapshotRepository } from '../repositories';

const MIGRATED_KEY = 'local_data_migrated_v1';

/** True when on-device (pre-V2) data exists and has not been handled yet. */
export async function hasLocalDataToMigrate(): Promise<boolean> {
  if ((await AsyncStorage.getItem(MIGRATED_KEY)) !== null) return false;
  await localSnapshotRepository.init();
  return (await localSnapshotRepository.getLatestSnapshot()) !== null;
}

/** Remember the user's choice so the prompt does not appear again. */
export async function markLocalMigrationHandled(): Promise<void> {
  await AsyncStorage.setItem(MIGRATED_KEY, new Date().toISOString());
}

export interface MigrationResult {
  uploaded: number;
  skipped: number;
}

/**
 * One-time upload of the local SQLite data to Supabase. Months that already
 * exist remotely are skipped so that existing cloud data is never overwritten.
 * Safe to retry after a partial failure.
 */
export async function migrateLocalData(): Promise<MigrationResult> {
  await localSnapshotRepository.init();
  const local = await localSnapshotRepository.getSnapshotsByRange(10000);

  let uploaded = 0;
  let skipped = 0;
  for (const snapshot of local) {
    const remote = await snapshotRepository.getSnapshotByYearMonth(
      snapshot.year,
      snapshot.month
    );
    if (remote) {
      skipped++;
      continue;
    }
    await snapshotRepository.upsertSnapshot(
      snapshot.year,
      snapshot.month,
      snapshot.entries.map(({ category, owner, amount }) => ({
        category,
        owner,
        amount,
      }))
    );
    uploaded++;
  }

  await markLocalMigrationHandled();
  return { uploaded, skipped };
}
