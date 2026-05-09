export function formatAmount(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  return `${sign}¥${abs.toLocaleString('ja-JP')}`;
}
