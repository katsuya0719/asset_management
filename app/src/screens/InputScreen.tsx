import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Plus } from 'lucide-react-native';
import { useFocusEffect } from '@react-navigation/native';
import MonthSelector from '../components/input/MonthSelector';
import AssetInputRow, { RowData } from '../components/input/AssetInputRow';
import { useSnapshots } from '../hooks/useSnapshots';
import { Colors } from '../constants/colors';

function formatSavedAt(isoString: string): string {
  const d = new Date(isoString);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

let rowIdCounter = 0;
const newRowId = () => `row_${++rowIdCounter}`;

function createDefaultRow(): RowData {
  return { id: newRowId(), category: 'mutual_fund', owner: 'self', amount: '' };
}

function prevMonth(year: number, month: number) {
  if (month === 1) return { year: year - 1, month: 12 };
  return { year, month: month - 1 };
}

function nextMonth(year: number, month: number) {
  if (month === 12) return { year: year + 1, month: 1 };
  return { year, month: month + 1 };
}

export default function InputScreen() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [rows, setRows] = useState<RowData[]>([createDefaultRow()]);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const { saveSnapshot, loadSnapshot, loading } = useSnapshots();

  const loadExisting = useCallback(async () => {
    const snapshot = await loadSnapshot(year, month);
    if (snapshot && snapshot.entries.length > 0) {
      setRows(
        snapshot.entries.map((e) => ({
          id: newRowId(),
          category: e.category,
          owner: e.owner,
          amount: String(e.amount),
        }))
      );
      setSavedAt(snapshot.updated_at);
    } else {
      setRows([createDefaultRow()]);
      setSavedAt(null);
    }
  }, [year, month]);

  useFocusEffect(
    useCallback(() => {
      loadExisting();
    }, [loadExisting])
  );

  const handlePrev = () => {
    const p = prevMonth(year, month);
    setYear(p.year);
    setMonth(p.month);
  };

  const handleNext = () => {
    const n = nextMonth(year, month);
    setYear(n.year);
    setMonth(n.month);
  };

  const handleRowChange = (id: string, updated: RowData) => {
    setRows((prev) => prev.map((r) => (r.id === id ? updated : r)));
  };

  const handleAddRow = () => {
    setRows((prev) => [...prev, createDefaultRow()]);
  };

  const handleDeleteRow = (id: string) => {
    setRows((prev) => prev.filter((r) => r.id !== id));
  };

  const handleSave = async () => {
    const validRows = rows.filter((r) => r.amount !== '' && Number(r.amount) > 0);
    if (validRows.length === 0) {
      Alert.alert('入力エラー', '金額を1件以上入力してください');
      return;
    }
    try {
      await saveSnapshot(
        year,
        month,
        validRows.map((r) => ({
          category: r.category,
          owner: r.owner,
          amount: Number(r.amount),
        }))
      );
      setSaveSuccess(true);
      setSavedAt(new Date().toISOString());
      setTimeout(() => setSaveSuccess(false), 2000);
    } catch {
      Alert.alert('エラー', '保存に失敗しました');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={80}
      >
        <View style={styles.header}>
          <Text style={styles.title}>記録する</Text>
        </View>
        <MonthSelector
          year={year}
          month={month}
          onPrev={handlePrev}
          onNext={handleNext}
        />
        {savedAt && (
          <Text style={styles.savedAtText}>
            最終更新：{formatSavedAt(savedAt)}
          </Text>
        )}
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {rows.map((row) => (
            <AssetInputRow
              key={row.id}
              row={row}
              onChange={(updated) => handleRowChange(row.id, updated)}
              onDelete={() => handleDeleteRow(row.id)}
            />
          ))}
          <TouchableOpacity style={styles.addButton} onPress={handleAddRow}>
            <Plus size={18} color={Colors.ctaGreen} />
            <Text style={styles.addButtonText}>行を追加</Text>
          </TouchableOpacity>
        </ScrollView>
        <View style={styles.footer}>
          {saveSuccess && (
            <Text style={styles.toastText}>保存しました ✓</Text>
          )}
          <TouchableOpacity
            style={[styles.saveButton, loading && styles.saveButtonDisabled]}
            onPress={handleSave}
            disabled={loading}
          >
            <Text style={styles.saveButtonText}>保存する</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  flex: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.darkGreen,
  },
  savedAtText: {
    fontSize: 12,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 4,
  },
  scroll: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 50,
    borderWidth: 1.5,
    borderColor: Colors.ctaGreen,
    marginTop: 8,
    gap: 6,
  },
  addButtonText: {
    fontSize: 15,
    color: Colors.ctaGreen,
    fontWeight: '500',
  },
  footer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    paddingTop: 8,
  },
  toastText: {
    textAlign: 'center',
    color: Colors.positive,
    fontSize: 14,
    marginBottom: 8,
    fontWeight: '500',
  },
  saveButton: {
    backgroundColor: Colors.ctaGreen,
    borderRadius: 50,
    paddingVertical: 16,
    alignItems: 'center',
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
});
