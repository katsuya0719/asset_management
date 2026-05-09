import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { Colors } from '../../constants/colors';

interface Props {
  year: number;
  month: number;
  onPrev: () => void;
  onNext: () => void;
}

export default function MonthSelector({ year, month, onPrev, onNext }: Props) {
  const now = new Date();
  const isCurrentOrFuture =
    year > now.getFullYear() ||
    (year === now.getFullYear() && month >= now.getMonth() + 1);

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={onPrev} style={styles.button}>
        <ChevronLeft size={24} color={Colors.darkGreen} />
      </TouchableOpacity>
      <Text style={styles.label}>
        {year}年{month}月
      </Text>
      <TouchableOpacity
        onPress={onNext}
        style={styles.button}
        disabled={isCurrentOrFuture}
      >
        <ChevronRight size={24} color={isCurrentOrFuture ? Colors.lightGray : Colors.darkGreen} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  button: {
    padding: 8,
  },
  label: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.darkGreen,
    marginHorizontal: 24,
    minWidth: 120,
    textAlign: 'center',
  },
});
