import { useState, useCallback } from 'react';
import { snapshotRepository } from '../repositories';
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
        await snapshotRepository.upsertSnapshot(year, month, entries);
      } catch (e) {
        console.error('Save snapshot failed:', e);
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
        return await snapshotRepository.getSnapshotByYearMonth(year, month);
      } catch (e) {
        console.error('Load snapshot failed:', e);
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
