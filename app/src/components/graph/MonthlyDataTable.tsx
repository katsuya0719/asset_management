import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { MonthlyDiff } from '../../types';
import { OwnerMonthlyDiff } from '../../hooks/useChartData';
import { Colors } from '../../constants/colors';
import { CATEGORY_LABELS, OWNER_LABELS } from '../../constants/categories';
import { formatAmount } from '../../utils/format';

type Mode = 'category' | 'owner';

interface Props {
  mode: Mode;
  diffs: MonthlyDiff[];
  ownerDiffs: OwnerMonthlyDiff[];
}

type Category = 'mutual_fund' | 'stock' | 'bond' | 'cash' | 'pension';
type Owner = 'self' | 'spouse' | 'child';
const CATEGORIES: Category[] = ['mutual_fund', 'stock', 'bond', 'cash', 'pension'];
const OWNERS: Owner[] = ['self', 'spouse', 'child'];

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

export default function MonthlyDataTable({ mode, diffs, ownerDiffs }: Props) {
  if (mode === 'category') {
    if (diffs.length === 0) return null;
    return (
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>月次データ</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View>
            <View style={styles.headerRow}>
              <Text style={[styles.headerCell, styles.labelCell]}>項目</Text>
              {diffs.map((d) => (
                <Text key={`${d.year}-${d.month_num}`} style={styles.headerCell}>{d.month}</Text>
              ))}
            </View>
            <View style={styles.dataRow}>
              <Text style={[styles.cell, styles.labelCell, styles.boldCell]}>合計</Text>
              {diffs.map((d) => (
                <Text key={`${d.year}-${d.month_num}-t`} style={[styles.cell, styles.boldCell]}>
                  {formatAmount(d.total)}
                </Text>
              ))}
            </View>
            <View style={[styles.dataRow, styles.diffRow]}>
              <Text style={[styles.cell, styles.labelCell, styles.diffLabel]}>前月比</Text>
              {diffs.map((d) => (
                <View key={`${d.year}-${d.month_num}-d`} style={styles.cell}>
                  <DiffText value={d.diff} />
                </View>
              ))}
            </View>
            {CATEGORIES.map((cat) => (
              <View key={cat} style={[styles.dataRow, styles.categoryRow]}>
                <Text style={[styles.cell, styles.labelCell, styles.categoryLabel]}>
                  {CATEGORY_LABELS[cat]}
                </Text>
                {diffs.map((d) => (
                  <View key={`${d.year}-${d.month_num}-${cat}`} style={styles.cell}>
                    <DiffText value={d.categoryDiffs[cat]} />
                  </View>
                ))}
              </View>
            ))}
          </View>
        </ScrollView>
      </View>
    );
  }

  // owner mode
  if (ownerDiffs.length === 0) return null;
  return (
    <View style={styles.card}>
      <Text style={styles.sectionTitle}>月次データ</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View>
          <View style={styles.headerRow}>
            <Text style={[styles.headerCell, styles.labelCell]}>項目</Text>
            {ownerDiffs.map((d) => (
              <Text key={`${d.year}-${d.month_num}`} style={styles.headerCell}>{d.month}</Text>
            ))}
          </View>
          <View style={styles.dataRow}>
            <Text style={[styles.cell, styles.labelCell, styles.boldCell]}>合計</Text>
            {ownerDiffs.map((d) => (
              <Text key={`${d.year}-${d.month_num}-t`} style={[styles.cell, styles.boldCell]}>
                {formatAmount(d.total)}
              </Text>
            ))}
          </View>
          <View style={[styles.dataRow, styles.diffRow]}>
            <Text style={[styles.cell, styles.labelCell, styles.diffLabel]}>前月比</Text>
            {ownerDiffs.map((d) => (
              <View key={`${d.year}-${d.month_num}-d`} style={styles.cell}>
                <DiffText value={d.diff} />
              </View>
            ))}
          </View>
          {OWNERS.map((owner) => (
            <View key={owner} style={[styles.dataRow, styles.categoryRow]}>
              <Text style={[styles.cell, styles.labelCell, styles.categoryLabel]}>
                {OWNER_LABELS[owner]}
              </Text>
              {ownerDiffs.map((d) => (
                <View key={`${d.year}-${d.month_num}-${owner}`} style={styles.cell}>
                  <DiffText value={d.ownerDiffs[owner]} />
                </View>
              ))}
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
