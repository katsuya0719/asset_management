import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildChartData,
  buildDashboardData,
  calcMonthOverMonth,
  sumEntries,
  totalsByCategory,
  totalsByOwner,
} from '../aggregation.ts';
import type { Snapshot, SnapshotEntry } from '../types.ts';

function snapshot(year: number, month: number, entries: SnapshotEntry[]): Snapshot {
  return {
    id: `${year}-${month}`,
    year,
    month,
    created_at: '',
    updated_at: '',
    entries,
  };
}

const entries: SnapshotEntry[] = [
  { category: 'cash', owner: 'spouse', amount: 300 },
  { category: 'stock', owner: 'self', amount: 1000 },
  { category: 'cash', owner: 'self', amount: 200 },
];

describe('totals', () => {
  it('sums all entries', () => {
    assert.equal(sumEntries(entries), 1500);
    assert.equal(sumEntries([]), 0);
  });

  it('groups by category in display order, only present ones', () => {
    assert.deepEqual(totalsByCategory(entries), [
      { category: 'stock', amount: 1000 },
      { category: 'cash', amount: 500 },
    ]);
  });

  it('groups by owner in display order, only present ones', () => {
    assert.deepEqual(totalsByOwner(entries), [
      { owner: 'self', amount: 1200 },
      { owner: 'spouse', amount: 300 },
    ]);
  });
});

describe('calcMonthOverMonth', () => {
  it('returns null without a previous month', () => {
    assert.equal(calcMonthOverMonth(100, null), null);
  });

  it('computes diff and percent', () => {
    assert.deepEqual(calcMonthOverMonth(110, 100), { diff: 10, percent: 10 });
    assert.deepEqual(calcMonthOverMonth(90, 100), { diff: -10, percent: -10 });
  });

  it('has no percent when the previous total is 0', () => {
    assert.deepEqual(calcMonthOverMonth(50, 0), { diff: 50, percent: null });
  });
});

describe('buildDashboardData', () => {
  it('returns the empty state without a snapshot', () => {
    assert.deepEqual(buildDashboardData(null, null), {
      snapshot: null,
      totalAmount: 0,
      categoryTotals: [],
      ownerTotals: [],
      previousMonthTotal: null,
    });
  });

  it('aggregates the latest snapshot and the previous total', () => {
    const latest = snapshot(2026, 5, entries);
    const prev = snapshot(2026, 4, [{ category: 'bond', owner: 'child', amount: 700 }]);
    const data = buildDashboardData(latest, prev);
    assert.equal(data.snapshot, latest);
    assert.equal(data.totalAmount, 1500);
    assert.equal(data.previousMonthTotal, 700);
    assert.equal(data.categoryTotals.length, 2);
    assert.equal(data.ownerTotals.length, 2);
  });
});

describe('buildChartData', () => {
  const snapshots = [
    snapshot(2025, 12, [{ category: 'cash', owner: 'self', amount: 100 }]),
    snapshot(2026, 1, [
      { category: 'cash', owner: 'self', amount: 150 },
      { category: 'stock', owner: 'spouse', amount: 50 },
    ]),
    snapshot(2026, 2, [{ category: 'stock', owner: 'child', amount: 80 }]),
  ];

  it('uses the extra oldest snapshot only for the first diff', () => {
    const { chartData, ownerChartData, monthlyDiffs } = buildChartData(snapshots, 2);

    assert.deepEqual(chartData.map((p) => p.month), ['1月', '2月']);
    assert.deepEqual(chartData[0], {
      month: '1月',
      year: 2026,
      month_num: 1,
      mutual_fund: 0,
      stock: 50,
      bond: 0,
      cash: 150,
      total: 200,
    });
    assert.deepEqual(ownerChartData[1], {
      month: '2月',
      year: 2026,
      month_num: 2,
      self: 0,
      spouse: 0,
      child: 80,
      total: 80,
    });

    assert.equal(monthlyDiffs.length, 2);
    assert.equal(monthlyDiffs[0].diff, 100);
    assert.deepEqual(monthlyDiffs[0].categoryDiffs, {
      mutual_fund: 0,
      stock: 50,
      bond: 0,
      cash: 50,
    });
    assert.equal(monthlyDiffs[1].diff, -120);
  });

  it('shows what exists when there are fewer snapshots than requested', () => {
    const { chartData, monthlyDiffs } = buildChartData(snapshots.slice(0, 2), 6);
    assert.equal(chartData.length, 2);
    assert.equal(monthlyDiffs[0].diff, null);
    assert.equal(monthlyDiffs[0].categoryDiffs.cash, null);
    assert.equal(monthlyDiffs[1].diff, 100);
  });

  it('handles no snapshots', () => {
    assert.deepEqual(buildChartData([], 6), {
      chartData: [],
      ownerChartData: [],
      monthlyDiffs: [],
    });
  });
});
