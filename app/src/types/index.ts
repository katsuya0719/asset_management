export type Category = 'mutual_fund' | 'stock' | 'bond' | 'cash' | 'pension';
export type Owner = 'self' | 'spouse' | 'child';

export interface SnapshotEntry {
  id?: number;
  snapshot_id?: number;
  category: Category;
  owner: Owner;
  amount: number;
}

export interface Snapshot {
  id: number;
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

export interface ChartDataPoint extends Record<string, unknown> {
  month: string; // e.g. "11月"
  year: number;
  month_num: number;
  mutual_fund: number;
  stock: number;
  bond: number;
  cash: number;
  pension: number;
  total: number;
}

export interface MonthlyDiff {
  month: string;
  year: number;
  month_num: number;
  total: number;
  diff: number | null;
  categoryDiffs: {
    mutual_fund: number | null;
    stock: number | null;
    bond: number | null;
    cash: number | null;
    pension: number | null;
  };
}
