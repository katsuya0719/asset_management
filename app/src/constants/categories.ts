import { Category, Owner } from '../types';

export const CATEGORIES: { value: Category; label: string }[] = [
  { value: 'mutual_fund', label: '投資信託' },
  { value: 'stock', label: '株' },
  { value: 'bond', label: '債券' },
  { value: 'cash', label: '現金' },
  { value: 'pension', label: '年金' },
];

export const OWNERS: { value: Owner; label: string }[] = [
  { value: 'self', label: '自分' },
  { value: 'spouse', label: '妻' },
  { value: 'child', label: '子供' },
];

export const CATEGORY_LABELS: Record<Category, string> = {
  mutual_fund: '投資信託',
  stock: '株',
  bond: '債券',
  cash: '現金',
  pension: '年金',
};

export const OWNER_LABELS: Record<Owner, string> = {
  self: '自分',
  spouse: '妻',
  child: '子供',
};
