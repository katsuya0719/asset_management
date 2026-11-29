'use client';

import { useCallback, useEffect, useState } from 'react';
import { buildChartData, type ChartData } from '@asset-management/shared';
import { getSnapshotRepository } from '../lib/repository';

const EMPTY: ChartData = { chartData: [], ownerChartData: [], monthlyDiffs: [] };

export function useChartData(monthCount = 6) {
  const [data, setData] = useState<ChartData>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Fetch one extra so that the first displayed month has a diff.
      const snapshots = await getSnapshotRepository().getSnapshotsByRange(monthCount + 1);
      setData(buildChartData(snapshots, monthCount));
    } catch (e) {
      console.error('Load chart data failed:', e);
      setError('データの読み込みに失敗しました');
    } finally {
      setLoading(false);
    }
  }, [monthCount]);

  useEffect(() => {
    load();
  }, [load]);

  return { ...data, loading, error, reload: load };
}
