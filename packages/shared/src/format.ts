/** 25000000 -> "¥25,000,000", -1200 -> "-¥1,200" */
export function formatAmount(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  return `${sign}¥${abs.toLocaleString('ja-JP')}`;
}

/** Like formatAmount, but positive values get a leading "+" (for diffs). */
export function formatSignedAmount(amount: number): string {
  return `${amount > 0 ? '+' : ''}${formatAmount(amount)}`;
}

/** 4.25 -> "+4.3%", -1 -> "-1.0%" */
export function formatSignedPercent(percent: number, fractionDigits = 1): string {
  return `${percent >= 0 ? '+' : ''}${percent.toFixed(fractionDigits)}%`;
}

/** 11 -> "11月" */
export function formatMonthLabel(month: number): string {
  return `${month}月`;
}
