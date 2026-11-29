import {
  CATEGORY_KEYS,
  CATEGORY_LABELS,
  formatAmount,
  formatSignedAmount,
  type MonthlyDiff,
} from '@asset-management/shared';

function Diff({ value }: { value: number | null }) {
  if (value === null) return <span className="muted">—</span>;
  if (value === 0) return <span className="muted">{formatAmount(0)}</span>;
  return (
    <span style={{ color: value > 0 ? 'var(--positive)' : 'var(--negative)' }}>
      {formatSignedAmount(value)}
    </span>
  );
}

export default function MonthlyDataTable({ diffs }: { diffs: MonthlyDiff[] }) {
  if (diffs.length === 0) return null;
  const key = (d: MonthlyDiff) => `${d.year}-${d.month_num}`;

  return (
    <div className="card">
      <h2 style={{ fontSize: 16, marginTop: 0 }}>月次データ</h2>
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>項目</th>
              {diffs.map((d) => (
                <th key={key(d)}>{d.month}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>合計</strong></td>
              {diffs.map((d) => (
                <td key={key(d)}><strong>{formatAmount(d.total)}</strong></td>
              ))}
            </tr>
            <tr>
              <td className="muted">前月比</td>
              {diffs.map((d) => (
                <td key={key(d)}><Diff value={d.diff} /></td>
              ))}
            </tr>
            {CATEGORY_KEYS.map((cat) => (
              <tr key={cat} className="sub">
                <td>{CATEGORY_LABELS[cat]}の前月比</td>
                {diffs.map((d) => (
                  <td key={key(d)}><Diff value={d.categoryDiffs[cat]} /></td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
