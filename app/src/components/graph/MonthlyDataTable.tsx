import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { MonthlyDiff } from '../../types';
import { Colors } from '../../constants/colors';
import { CATEGORY_LABELS } from '../../constants/categories';
import { formatAmount } from '../../utils/format';

interface Props {
  diffs: MonthlyDiff[];
}

type Category = 'mutual_fund' | 'stock' | 'bond' | 'cash';
const CATEGORIES: Category[] = ['mutual_fund', 'stock', 'bond', 'cash'];

function DiffText({ value }: { value: number | null }) {
  if (value === null) return <Text style={styles.diffNeutral}>—</Text>;
  if (value === 0) return <Text style={styles.diffNeutral}>{formatAmount(0)}</Text>;
  const color = value > 0 ? Colors.positive : Colors.negative;
  return (
    <Text style={[styles.diffValue, { color }]}>
      {value > 0 ? '+' : ''}{formatAmount(value)}
    </Text>
  );
}

export default function MonthlyDataTable({ diffs }: Props) {
  if (diffs.length === 0) return null;

  return (
    <View style={styles.card}>
      <Text style={styles.sectionTitle}>月次データ</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View>
          {/* Header */}
          <View style={styles.headerRow}>
            <Text style={[styles.headerCell, styles.labelCell]}>項目</Text>
            {diffs.map((d) => (
              <Text key={`${d.year}-${d.month_num}`} style={styles.headerCell}>
                {d.month}
              </Text>
            ))}
          </View>

          {/* Total row */}
          <View style={styles.dataRow}>
            <Text style={[styles.cell, styles.labelCell, styles.boldCell]}>合計</Text>
            {diffs.map((d) => (
              <Text key={`${d.year}-${d.month_num}-total`} style={[styles.cell, styles.boldCell]}>
                {formatAmount(d.total)}
              </Text>
            ))}
          </View>

          {/* Total diff row */}
          <View style={[styles.dataRow, styles.diffRow]}>
            <Text style={[styles.cell, styles.labelCell, styles.diffLabel]}>前月比</Text>
            {diffs.map((d) => (
              <View key={`${d.year}-${d.month_num}-diff`} style={styles.cell}>
                <DiffText value={d.diff} />
              </View>
            ))}
          </View>

          {/* Category rows */}
          {CATEGORIES.map((cat) => (
            <View key={cat}>
              <View style={[styles.dataRow, styles.categoryRow]}>
                <Text style={[styles.cell, styles.labelCell, styles.categoryLabel]}>
                  {CATEGORY_LABELS[cat]}
                </Text>
                {diffs.map((d) => (
                  <View key={`${d.year}-${d.month_num}-${cat}`} style={styles.cell}>
                    <DiffText value={d.categoryDiffs[cat]} />
                  </View>
                ))}
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.cardBackground,
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.darkGreen,
    marginBottom: 12,
  },
  headerRow: {
    flexDirection: 'row',
    borderBottomWidth: 1.5,
    borderBottomColor: Colors.darkGreen,
    paddingBottom: 8,
    marginBottom: 4,
  },
  headerCell: {
    width: 100,
    fontSize: 12,
    fontWeight: '600',
    color: Colors.darkGreen,
    textAlign: 'right',
  },
  labelCell: {
    width: 80,
    textAlign: 'left',
  },
  dataRow: {
    flexDirection: 'row',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray,
  },
  diffRow: {
    backgroundColor: 'rgba(0,0,0,0.02)',
    marginBottom: 4,
  },
  categoryRow: {
    paddingLeft: 8,
  },
  cell: {
    width: 100,
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  boldCell: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.darkGreen,
    textAlign: 'right',
  },
  diffLabel: {
    color: Colors.textSecondary,
    fontSize: 12,
  },
  diffValue: {
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'right',
  },
  diffNeutral: {
    fontSize: 12,
    color: Colors.mediumGray,
    textAlign: 'right',
  },
  categoryLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
});
