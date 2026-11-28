import * as SQLite from 'expo-sqlite';
import { randomUUID } from 'expo-crypto';
import { Category, Owner, Snapshot } from '../types';
import { SnapshotEntryInput, SnapshotRepository } from './SnapshotRepository';

interface SnapshotRow {
  id: string;
  year: number;
  month: number;
  created_at: string;
  updated_at: string;
}

interface EntryRow {
  id: string;
  snapshot_id: string;
  category: Category;
  owner: Owner;
  amount: number;
}

// Schema versions (PRAGMA user_version)
//   0: no schema yet, or the V1 schema with INTEGER AUTOINCREMENT ids
//   1: UUID (TEXT) primary keys, UNIQUE(snapshot_id, category, owner)
const SCHEMA_VERSION = 1;

const CREATE_SCHEMA_SQL = `
  CREATE TABLE IF NOT EXISTS snapshots (
    id TEXT PRIMARY KEY NOT NULL,
    year INTEGER NOT NULL,
    month INTEGER NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    UNIQUE(year, month)
  );
  CREATE TABLE IF NOT EXISTS snapshot_entries (
    id TEXT PRIMARY KEY NOT NULL,
    snapshot_id TEXT NOT NULL,
    category TEXT NOT NULL,
    owner TEXT NOT NULL,
    amount INTEGER NOT NULL,
    FOREIGN KEY (snapshot_id) REFERENCES snapshots(id),
    UNIQUE(snapshot_id, category, owner)
  );
`;

/** Migrate the V1 schema (INTEGER ids) to the UUID schema, keeping all data. */
async function migrateV0ToV1(database: SQLite.SQLiteDatabase): Promise<void> {
  const legacy = await database.getFirstAsync<{ name: string }>(
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'snapshots'"
  );

  if (!legacy) {
    // Fresh install: nothing to migrate.
    await database.execAsync(CREATE_SCHEMA_SQL);
    return;
  }

  const oldSnapshots = await database.getAllAsync<{
    id: number;
    year: number;
    month: number;
    created_at: string;
    updated_at: string;
  }>('SELECT * FROM snapshots');

  // The old schema allowed several rows with the same (category, owner) in one
  // snapshot. The new schema does not, so merge them by summing the amounts.
  const oldEntries = await database.getAllAsync<{
    snapshot_id: number;
    category: Category;
    owner: Owner;
    amount: number;
  }>(
    `SELECT snapshot_id, category, owner, SUM(amount) AS amount
     FROM snapshot_entries
     GROUP BY snapshot_id, category, owner`
  );

  await database.withTransactionAsync(async () => {
    await database.execAsync(`
      ALTER TABLE snapshot_entries RENAME TO snapshot_entries_v0;
      ALTER TABLE snapshots RENAME TO snapshots_v0;
    `);
    await database.execAsync(CREATE_SCHEMA_SQL);

    const idMap = new Map<number, string>();
    for (const s of oldSnapshots) {
      const id = randomUUID();
      idMap.set(s.id, id);
      await database.runAsync(
        'INSERT INTO snapshots (id, year, month, created_at, updated_at) VALUES (?, ?, ?, ?, ?)',
        [id, s.year, s.month, s.created_at, s.updated_at]
      );
    }

    for (const e of oldEntries) {
      const snapshotId = idMap.get(e.snapshot_id);
      if (!snapshotId) continue;
      await database.runAsync(
        'INSERT INTO snapshot_entries (id, snapshot_id, category, owner, amount) VALUES (?, ?, ?, ?, ?)',
        [randomUUID(), snapshotId, e.category, e.owner, e.amount]
      );
    }

    // Keep the old tables as a backup until the next schema change.
    // They are harmless and can be dropped once the migration is verified.
  });
}

async function loadSnapshot(
  database: SQLite.SQLiteDatabase,
  row: SnapshotRow
): Promise<Snapshot> {
  const entries = await database.getAllAsync<EntryRow>(
    'SELECT * FROM snapshot_entries WHERE snapshot_id = ?',
    [row.id]
  );
  return {
    id: row.id,
    year: row.year,
    month: row.month,
    created_at: row.created_at,
    updated_at: row.updated_at,
    entries,
  };
}

