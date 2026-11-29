'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CATEGORIES,
  OWNERS,
  type Category,
  type Owner,
} from '@asset-management/shared';
import { useSnapshots } from '../../../hooks/useSnapshots';

interface RowData {
  id: number;
  category: Category;
  owner: Owner;
  amount: string;
}

export default function InputPage() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [rows, setRows] = useState<RowData[]>([]);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const { saveSnapshot, loadSnapshot, loading } = useSnapshots();
  const nextId = useRef(0);

  const newRow = useCallback(
    (partial: Partial<RowData> = {}): RowData => ({
      id: nextId.current++,
      category: 'mutual_fund',
      owner: 'self',
      amount: '',
      ...partial,
    }),
    []
  );

  useEffect(() => {
    let cancelled = false;
    setMessage(null);
    loadSnapshot(year, month)
      .then((snapshot) => {
        if (cancelled) return;
        setRows(
          snapshot && snapshot.entries.length > 0
            ? snapshot.entries.map((e) =>
                newRow({ category: e.category, owner: e.owner, amount: String(e.amount) })
              )
            : [newRow()]
        );
      })
      .catch(() => {
        if (cancelled) return;
        setRows([newRow()]);
        setMessage({ type: 'error', text: 'データの読み込みに失敗しました' });
      });
    return () => {
      cancelled = true;
    };
  }, [year, month, loadSnapshot, newRow]);

  const shiftMonth = (delta: number) => {
    const d = new Date(year, month - 1 + delta, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth() + 1);
  };

  const updateRow = (id: number, patch: Partial<RowData>) =>
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  const handleSave = async () => {
    const valid = rows.filter((r) => r.amount !== '' && Number(r.amount) > 0);
    if (valid.length === 0) {
      setMessage({ type: 'error', text: '金額を1件以上入力してください' });
      return;
    }
    try {
      await saveSnapshot(
        year,
        month,
        valid.map((r) => ({ category: r.category, owner: r.owner, amount: Number(r.amount) }))
      );
      setMessage({ type: 'success', text: '保存しました' });
    } catch {
      setMessage({ type: 'error', text: '保存に失敗しました' });
    }
  };

  return (
    <>
      <h1 className="page-title">記録する</h1>
      <div className="month-selector">
        <button onClick={() => shiftMonth(-1)} aria-label="前の月">‹</button>
        <span>{year}年{month}月</span>
        <button onClick={() => shiftMonth(1)} aria-label="次の月">›</button>
      </div>

      <div className="card">
        {rows.map((row) => (
          <div key={row.id} className="row-input">
            <select
              className="select"
              value={row.category}
              onChange={(e) => updateRow(row.id, { category: e.target.value as Category })}
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
            <select
              className="select"
              value={row.owner}
              onChange={(e) => updateRow(row.id, { owner: e.target.value as Owner })}
            >
              {OWNERS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
            <input
              className="input"
              type="number"
              inputMode="numeric"
              min={0}
              step={1}
              placeholder="金額（円）"
              value={row.amount}
              onChange={(e) => updateRow(row.id, { amount: e.target.value })}
            />
            <button
              className="delete"
              aria-label="行を削除"
              onClick={() => setRows((prev) => prev.filter((r) => r.id !== row.id))}
            >
              ×
            </button>
          </div>
        ))}
        <button className="btn btn-secondary" onClick={() => setRows((prev) => [...prev, newRow()])}>
          ＋ 行を追加
        </button>
      </div>

      <div className="actions">
        <button className="btn" onClick={handleSave} disabled={loading}>
          {loading ? '保存中…' : '保存する'}
        </button>
        {message && <span className={message.type === 'success' ? 'success' : 'error'}>{message.text}</span>}
      </div>
    </>
  );
}
