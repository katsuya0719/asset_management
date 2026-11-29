'use client';

import { useCallback, useEffect, useState } from 'react';
import { buildDashboardData, type DashboardData } from '@asset-management/shared';
import { getSnapshotRepository } from '../lib/repository';

export function useDashboardData() {
  const [data, setData] = useState<DashboardData>(() => buildDashboardData(null, null));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const repository = getSnapshotRepository();
      const [latest, recent] = await Promise.all([
        repository.getLatestSnapshot(),
        repository.getSnapshotsByRange(2),
      ]);
      const previous = recent.length >= 2 ? recent[recent.length - 2] : null;
      setData(buildDashboardData(latest, previous));
    } catch (e) {
      console.error('Load dashboard failed:', e);
      setError('データの読み込みに失敗しました');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { ...data, loading, error, reload: load };
}
