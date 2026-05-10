export function formatAmount(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  const formatted = Math.floor(abs).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${sign}¥${formatted}`;
}
