import { useState, useEffect } from 'react';
import { buildDashboardData, type DashboardData } from '@asset-management/shared';
import { snapshotRepository } from '../repositories';

export function useDashboardData() {
  const [data, setData] = useState<DashboardData>(() => buildDashboardData(null, null));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [latest, recent] = await Promise.all([
        snapshotRepository.getLatestSnapshot(),
        snapshotRepository.getSnapshotsByRange(2),
      ]);
      const previous = recent.length >= 2 ? recent[recent.length - 2] : null;
      setData(buildDashboardData(latest, previous));
    } catch (e) {
      setError('データの読み込みに失敗しました');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return { ...data, loading, error, reload: load };
}
