import { CATEGORY_KEYS, OWNER_KEYS } from './categories.ts';
import { formatMonthLabel } from './format.ts';
import type {
  Category,
  CategoryTotal,
  ChartDataPoint,
  DashboardData,
  MonthOverMonth,
  MonthlyDiff,
  Owner,
  OwnerDataPoint,
  OwnerTotal,
  Snapshot,
  SnapshotEntry,
} from './types.ts';

/** Sum of all entry amounts. */
export function sumEntries(entries: readonly SnapshotEntry[]): number {
  return entries.reduce((sum, e) => sum + e.amount, 0);
}

function sumBy<K extends string>(
  entries: readonly SnapshotEntry[],
  keys: readonly K[],
  keyOf: (e: SnapshotEntry) => K
): Record<K, number> {
  const totals = Object.fromEntries(keys.map((k) => [k, 0])) as Record<K, number>;
  for (const e of entries) {
    const key = keyOf(e);
    if (key in totals) totals[key] += e.amount;
  }
  return totals;
}

/**
 * Totals per category, in display order. Only categories that appear in
 * `entries` are included.
 */
export function totalsByCategory(entries: readonly SnapshotEntry[]): CategoryTotal[] {
  const totals = sumBy<Category>(entries, CATEGORY_KEYS, (e) => e.category);
  const present = new Set(entries.map((e) => e.category));
  return CATEGORY_KEYS.filter((c) => present.has(c)).map((category) => ({
    category,
    amount: totals[category],
  }));
}

/**
 * Totals per owner, in display order. Only owners that appear in `entries`
 * are included.
 */
export function totalsByOwner(entries: readonly SnapshotEntry[]): OwnerTotal[] {
  const totals = sumBy<Owner>(entries, OWNER_KEYS, (e) => e.owner);
  const present = new Set(entries.map((e) => e.owner));
  return OWNER_KEYS.filter((o) => present.has(o)).map((owner) => ({
    owner,
    amount: totals[owner],
  }));
}

/** Change from `previous` to `current`, or null when there is no previous month. */
export function calcMonthOverMonth(
  current: number,
  previous: number | null
): MonthOverMonth | null {
  if (previous === null) return null;
  const diff = current - previous;
  return { diff, percent: previous !== 0 ? (diff / previous) * 100 : null };
}

/**
 * Dashboard figures for the latest snapshot.
 * @param previous the snapshot recorded before `latest` (null if none)
 */
export function buildDashboardData(
  latest: Snapshot | null,
  previous: Snapshot | null
): DashboardData {
  if (!latest) {
    return {
      snapshot: null,
      totalAmount: 0,
      categoryTotals: [],
      ownerTotals: [],
      previousMonthTotal: null,
    };
  }
  return {
    snapshot: latest,
    totalAmount: sumEntries(latest.entries),
    categoryTotals: totalsByCategory(latest.entries),
    ownerTotals: totalsByOwner(latest.entries),
    previousMonthTotal: previous ? sumEntries(previous.entries) : null,
  };
}

export function toCategoryChartPoint(snapshot: Snapshot): ChartDataPoint {
  const totals = sumBy<Category>(snapshot.entries, CATEGORY_KEYS, (e) => e.category);
  return {
    month: formatMonthLabel(snapshot.month),
    year: snapshot.year,
    month_num: snapshot.month,
    ...totals,
    total: sumEntries(snapshot.entries),
  };
}

export function toOwnerChartPoint(snapshot: Snapshot): OwnerDataPoint {
  const totals = sumBy<Owner>(snapshot.entries, OWNER_KEYS, (e) => e.owner);
  return {
    month: formatMonthLabel(snapshot.month),
    year: snapshot.year,
    month_num: snapshot.month,
    ...totals,
    total: sumEntries(snapshot.entries),
  };
}

/**
 * Month-over-month differences for each point, compared with the point
 * before it. The first point has no previous one, so its diffs are null.
 */
export function calcMonthlyDiffs(points: readonly ChartDataPoint[]): MonthlyDiff[] {
  return points.map((point, i) => {
    const prev = i > 0 ? points[i - 1] : null;
    const categoryDiffs = Object.fromEntries(
      CATEGORY_KEYS.map((c) => [c, prev ? point[c] - prev[c] : null])
    ) as Record<Category, number | null>;
    return {
      month: point.month,
      year: point.year,
      month_num: point.month_num,
      total: point.total,
      diff: prev ? point.total - prev.total : null,
      categoryDiffs,
    };
  });
}

export interface ChartData {
  chartData: ChartDataPoint[];
  ownerChartData: OwnerDataPoint[];
  monthlyDiffs: MonthlyDiff[];
}

/**
 * Chart and diff-table data for the last `monthCount` snapshots.
 *
 * Pass up to `monthCount + 1` snapshots in chronological order (oldest
 * first): the extra oldest one is not displayed, but lets the first displayed
 * month have a month-over-month diff.
 */
export function buildChartData(
  snapshots: readonly Snapshot[],
  monthCount: number
): ChartData {
  const allPoints = snapshots.map(toCategoryChartPoint);
  const displayFrom = Math.max(0, allPoints.length - monthCount);
  return {
    chartData: allPoints.slice(displayFrom),
    ownerChartData: snapshots.slice(displayFrom).map(toOwnerChartPoint),
    monthlyDiffs: calcMonthlyDiffs(allPoints).slice(displayFrom),
  };
}
