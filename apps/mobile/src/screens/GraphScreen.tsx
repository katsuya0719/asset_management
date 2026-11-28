import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import CategoryToggle from '../components/graph/CategoryToggle';
import StackedBarChart from '../components/graph/StackedBarChart';
import MonthlyDataTable from '../components/graph/MonthlyDataTable';
import ErrorMessage from '../components/common/ErrorMessage';
import { useChartData } from '../hooks/useChartData';
import { Colors } from '../constants/colors';

type Mode = 'category' | 'owner';

export default function GraphScreen() {
  const [mode, setMode] = useState<Mode>('category');
  const { chartData, ownerChartData, monthlyDiffs, loading, error, reload } = useChartData(6);

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [])
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>推移グラフ</Text>
      </View>
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Colors.ctaGreen} />
        </View>
      ) : error ? (
        <ErrorMessage message={error} onRetry={reload} />
      ) : chartData.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyTitle}>データがありません</Text>
          <Text style={styles.emptySubtitle}>「記録する」タブから資産を入力してください</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <CategoryToggle mode={mode} onChange={setMode} />
          <View style={styles.chartCard}>
            <StackedBarChart data={chartData} ownerData={ownerChartData} mode={mode} />
          </View>
          <MonthlyDataTable diffs={monthlyDiffs} />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.darkGreen,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.darkGreen,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  chartCard: {
    backgroundColor: Colors.cardBackground,
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 16,
  },
});
