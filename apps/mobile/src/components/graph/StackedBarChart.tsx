import React from 'react';
import { View, Text, StyleSheet, useWindowDimensions } from 'react-native';
import { BarChart } from 'react-native-gifted-charts';
import {
  CATEGORY_COLORS,
  CATEGORY_KEYS,
  CATEGORY_LABELS,
  OWNER_COLORS,
  OWNER_KEYS,
  OWNER_LABELS,
  type ChartDataPoint,
  type OwnerDataPoint,
} from '@asset-management/shared';
import { Colors } from '../../constants/colors';

type Mode = 'category' | 'owner';

interface Props {
  data: ChartDataPoint[];
  ownerData?: OwnerDataPoint[];
  mode: Mode;
}

function Legend({ mode }: { mode: Mode }) {
  const items =
    mode === 'category'
      ? CATEGORY_KEYS.map((k) => ({ key: k, label: CATEGORY_LABELS[k], color: CATEGORY_COLORS[k] }))
      : OWNER_KEYS.map((k) => ({ key: k, label: OWNER_LABELS[k], color: OWNER_COLORS[k] }));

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
  const chartWidth = width - 64; // card padding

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
      stacks: CATEGORY_KEYS.map((k) => ({ value: d[k], color: CATEGORY_COLORS[k] })),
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
    stacks: OWNER_KEYS.map((k) => ({ value: d[k], color: OWNER_COLORS[k] })),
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
