import { useState, useEffect } from 'react';
import { getSnapshotsByRange } from '../services/database';
import { ChartDataPoint, MonthlyDiff } from '../types';

const MONTH_LABELS: Record<number, string> = {
  1: '1月', 2: '2月', 3: '3月', 4: '4月', 5: '5月', 6: '6月',
  7: '7月', 8: '8月', 9: '9月', 10: '10月', 11: '11月', 12: '12月',
};

export interface OwnerDataPoint extends Record<string, unknown> {
  month: string;
  year: number;
  month_num: number;
  self: number;
  spouse: number;
  child: number;
  total: number;
}

export interface OwnerMonthlyDiff {
  month: string;
  year: number;
  month_num: number;
  total: number;
  diff: number | null;
  ownerDiffs: {
    self: number | null;
    spouse: number | null;
    child: number | null;
  };
}

export function useChartData(monthCount = 6) {
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const [ownerChartData, setOwnerChartData] = useState<OwnerDataPoint[]>([]);
  const [monthlyDiffs, setMonthlyDiffs] = useState<MonthlyDiff[]>([]);
  const [ownerMonthlyDiffs, setOwnerMonthlyDiffs] = useState<OwnerMonthlyDiff[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const snapshots = await getSnapshotsByRange(monthCount + 1);

      const allPoints: ChartDataPoint[] = snapshots.map((s) => {
        const totals = { mutual_fund: 0, stock: 0, bond: 0, cash: 0, pension: 0 };
        for (const e of s.entries) {
          totals[e.category as keyof typeof totals] += e.amount;
        }
        return {
          month: MONTH_LABELS[s.month],
          year: s.year,
          month_num: s.month,
          ...totals,
          total: Object.values(totals).reduce((a, b) => a + b, 0),
        };
      });

      const allOwnerPoints: OwnerDataPoint[] = snapshots.map((s) => {
        const totals = { self: 0, spouse: 0, child: 0 };
        for (const e of s.entries) {
          totals[e.owner as keyof typeof totals] += e.amount;
        }
        return {
          month: MONTH_LABELS[s.month],
          year: s.year,
          month_num: s.month,
          ...totals,
          total: Object.values(totals).reduce((a, b) => a + b, 0),
        };
      });

      const displayPoints = allPoints.slice(-monthCount);
      const displayOwnerPoints = allOwnerPoints.slice(-monthCount);

      setChartData(displayPoints);
      setOwnerChartData(displayOwnerPoints);

      // カテゴリー別 diffs
      const diffs: MonthlyDiff[] = displayPoints.map((point) => {
        const idxInAll = allPoints.indexOf(point);
        const prev = idxInAll > 0 ? allPoints[idxInAll - 1] : null;
        return {
          month: point.month,
          year: point.year,
          month_num: point.month_num,
          total: point.total,
          diff: prev !== null ? point.total - prev.total : null,
          categoryDiffs: {
            mutual_fund: prev !== null ? point.mutual_fund - prev.mutual_fund : null,
            stock: prev !== null ? point.stock - prev.stock : null,
            bond: prev !== null ? point.bond - prev.bond : null,
            cash: prev !== null ? point.cash - prev.cash : null,
            pension: prev !== null ? point.pension - prev.pension : null,
          },
        };
      });

      // 所有者別 diffs
      const ownerDiffs: OwnerMonthlyDiff[] = displayOwnerPoints.map((point) => {
        const idxInAll = allOwnerPoints.indexOf(point);
        const prev = idxInAll > 0 ? allOwnerPoints[idxInAll - 1] : null;
        return {
          month: point.month as string,
          year: point.year as number,
          month_num: point.month_num as number,
          total: point.total as number,
          diff: prev !== null ? (point.total as number) - (prev.total as number) : null,
          ownerDiffs: {
            self:   prev !== null ? (point.self as number)   - (prev.self as number)   : null,
            spouse: prev !== null ? (point.spouse as number) - (prev.spouse as number) : null,
            child:  prev !== null ? (point.child as number)  - (prev.child as number)  : null,
          },
        };
      });

      setMonthlyDiffs(diffs);
      setOwnerMonthlyDiffs(ownerDiffs);
    } catch (e) {
      setError('データの読み込みに失敗しました');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [monthCount]);

  return { chartData, ownerChartData, monthlyDiffs, ownerMonthlyDiffs, loading, error, reload: load };
}
