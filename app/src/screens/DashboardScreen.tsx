import React from 'react';
import { View, Text, ScrollView, ActivityIndicator, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback } from 'react';
import TotalAssetCard from '../components/dashboard/TotalAssetCard';
import BreakdownList from '../components/dashboard/BreakdownList';
import ErrorMessage from '../components/common/ErrorMessage';
import { useAuth } from '../contexts/AuthContext';
import { useDashboardData } from '../hooks/useDashboardData';
import { Colors } from '../constants/colors';

export default function DashboardScreen() {
  const { snapshot, totalAmount, categoryTotals, ownerTotals, previousMonthTotal, loading, error, reload } =
    useDashboardData();
  const { signOut } = useAuth();

  const handleSignOut = () => {
    Alert.alert('ログアウト', 'ログアウトしますか？', [
      { text: 'キャンセル', style: 'cancel' },
      {
        text: 'ログアウト',
        style: 'destructive',
        onPress: () => {
          signOut().catch(() => Alert.alert('エラー', 'ログアウトに失敗しました'));
        },
      },
    ]);
  };

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [])
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Colors.ctaGreen} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>資産管理</Text>
        <TouchableOpacity onPress={handleSignOut}>
          <Text style={styles.signOut}>ログアウト</Text>
        </TouchableOpacity>
      </View>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {error ? (
          <ErrorMessage message={error} onRetry={reload} />
        ) : snapshot ? (
          <>
            <TotalAssetCard
              totalAmount={totalAmount}
              previousMonthTotal={previousMonthTotal}
              year={snapshot.year}
              month={snapshot.month}
            />
            {(categoryTotals.length > 0 || ownerTotals.length > 0) && (
              <BreakdownList
                categoryTotals={categoryTotals}
                ownerTotals={ownerTotals}
              />
            )}
          </>
        ) : (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>データがありません</Text>
            <Text style={styles.emptySubtitle}>
              「記録する」タブから資産を入力してください
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.darkGreen,
  },
  signOut: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 80,
    paddingHorizontal: 32,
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
});
