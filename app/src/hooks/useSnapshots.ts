import { useState, useCallback } from 'react';
import { upsertSnapshot, getSnapshotByYearMonth } from '../services/database';
import { Snapshot, SnapshotEntry } from '../types';

export function useSnapshots() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const saveSnapshot = useCallback(
    async (
      year: number,
      month: number,
      entries: Omit<SnapshotEntry, 'id' | 'snapshot_id'>[]
    ) => {
      setLoading(true);
      setError(null);
      try {
        await upsertSnapshot(year, month, entries);
      } catch (e) {
        setError('保存に失敗しました');
        throw e;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const loadSnapshot = useCallback(
    async (year: number, month: number): Promise<Snapshot | null> => {
      setLoading(true);
      setError(null);
      try {
        return await getSnapshotByYearMonth(year, month);
      } catch (e) {
        setError('データの読み込みに失敗しました');
        return null;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return { saveSnapshot, loadSnapshot, loading, error };
}
