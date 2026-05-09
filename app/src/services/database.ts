import * as SQLite from 'expo-sqlite';
import { Category, Owner, Snapshot, SnapshotEntry } from '../types';

let db: SQLite.SQLiteDatabase | null = null;

async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!db) {
    db = await SQLite.openDatabaseAsync('asset_management.db');
  }
  return db;
}

export async function initDatabase(): Promise<void> {
  const database = await getDb();
  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS snapshots (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      year INTEGER NOT NULL,
      month INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      UNIQUE(year, month)
    );
    CREATE TABLE IF NOT EXISTS snapshot_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      snapshot_id INTEGER NOT NULL,
      category TEXT NOT NULL,
      owner TEXT NOT NULL,
      amount INTEGER NOT NULL,
      FOREIGN KEY (snapshot_id) REFERENCES snapshots(id)
    );
  `);
}

export async function upsertSnapshot(
  year: number,
  month: number,
  entries: Omit<SnapshotEntry, 'id' | 'snapshot_id'>[]
): Promise<void> {
  const database = await getDb();
  const now = new Date().toISOString();

  await database.withTransactionAsync(async () => {
    await database.runAsync(
      `INSERT INTO snapshots (year, month, created_at, updated_at)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(year, month) DO UPDATE SET updated_at = excluded.updated_at`,
      [year, month, now, now]
    );

    const snapshot = await database.getFirstAsync<{ id: number }>(
      'SELECT id FROM snapshots WHERE year = ? AND month = ?',
      [year, month]
    );

    if (!snapshot) return;

    await database.runAsync(
      'DELETE FROM snapshot_entries WHERE snapshot_id = ?',
      [snapshot.id]
    );

    for (const entry of entries) {
      await database.runAsync(
        'INSERT INTO snapshot_entries (snapshot_id, category, owner, amount) VALUES (?, ?, ?, ?)',
        [snapshot.id, entry.category, entry.owner, entry.amount]
      );
    }
  });
}

export async function getLatestSnapshot(): Promise<Snapshot | null> {
  const database = await getDb();

  const row = await database.getFirstAsync<{
    id: number;
    year: number;
    month: number;
    created_at: string;
    updated_at: string;
  }>(
    'SELECT * FROM snapshots ORDER BY year DESC, month DESC LIMIT 1'
  );

  if (!row) return null;

  const entries = await database.getAllAsync<{
    id: number;
    snapshot_id: number;
    category: Category;
    owner: Owner;
    amount: number;
  }>(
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

export async function getSnapshotByYearMonth(
  year: number,
  month: number
): Promise<Snapshot | null> {
  const database = await getDb();

  const row = await database.getFirstAsync<{
    id: number;
    year: number;
    month: number;
    created_at: string;
    updated_at: string;
  }>(
    'SELECT * FROM snapshots WHERE year = ? AND month = ?',
    [year, month]
  );

  if (!row) return null;

  const entries = await database.getAllAsync<{
    id: number;
    snapshot_id: number;
    category: Category;
    owner: Owner;
    amount: number;
  }>(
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

export async function getSnapshotsByRange(count: number): Promise<Snapshot[]> {
  const database = await getDb();

  const rows = await database.getAllAsync<{
    id: number;
    year: number;
    month: number;
    created_at: string;
    updated_at: string;
  }>(
    'SELECT * FROM snapshots ORDER BY year DESC, month DESC LIMIT ?',
    [count]
  );

  if (rows.length === 0) return [];

  const snapshots: Snapshot[] = [];
  for (const row of rows) {
    const entries = await database.getAllAsync<{
      id: number;
      snapshot_id: number;
      category: Category;
      owner: Owner;
      amount: number;
    }>(
      'SELECT * FROM snapshot_entries WHERE snapshot_id = ?',
      [row.id]
    );
    snapshots.push({
      id: row.id,
      year: row.year,
      month: row.month,
      created_at: row.created_at,
      updated_at: row.updated_at,
      entries,
    });
  }

  // Return chronological order (oldest first) for chart display
  return snapshots.reverse();
}

export async function deleteSnapshot(id: number): Promise<void> {
  const database = await getDb();
  await database.withTransactionAsync(async () => {
    await database.runAsync('DELETE FROM snapshot_entries WHERE snapshot_id = ?', [id]);
    await database.runAsync('DELETE FROM snapshots WHERE id = ?', [id]);
  });
}
