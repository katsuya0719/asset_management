import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { CategoryTotal, OwnerTotal } from '../../types';
import { CATEGORY_LABELS, OWNER_LABELS } from '../../constants/categories';
import { Colors, CategoryColors } from '../../constants/colors';
import { formatAmount } from '../../utils/format';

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
          color: CategoryColors[t.category],
        }))
      : ownerTotals.map((t) => ({
          key: t.owner,
          label: OWNER_LABELS[t.owner],
          amount: t.amount,
          color: Colors.ctaGreen,
        }));

  const total = items.reduce((sum, i) => sum + i.amount, 0);

  return (
    <View style={styles.card}>
      <View style={styles.toggleRow}>
        {(['category', 'owner'] as Mode[]).map((m) => (
          <TouchableOpacity
            key={m}
            style={[styles.toggleButton, mode === m && styles.toggleActive]}
            onPress={() => setMode(m)}
          >
            <Text style={[styles.toggleText, mode === m && styles.toggleTextActive]}>
              {m === 'category' ? 'カテゴリー別' : '所有者別'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      {items.map((item) => (
        <View key={item.key} style={styles.row}>
          <View style={[styles.dot, { backgroundColor: item.color }]} />
          <Text style={styles.label}>{item.label}</Text>
          <View style={styles.rightSide}>
            <Text style={styles.amount}>{formatAmount(item.amount)}</Text>
            <Text style={styles.percent}>
              {total > 0 ? ((item.amount / total) * 100).toFixed(1) : '0.0'}%
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.cardBackground,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginHorizontal: 16,
    marginBottom: 16,
  },
  toggleRow: {
    flexDirection: 'row',
    backgroundColor: Colors.background,
    borderRadius: 50,
    padding: 4,
    marginBottom: 16,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 50,
  },
  toggleActive: {
    backgroundColor: Colors.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  toggleText: {
    fontSize: 13,
    color: Colors.mediumGray,
    fontWeight: '500',
  },
  toggleTextActive: {
    color: Colors.darkGreen,
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 10,
  },
  label: {
    flex: 1,
    fontSize: 15,
    color: Colors.darkGray,
  },
  rightSide: {
    alignItems: 'flex-end',
  },
  amount: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.darkGreen,
  },
  percent: {
    fontSize: 12,
    color: Colors.mediumGray,
  },
});
