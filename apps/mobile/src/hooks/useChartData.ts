import { useState, useEffect } from 'react';
import { buildChartData, type ChartData } from '@asset-management/shared';
import { snapshotRepository } from '../repositories';

export type { OwnerDataPoint } from '@asset-management/shared';

const EMPTY: ChartData = { chartData: [], ownerChartData: [], monthlyDiffs: [] };

export function useChartData(monthCount = 6) {
  const [data, setData] = useState<ChartData>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      // Fetch one extra so that the first displayed month has a diff.
      const snapshots = await snapshotRepository.getSnapshotsByRange(monthCount + 1);
      setData(buildChartData(snapshots, monthCount));
    } catch (e) {
      setError('データの読み込みに失敗しました');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [monthCount]);

  return { ...data, loading, error, reload: load };
}
