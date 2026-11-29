'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CATEGORY_COLORS,
  CATEGORY_KEYS,
  CATEGORY_LABELS,
  OWNER_COLORS,
  OWNER_KEYS,
  OWNER_LABELS,
  formatAmount,
  type ChartDataPoint,
  type OwnerDataPoint,
} from '@asset-management/shared';

interface Props {
  mode: 'category' | 'owner';
  data: ChartDataPoint[];
  ownerData: OwnerDataPoint[];
}

export default function StackedBarChart({ mode, data, ownerData }: Props) {
  const series =
    mode === 'category'
      ? CATEGORY_KEYS.map((k) => ({ key: k, label: CATEGORY_LABELS[k], color: CATEGORY_COLORS[k] }))
      : OWNER_KEYS.map((k) => ({ key: k, label: OWNER_LABELS[k], color: OWNER_COLORS[k] }));
  // The series keys differ per mode, so recharts only sees untyped rows.
  const rows: readonly unknown[] = mode === 'category' ? data : ownerData;

  return (
    <ResponsiveContainer width="100%" height={320}>
      <BarChart data={rows}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="month" />
        <YAxis tickFormatter={(v: number) => `${Math.round(v / 10000).toLocaleString('ja-JP')}万`} width={72} />
        <Tooltip formatter={(v) => formatAmount(Number(v))} />
        <Legend />
        {series.map((s) => (
          <Bar key={s.key} dataKey={s.key} name={s.label} stackId="total" fill={s.color} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}
