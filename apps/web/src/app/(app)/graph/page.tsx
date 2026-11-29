'use client';

import { useState } from 'react';
import ErrorMessage from '../../../components/ErrorMessage';
import MonthlyDataTable from '../../../components/MonthlyDataTable';
import StackedBarChart from '../../../components/StackedBarChart';
import { useChartData } from '../../../hooks/useChartData';

export default function GraphPage() {
  const [mode, setMode] = useState<'category' | 'owner'>('category');
  const { chartData, ownerChartData, monthlyDiffs, loading, error, reload } = useChartData(6);

  if (loading) return <div className="center muted">読み込み中…</div>;
  if (error) return <ErrorMessage message={error} onRetry={reload} />;

  return (
    <>
      <h1 className="page-title">推移グラフ</h1>
      {chartData.length === 0 ? (
        <div className="center">
          <strong>データがありません</strong>
          <p className="muted">「記録する」タブから資産を入力してください</p>
        </div>
      ) : (
        <>
          <div className="toggle">
            <button className={mode === 'category' ? 'active' : ''} onClick={() => setMode('category')}>
              カテゴリー別
            </button>
            <button className={mode === 'owner' ? 'active' : ''} onClick={() => setMode('owner')}>
              所有者別
            </button>
          </div>
          <div className="card">
            <StackedBarChart mode={mode} data={chartData} ownerData={ownerChartData} />
          </div>
          <MonthlyDataTable diffs={monthlyDiffs} />
        </>
      )}
    </>
  );
}
