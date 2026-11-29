import { useState, useEffect } from 'react';
import { snapshotRepository } from '../repositories';
import { DashboardData, Category, Owner } from '../types';

export function useDashboardData() {
  const [data, setData] = useState<DashboardData>({
    snapshot: null,
    totalAmount: 0,
    categoryTotals: [],
    ownerTotals: [],
    previousMonthTotal: null,
  });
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

      if (!latest) {
        setData({ snapshot: null, totalAmount: 0, categoryTotals: [], ownerTotals: [], previousMonthTotal: null });
        return;
      }

      const totalAmount = latest.entries.reduce((sum, e) => sum + e.amount, 0);

      const categoryMap = new Map<Category, number>();
      const ownerMap = new Map<Owner, number>();
      for (const entry of latest.entries) {
        categoryMap.set(entry.category, (categoryMap.get(entry.category) ?? 0) + entry.amount);
        ownerMap.set(entry.owner, (ownerMap.get(entry.owner) ?? 0) + entry.amount);
      }

      const categoryTotals = Array.from(categoryMap.entries()).map(([category, amount]) => ({ category, amount }));
      const ownerTotals = Array.from(ownerMap.entries()).map(([owner, amount]) => ({ owner, amount }));

      let previousMonthTotal: number | null = null;
      if (recent.length >= 2) {
        const prev = recent[recent.length - 2];
        previousMonthTotal = prev.entries.reduce((sum, e) => sum + e.amount, 0);
      }

      setData({ snapshot: latest, totalAmount, categoryTotals, ownerTotals, previousMonthTotal });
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
