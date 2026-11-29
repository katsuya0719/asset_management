import {
  calcMonthOverMonth,
  formatAmount,
  formatSignedAmount,
  formatSignedPercent,
} from '@asset-management/shared';

interface Props {
  totalAmount: number;
  previousMonthTotal: number | null;
  year: number;
  month: number;
}

export default function TotalAssetCard({ totalAmount, previousMonthTotal, year, month }: Props) {
  const change = calcMonthOverMonth(totalAmount, previousMonthTotal);

  return (
    <div className="total-card">
      <div className="total-label">
        {year}年{month}月の総資産
      </div>
      <div className="total-amount">{formatAmount(totalAmount)}</div>
      {change && (
        <div className="total-diff">
          <span>{formatSignedAmount(change.diff)}</span>
          {change.percent !== null && <span>（{formatSignedPercent(change.percent)}）</span>}
          <span style={{ opacity: 0.7 }}>前月比</span>
        </div>
      )}
    </div>
  );
}
