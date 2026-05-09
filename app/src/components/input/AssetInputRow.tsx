import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
  FlatList,
} from 'react-native';
import { X } from 'lucide-react-native';
import { Category, Owner } from '../../types';
import { CATEGORIES, OWNERS, CATEGORY_LABELS, OWNER_LABELS } from '../../constants/categories';
import { Colors } from '../../constants/colors';

export interface RowData {
  id: string;
  category: Category;
  owner: Owner;
  amount: string;
}

interface Props {
  row: RowData;
  onChange: (updated: RowData) => void;
  onDelete: () => void;
}

type PickerField = 'category' | 'owner' | null;

export default function AssetInputRow({ row, onChange, onDelete }: Props) {
  const [pickerField, setPickerField] = useState<PickerField>(null);

  const handleCategorySelect = (value: Category) => {
    onChange({ ...row, category: value });
    setPickerField(null);
  };

  const handleOwnerSelect = (value: Owner) => {
    onChange({ ...row, owner: value });
    setPickerField(null);
  };

  const handleAmountChange = (text: string) => {
    const digits = text.replace(/[^0-9]/g, '');
    onChange({ ...row, amount: digits });
  };

  return (
    <View style={styles.container}>
      <View style={styles.selectors}>
        <TouchableOpacity
          style={styles.selector}
          onPress={() => setPickerField('category')}
        >
          <Text style={styles.selectorText}>{CATEGORY_LABELS[row.category]}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.selector, styles.selectorSmall]}
          onPress={() => setPickerField('owner')}
        >
          <Text style={styles.selectorText}>{OWNER_LABELS[row.owner]}</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.amountRow}>
        <Text style={styles.yen}>¥</Text>
        <TextInput
          style={styles.amountInput}
          value={row.amount}
          onChangeText={handleAmountChange}
          keyboardType="number-pad"
          placeholder="0"
          placeholderTextColor={Colors.mediumGray}
        />
        <TouchableOpacity onPress={onDelete} style={styles.deleteButton}>
          <X size={18} color={Colors.mediumGray} />
        </TouchableOpacity>
      </View>

      <Modal visible={pickerField === 'category'} transparent animationType="slide">
        <TouchableOpacity style={styles.overlay} onPress={() => setPickerField(null)} />
        <View style={styles.sheet}>
          <Text style={styles.sheetTitle}>カテゴリーを選択</Text>
          {CATEGORIES.map((item) => (
            <TouchableOpacity
              key={item.value}
              style={styles.sheetItem}
              onPress={() => handleCategorySelect(item.value)}
            >
              <Text style={[styles.sheetItemText, row.category === item.value && styles.selected]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </Modal>

      <Modal visible={pickerField === 'owner'} transparent animationType="slide">
        <TouchableOpacity style={styles.overlay} onPress={() => setPickerField(null)} />
        <View style={styles.sheet}>
          <Text style={styles.sheetTitle}>所有者を選択</Text>
          {OWNERS.map((item) => (
            <TouchableOpacity
              key={item.value}
              style={styles.sheetItem}
              onPress={() => handleOwnerSelect(item.value)}
            >
              <Text style={[styles.sheetItemText, row.owner === item.value && styles.selected]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.cardBackground,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  selectors: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  selector: {
    flex: 1,
    backgroundColor: Colors.background,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  selectorSmall: {
    flex: 0,
    minWidth: 72,
  },
  selectorText: {
    fontSize: 14,
    color: Colors.darkGreen,
    fontWeight: '500',
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  yen: {
    fontSize: 16,
    color: Colors.darkGray,
    marginRight: 4,
  },
  amountInput: {
    flex: 1,
    fontSize: 20,
    fontWeight: '600',
    color: Colors.darkGreen,
    paddingVertical: 4,
  },
  deleteButton: {
    padding: 4,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  sheet: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  sheetTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.darkGreen,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray,
    marginBottom: 8,
  },
  sheetItem: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray,
  },
  sheetItemText: {
    fontSize: 16,
    color: Colors.darkGray,
  },
  selected: {
    color: Colors.ctaGreen,
    fontWeight: '600',
  },
});
