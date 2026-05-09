import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors } from '../../constants/colors';

type Mode = 'category' | 'owner';

interface Props {
  mode: Mode;
  onChange: (mode: Mode) => void;
}

export default function CategoryToggle({ mode, onChange }: Props) {
  return (
    <View style={styles.container}>
      {(['category', 'owner'] as Mode[]).map((m) => (
        <TouchableOpacity
          key={m}
          style={[styles.button, mode === m && styles.buttonActive]}
          onPress={() => onChange(m)}
        >
          <Text style={[styles.text, mode === m && styles.textActive]}>
            {m === 'category' ? 'カテゴリー別' : '所有者別'}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: Colors.background,
    borderRadius: 50,
    padding: 4,
    marginHorizontal: 16,
    marginBottom: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 50,
  },
  buttonActive: {
    backgroundColor: Colors.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  text: {
    fontSize: 13,
    color: Colors.mediumGray,
    fontWeight: '500',
  },
  textActive: {
    color: Colors.darkGreen,
    fontWeight: '600',
  },
});
