import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../../constants/colors';
import { formatAmount } from '../../utils/format';

interface Props {
  totalAmount: number;
  previousMonthTotal: number | null;
  year: number;
  month: number;
}

export default function TotalAssetCard({ totalAmount, previousMonthTotal, year, month }: Props) {
  const diff = previousMonthTotal !== null ? totalAmount - previousMonthTotal : null;
  const diffPercent =
    diff !== null && previousMonthTotal !== null && previousMonthTotal !== 0
      ? (diff / previousMonthTotal) * 100
      : null;

  const diffColor =
    diff === null ? Colors.neutral : diff > 0 ? Colors.positive : diff < 0 ? Colors.negative : Colors.neutral;

  return (
    <View style={styles.card}>
      <Text style={styles.label}>{year}年{month}月の総資産</Text>
      <Text style={styles.amount}>{formatAmount(totalAmount)}</Text>
      {diff !== null && (
        <View style={styles.diffRow}>
          <Text style={[styles.diffText, { color: diffColor }]}>
            {diff >= 0 ? '+' : ''}{formatAmount(diff)}
          </Text>
          {diffPercent !== null && (
            <Text style={[styles.diffPercent, { color: diffColor }]}>
              （{diffPercent >= 0 ? '+' : ''}{diffPercent.toFixed(1)}%）
            </Text>
          )}
          <Text style={styles.diffLabel}>前月比</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.darkGreen,
    borderRadius: 16,
    padding: 24,
    marginHorizontal: 16,
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 6,
  },
  amount: {
    fontSize: 36,
    fontWeight: '700',
    color: Colors.white,
    letterSpacing: -1,
  },
  diffRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 4,
  },
  diffText: {
    fontSize: 14,
    fontWeight: '600',
  },
  diffPercent: {
    fontSize: 13,
  },
  diffLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.6)',
    marginLeft: 4,
  },
});
