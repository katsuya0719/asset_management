'use client';

import { useState } from 'react';
import {
  CATEGORY_COLORS,
  CATEGORY_LABELS,
  OWNER_COLORS,
  OWNER_LABELS,
  formatAmount,
  type CategoryTotal,
  type OwnerTotal,
} from '@asset-management/shared';

interface Props {
  categoryTotals: CategoryTotal[];
  ownerTotals: OwnerTotal[];
}

type Mode = 'category' | 'owner';

export default function BreakdownList({ categoryTotals, ownerTotals }: Props) {
  const [mode, setMode] = useState<Mode>('category');

  const items =
    mode === 'category'
      ? categoryTotals.map((t) => ({
          key: t.category,
          label: CATEGORY_LABELS[t.category],
          amount: t.amount,
          color: CATEGORY_COLORS[t.category],
        }))
      : ownerTotals.map((t) => ({
          key: t.owner,
          label: OWNER_LABELS[t.owner],
          amount: t.amount,
          color: OWNER_COLORS[t.owner],
        }));

  const total = items.reduce((sum, i) => sum + i.amount, 0);

  return (
    <div className="card">
      <div className="toggle">
        <button className={mode === 'category' ? 'active' : ''} onClick={() => setMode('category')}>
          カテゴリー別
        </button>
        <button className={mode === 'owner' ? 'active' : ''} onClick={() => setMode('owner')}>
          所有者別
        </button>
      </div>
      {items.map((item) => (
        <div key={item.key} className="breakdown-row">
          <span className="dot" style={{ background: item.color }} />
          <span className="breakdown-label">{item.label}</span>
          <span className="breakdown-share">
            {total > 0 ? `${((item.amount / total) * 100).toFixed(1)}%` : '—'}
          </span>
          <span className="breakdown-amount">{formatAmount(item.amount)}</span>
        </div>
      ))}
    </div>
  );
}
