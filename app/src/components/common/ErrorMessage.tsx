import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors } from '../../constants/colors';

interface Props {
  message: string;
  onRetry?: () => void;
}

export default function ErrorMessage({ message, onRetry }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.message}>{message}</Text>
      <Text style={styles.hint}>ネットワーク接続を確認してください</Text>
      {onRetry && (
        <TouchableOpacity style={styles.button} onPress={onRetry}>
          <Text style={styles.buttonText}>再読み込み</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', paddingTop: 80, paddingHorizontal: 32 },
  message: { fontSize: 16, fontWeight: '600', color: Colors.negative, marginBottom: 8 },
  hint: { fontSize: 14, color: Colors.textSecondary, marginBottom: 20 },
  button: {
    backgroundColor: Colors.ctaGreen,
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 10,
  },
  buttonText: { color: Colors.white, fontSize: 14, fontWeight: '600' },
});
