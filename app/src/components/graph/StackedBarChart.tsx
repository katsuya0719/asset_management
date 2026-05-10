import React from 'react';
import { View, Text, StyleSheet, useWindowDimensions } from 'react-native';
import { BarChart } from 'react-native-gifted-charts';
import { ChartDataPoint } from '../../types';
import { Colors, CategoryColors } from '../../constants/colors';
import { CATEGORY_LABELS, OWNER_LABELS } from '../../constants/categories';
import { OwnerDataPoint } from '../../hooks/useChartData';

type Mode = 'category' | 'owner';

interface Props {
  data: ChartDataPoint[];
  ownerData?: OwnerDataPoint[];
  mode: Mode;
}

const CATEGORY_KEYS = ['mutual_fund', 'stock', 'bond', 'cash', 'pension'] as const;
const OWNER_KEYS = ['self', 'spouse', 'child'] as const;
const OWNER_COLORS = ['#00754A', '#2196F3', '#FF9800'];

function Legend({ mode }: { mode: Mode }) {
  const items =
    mode === 'category'
      ? CATEGORY_KEYS.map((k) => ({ key: k, label: CATEGORY_LABELS[k], color: CategoryColors[k] }))
      : OWNER_KEYS.map((k, i) => ({ key: k, label: OWNER_LABELS[k], color: OWNER_COLORS[i] }));

  return (
    <View style={styles.legend}>
      {items.map((item) => (
        <View key={item.key} style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: item.color }]} />
          <Text style={styles.legendLabel}>{item.label}</Text>
        </View>
      ))}
    </View>
  );
}

export default function StackedBarChart({ data, ownerData, mode }: Props) {
  const { width } = useWindowDimensions();
  // 16px marginHorizontal × 2 (card) + 16px padding × 2 (card inner) + 40px yAxis label area
  const chartWidth = width - 88;

  if (data.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>データがありません</Text>
      </View>
    );
  }

  if (mode === 'category') {
    const stackData = data.map((d) => ({
      label: d.month,
      stacks: [
        { value: d.mutual_fund, color: CategoryColors.mutual_fund },
        { value: d.stock,       color: CategoryColors.stock },
        { value: d.bond,        color: CategoryColors.bond },
        { value: d.cash,        color: CategoryColors.cash },
        { value: d.pension,     color: CategoryColors.pension },
      ],
    }));

    return (
      <View>
        <Legend mode="category" />
        <BarChart
          stackData={stackData}
          width={chartWidth}
          height={200}
          barWidth={Math.max(20, Math.floor(chartWidth / data.length) - 16)}
          barBorderRadius={4}
          xAxisColor={Colors.lightGray}
          yAxisColor={Colors.lightGray}
          yAxisTextStyle={{ color: Colors.mediumGray, fontSize: 10 }}
          xAxisLabelTextStyle={{ color: Colors.mediumGray, fontSize: 10 }}
          noOfSections={4}
          hideRules
          isAnimated
        />
      </View>
    );
  }

  if (!ownerData || ownerData.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>データがありません</Text>
      </View>
    );
  }

  const ownerStackData = ownerData.map((d) => ({
    label: d.month,
    stacks: [
      { value: d.self as number,   color: OWNER_COLORS[0] },
      { value: d.spouse as number, color: OWNER_COLORS[1] },
      { value: d.child as number,  color: OWNER_COLORS[2] },
    ],
  }));

  return (
    <View>
      <Legend mode="owner" />
      <BarChart
        stackData={ownerStackData}
        width={chartWidth}
        height={200}
        barWidth={Math.max(20, Math.floor(chartWidth / ownerData.length) - 16)}
        barBorderRadius={4}
        xAxisColor={Colors.lightGray}
        yAxisColor={Colors.lightGray}
        yAxisTextStyle={{ color: Colors.mediumGray, fontSize: 10 }}
        xAxisLabelTextStyle={{ color: Colors.mediumGray, fontSize: 10 }}
        noOfSections={4}
        hideRules
        isAnimated
      />
    </View>
  );
}

const styles = StyleSheet.create({
  emptyContainer: {
    height: 220,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: Colors.mediumGray,
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    paddingHorizontal: 4,
    marginBottom: 12,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendLabel: {
    fontSize: 12,
    color: Colors.darkGray,
  },
});
