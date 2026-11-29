import { useEffect } from 'react';
import { Alert } from 'react-native';
import {
  hasLocalDataToMigrate,
  markLocalMigrationHandled,
  migrateLocalData,
} from '../services/localMigration';

/** Offers the one-time upload of on-device data right after login. */
export function useLocalMigrationPrompt() {
  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      try {
        if (!(await hasLocalDataToMigrate()) || cancelled) return;
      } catch (e) {
        console.error('Local data check failed:', e);
        return;
      }

      Alert.alert(
        'この端末のデータをアップロード',
        'この端末に保存されている過去の記録を、クラウドにアップロードします。クラウドに既にある月は上書きしません。',
        [
          { text: 'あとで', style: 'cancel' },
          {
            text: 'アップロードしない',
            style: 'destructive',
            onPress: () => {
              markLocalMigrationHandled().catch(() => {});
            },
          },
          {
            text: 'アップロード',
            onPress: async () => {
              try {
                const { uploaded, skipped } = await migrateLocalData();
                Alert.alert(
                  'アップロード完了',
                  `${uploaded}件をアップロードしました` +
                    (skipped > 0 ? `（${skipped}件は既にあるためスキップ）` : '')
                );
              } catch {
                Alert.alert(
                  'アップロードに失敗しました',
                  '通信状況を確認して、アプリを再起動してからやり直してください'
                );
              }
            },
          },
        ]
      );
    };

    run();
    return () => {
      cancelled = true;
    };
  }, []);
}
