'use client';

import { useCallback, useState } from 'react';
import type { Snapshot, SnapshotEntryInput } from '@asset-management/shared';
import { getSnapshotRepository } from '../lib/repository';

export function useSnapshots() {
  const [loading, setLoading] = useState(false);

  const saveSnapshot = useCallback(
    async (year: number, month: number, entries: SnapshotEntryInput[]) => {
      setLoading(true);
      try {
        await getSnapshotRepository().upsertSnapshot(year, month, entries);
      } catch (e) {
        console.error('Save snapshot failed:', e);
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
      try {
        return await getSnapshotRepository().getSnapshotByYearMonth(year, month);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return { saveSnapshot, loadSnapshot, loading };
}