export class SqliteSnapshotRepository implements SnapshotRepository {
  private db: SQLite.SQLiteDatabase | null = null;

  private async getDb(): Promise<SQLite.SQLiteDatabase> {
    if (!this.db) {
      this.db = await SQLite.openDatabaseAsync('asset_management.db');
    }
    return this.db;
  }

  async init(): Promise<void> {
    const database = await this.getDb();

    const row = await database.getFirstAsync<{ user_version: number }>(
      'PRAGMA user_version'
    );
    const version = row?.user_version ?? 0;

    if (version < 1) {
      await migrateV0ToV1(database);
      await database.execAsync(`PRAGMA user_version = ${SCHEMA_VERSION}`);
    }
  }

  async upsertSnapshot(
    year: number,
    month: number,
    entries: SnapshotEntryInput[]
  ): Promise<void> {
    const database = await this.getDb();
    const now = new Date().toISOString();

    // (snapshot, category, owner) is unique, so merge duplicate rows by summing.
    const merged = new Map<string, SnapshotEntryInput>();
    for (const entry of entries) {
      const key = `${entry.category}|${entry.owner}`;
      const existing = merged.get(key);
      if (existing) {
        existing.amount += entry.amount;
      } else {
        merged.set(key, { ...entry });
      }
    }

    await database.withTransactionAsync(async () => {
      await database.runAsync(
        `INSERT INTO snapshots (id, year, month, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(year, month) DO UPDATE SET updated_at = excluded.updated_at`,
        [randomUUID(), year, month, now, now]
      );

      const snapshot = await database.getFirstAsync<{ id: string }>(
        'SELECT id FROM snapshots WHERE year = ? AND month = ?',
        [year, month]
      );

      if (!snapshot) return;

      // Remove entries that are no longer present, then upsert the rest so that
      // existing entries keep their ids.
      const existing = await database.getAllAsync<{
        id: string;
        category: Category;
        owner: Owner;
      }>(
        'SELECT id, category, owner FROM snapshot_entries WHERE snapshot_id = ?',
        [snapshot.id]
      );
      for (const row of existing) {
        if (!merged.has(`${row.category}|${row.owner}`)) {
          await database.runAsync('DELETE FROM snapshot_entries WHERE id = ?', [
            row.id,
          ]);
        }
      }

      for (const entry of merged.values()) {
        await database.runAsync(
          `INSERT INTO snapshot_entries (id, snapshot_id, category, owner, amount)
           VALUES (?, ?, ?, ?, ?)
           ON CONFLICT(snapshot_id, category, owner) DO UPDATE SET amount = excluded.amount`,
          [randomUUID(), snapshot.id, entry.category, entry.owner, entry.amount]
        );
      }
    });
  }

  async getLatestSnapshot(): Promise<Snapshot | null> {
    const database = await this.getDb();
    const row = await database.getFirstAsync<SnapshotRow>(
      'SELECT * FROM snapshots ORDER BY year DESC, month DESC LIMIT 1'
    );
    return row ? loadSnapshot(database, row) : null;
  }

  async getSnapshotByYearMonth(
    year: number,
    month: number
  ): Promise<Snapshot | null> {
    const database = await this.getDb();
    const row = await database.getFirstAsync<SnapshotRow>(
      'SELECT * FROM snapshots WHERE year = ? AND month = ?',
      [year, month]
    );
    return row ? loadSnapshot(database, row) : null;
  }

  async getSnapshotsByRange(count: number): Promise<Snapshot[]> {
    const database = await this.getDb();
    const rows = await database.getAllAsync<SnapshotRow>(
      'SELECT * FROM snapshots ORDER BY year DESC, month DESC LIMIT ?',
      [count]
    );

    const snapshots: Snapshot[] = [];
    for (const row of rows) {
      snapshots.push(await loadSnapshot(database, row));
    }

    // Return chronological order (oldest first) for chart display
    return snapshots.reverse();
  }

  async deleteSnapshot(id: string): Promise<void> {
    const database = await this.getDb();
    await database.withTransactionAsync(async () => {
      await database.runAsync('DELETE FROM snapshot_entries WHERE snapshot_id = ?', [id]);
      await database.runAsync('DELETE FROM snapshots WHERE id = ?', [id]);
    });
  }
}
