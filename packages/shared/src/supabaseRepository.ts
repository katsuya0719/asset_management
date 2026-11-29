import type { SupabaseClient } from '@supabase/supabase-js';
import type { Category, Owner, Snapshot } from './types.ts';
import type { SnapshotEntryInput, SnapshotRepository } from './repository.ts';

interface EntryRow {
  id: string;
  snapshot_id: string;
  category: Category;
  owner: Owner;
  amount: number;
}

interface SnapshotRow {
  id: string;
  year: number;
  month: number;
  created_at: string;
  updated_at: string;
  snapshot_entries: EntryRow[];
}

const SNAPSHOT_SELECT = '*, snapshot_entries(*)';

function toSnapshot(row: SnapshotRow): Snapshot {
  return {
    id: row.id,
    year: row.year,
    month: row.month,
    created_at: row.created_at,
    updated_at: row.updated_at,
    entries: (row.snapshot_entries ?? []).map((e) => ({
      id: e.id,
      snapshot_id: e.snapshot_id,
      category: e.category,
      owner: e.owner,
      amount: Number(e.amount),
    })),
  };
}

export class SupabaseSnapshotRepository implements SnapshotRepository {
  private household: { userId: string; householdId: string } | null = null;
  private readonly client: SupabaseClient;
  private readonly generateId: () => string;

  /**
   * @param client a supabase-js client (signed in; RLS scopes all queries)
   * @param generateId UUID generator: `expo-crypto`'s randomUUID on mobile,
   *   `crypto.randomUUID` on the web. Injected because this package must not
   *   depend on a platform.
   */
  constructor(client: SupabaseClient, generateId: () => string) {
    this.client = client;
    this.generateId = generateId;
  }

  async init(): Promise<void> {
    // Nothing to prepare: the schema lives in Supabase (supabase/migrations).
  }

  private async getHouseholdId(): Promise<string> {
    const { data: sessionData } = await this.client.auth.getSession();
    const userId = sessionData.session?.user.id;
    if (!userId) throw new Error('ログインしていません');

    // Re-resolve when a different user signs in.
    if (this.household?.userId === userId) return this.household.householdId;

    const { data, error } = await this.client
      .from('household_members')
      .select('household_id')
      .eq('user_id', userId)
      .limit(1);
    if (error) throw error;
    if (!data || data.length === 0) {
      throw new Error('世帯に所属していません');
    }
    this.household = { userId, householdId: data[0].household_id };
    return this.household.householdId;
  }

  async upsertSnapshot(
    year: number,
    month: number,
    entries: SnapshotEntryInput[]
  ): Promise<void> {
    const householdId = await this.getHouseholdId();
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

    // Note: supabase-js has no multi-statement transaction, so these steps are
    // not atomic. A failed save can be retried safely (all steps are idempotent).
    const { data: existingSnapshot, error: findError } = await this.client
      .from('snapshots')
      .select('id')
      .eq('household_id', householdId)
      .eq('year', year)
      .eq('month', month)
      .maybeSingle();
    if (findError) throw findError;

    let snapshotId: string;
    if (existingSnapshot) {
      snapshotId = existingSnapshot.id;
      const { error } = await this.client
        .from('snapshots')
        .update({ updated_at: now })
        .eq('id', snapshotId);
      if (error) throw error;
    } else {
      snapshotId = this.generateId();
      const { error } = await this.client.from('snapshots').insert({
        id: snapshotId,
        household_id: householdId,
        year,
        month,
        created_at: now,
        updated_at: now,
      });
      if (error) throw error;
    }

    const { data: existingEntries, error: entriesError } = await this.client
      .from('snapshot_entries')
      .select('id, category, owner')
      .eq('snapshot_id', snapshotId);
    if (entriesError) throw entriesError;

    const idByKey = new Map<string, string>();
    const removedIds: string[] = [];
    for (const row of existingEntries ?? []) {
      const key = `${row.category}|${row.owner}`;
      idByKey.set(key, row.id);
      if (!merged.has(key)) removedIds.push(row.id);
    }

    if (removedIds.length > 0) {
      const { error } = await this.client
        .from('snapshot_entries')
        .delete()
        .in('id', removedIds);
      if (error) throw error;
    }

    if (merged.size > 0) {
      // Reuse existing ids so that upserting never rewrites a primary key.
      const rows = Array.from(merged.entries()).map(([key, entry]) => ({
        id: idByKey.get(key) ?? this.generateId(),
        snapshot_id: snapshotId,
        category: entry.category,
        owner: entry.owner,
        amount: entry.amount,
      }));
      const { error } = await this.client
        .from('snapshot_entries')
        .upsert(rows, { onConflict: 'snapshot_id,category,owner' });
      if (error) throw error;
    }
  }

  async getLatestSnapshot(): Promise<Snapshot | null> {
    const { data, error } = await this.client
      .from('snapshots')
      .select(SNAPSHOT_SELECT)
      .order('year', { ascending: false })
      .order('month', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw error;
    return data ? toSnapshot(data as SnapshotRow) : null;
  }

  async getSnapshotByYearMonth(
    year: number,
    month: number
  ): Promise<Snapshot | null> {
    const { data, error } = await this.client
      .from('snapshots')
      .select(SNAPSHOT_SELECT)
      .eq('year', year)
      .eq('month', month)
      .maybeSingle();
    if (error) throw error;
    return data ? toSnapshot(data as SnapshotRow) : null;
  }

  async getSnapshotsByRange(count: number): Promise<Snapshot[]> {
    const { data, error } = await this.client
      .from('snapshots')
      .select(SNAPSHOT_SELECT)
      .order('year', { ascending: false })
      .order('month', { ascending: false })
      .limit(count);
    if (error) throw error;
    // Chronological order (oldest first) for chart display
    return (data as SnapshotRow[]).map(toSnapshot).reverse();
  }

  async deleteSnapshot(id: string): Promise<void> {
    // snapshot_entries are removed by ON DELETE CASCADE.
    const { error } = await this.client.from('snapshots').delete().eq('id', id);
    if (error) throw error;
  }
}
