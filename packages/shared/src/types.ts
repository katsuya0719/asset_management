export type Category = 'mutual_fund' | 'stock' | 'bond' | 'cash';
export type Owner = 'self' | 'spouse' | 'child';

export interface SnapshotEntry {
  id?: string;
  snapshot_id?: string;
  category: Category;
  owner: Owner;
  amount: number;
}

export interface Snapshot {
  id: string;
  year: number;
  month: number;
  created_at: string;
  updated_at: string;
  entries: SnapshotEntry[];
}

export interface CategoryTotal {
  category: Category;
  amount: number;
}

export interface OwnerTotal {
  owner: Owner;
  amount: number;
}

export interface DashboardData {
  snapshot: Snapshot | null;
  totalAmount: number;
  categoryTotals: CategoryTotal[];
  ownerTotals: OwnerTotal[];
  previousMonthTotal: number | null;
}

interface ChartPointBase {
  month: string; // e.g. "11月"
  year: number;
  month_num: number;
  total: number;
}

export type ChartDataPoint = ChartPointBase & Record<Category, number>;
export type OwnerDataPoint = ChartPointBase & Record<Owner, number>;

export interface MonthlyDiff {
  month: string;
  year: number;
  month_num: number;
  total: number;
  diff: number | null;
  categoryDiffs: Record<Category, number | null>;
}

export interface MonthOverMonth {
  diff: number;
  /** null when the previous total is 0 (no meaningful percentage). */
  percent: number | null;
}
