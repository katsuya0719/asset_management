import type { Category, Owner } from './types.ts';

/** Display order of categories. */
export const CATEGORY_KEYS = ['mutual_fund', 'stock', 'bond', 'cash'] as const satisfies readonly Category[];

/** Display order of owners. */
export const OWNER_KEYS = ['self', 'spouse', 'child'] as const satisfies readonly Owner[];

export const CATEGORY_LABELS: Record<Category, string> = {
  mutual_fund: '投資信託',
  stock: '株',
  bond: '債券',
  cash: '現金',
};

export const OWNER_LABELS: Record<Owner, string> = {
  self: '自分',
  spouse: '妻',
  child: '子供',
};

export const CATEGORY_COLORS: Record<Category, string> = {
  mutual_fund: '#4CAF50',
  stock: '#2196F3',
  bond: '#FF9800',
  cash: '#9E9E9E',
};

export const OWNER_COLORS: Record<Owner, string> = {
  self: '#00754A',
  spouse: '#2196F3',
  child: '#FF9800',
};

export const CATEGORIES: { value: Category; label: string }[] = CATEGORY_KEYS.map(
  (value) => ({ value, label: CATEGORY_LABELS[value] })
);

export const OWNERS: { value: Owner; label: string }[] = OWNER_KEYS.map(
  (value) => ({ value, label: OWNER_LABELS[value] })
);
