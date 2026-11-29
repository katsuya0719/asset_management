'use client';

import BreakdownList from '../../components/BreakdownList';
import ErrorMessage from '../../components/ErrorMessage';
import TotalAssetCard from '../../components/TotalAssetCard';
import { useDashboardData } from '../../hooks/useDashboardData';

export default function DashboardPage() {
  const { snapshot, totalAmount, categoryTotals, ownerTotals, previousMonthTotal, loading, error, reload } =
    useDashboardData();

  if (loading) return <div className="center muted">読み込み中…</div>;
  if (error) return <ErrorMessage message={error} onRetry={reload} />;

  return (
    <>
      <h1 className="page-title">ホーム</h1>
      {snapshot ? (
        <>
          <TotalAssetCard
            totalAmount={totalAmount}
            previousMonthTotal={previousMonthTotal}
            year={snapshot.year}
            month={snapshot.month}
          />
          <BreakdownList categoryTotals={categoryTotals} ownerTotals={ownerTotals} />
        </>
      ) : (
        <div className="center">
          <strong>データがありません</strong>
          <p className="muted">「記録する」タブから資産を入力してください</p>
        </div>
      )}
    </>
  );
}
