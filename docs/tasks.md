# 実装タスクリスト

## Phase 1: プロジェクトセットアップ

- [ ] Expo プロジェクト作成（TypeScript テンプレート）
  ```bash
  npx create-expo-app asset-management --template blank-typescript
  ```
- [ ] 依存ライブラリのインストール
  ```bash
  npx expo install expo-sqlite
  npx expo install react-native-screens react-native-safe-area-context
  npx expo install @react-navigation/native @react-navigation/bottom-tabs
  npm install victory-native react-native-svg
  ```
- [ ] `src/` フォルダ構成を作成（architecture.md 参照）
- [ ] `tsconfig.json` にパスエイリアス設定（`@/` → `src/`）
- [ ] カラーパレット定数ファイル作成（`src/constants/colors.ts`）
- [ ] カテゴリー・所有者定数ファイル作成（`src/constants/categories.ts`）
- [ ] 共通型定義ファイル作成（`src/types/index.ts`）

---

## Phase 2: データ層

- [ ] `DatabaseService` 実装（`src/services/database.ts`）
  - [ ] `initDatabase()` — テーブル作成（snapshots, snapshot_entries）
  - [ ] `upsertSnapshot(year, month, entries[])` — 保存・上書き
  - [ ] `getLatestSnapshot()` — 最新月取得
  - [ ] `getSnapshotsByRange(count)` — 過去N月分取得
  - [ ] `deleteSnapshot(id)` — 削除（将来用）
- [ ] App 起動時に `initDatabase()` を呼び出す（`App.tsx`）
- [ ] 動作確認：ダミーデータをINSERTして取得できることを確認

---

## Phase 3: ナビゲーション

- [ ] `AppNavigator.tsx` 実装
  - [ ] Bottom Tab Navigator（3タブ：ホーム / グラフ / 記録）
  - [ ] タブアイコン設定（lucide-react-native）
  - [ ] アクティブタブのスタイル（グリーン `#00754A`）
- [ ] 各スクリーンのスケルトン作成（中身は空でよい）

---

## Phase 4: 記録する画面（InputScreen）

- [ ] `MonthSelector` コンポーネント
  - [ ] 表示：`◀ 2026年5月 ▶`
  - [ ] タップで月を前後に移動
  - [ ] 将来月は選択不可
- [ ] `AssetInputRow` コンポーネント
  - [ ] カテゴリー選択（Picker / モーダル）
  - [ ] 所有者選択（Picker / モーダル）
  - [ ] 金額入力（数値キーボード）
  - [ ] 行の削除ボタン（×）
- [ ] `InputScreen` 本体
  - [ ] 行の追加（「＋ 行を追加」）
  - [ ] 行の削除
  - [ ] 「保存する」→ `upsertSnapshot()` 呼び出し
  - [ ] 保存後トースト表示（「保存しました」）
  - [ ] 既存データがある月を開いたとき、入力欄にデータを復元
- [ ] `useSnapshots` フック実装

---

## Phase 5: ダッシュボード画面（DashboardScreen）

- [ ] `useDashboardData` フック実装
  - [ ] 最新月のスナップショット取得
  - [ ] カテゴリー別合計の計算
  - [ ] 所有者別合計の計算
- [ ] `TotalAssetCard` コンポーネント
  - [ ] 総資産額の表示
  - [ ] 前月比の計算と表示（増減・色分け）
- [ ] `BreakdownList` コンポーネント
  - [ ] カテゴリー別リスト（カラードット＋名称＋金額）
  - [ ] 所有者別リスト（同上）
- [ ] データが空のとき（初回起動）のエンプティステート表示
  - [ ] 「まだデータがありません。記録するページから入力してください」

---

## Phase 6: グラフ画面（GraphScreen）

- [ ] `useChartData` フック実装
  - [ ] 過去6ヶ月分のスナップショット取得
  - [ ] カテゴリー別・所有者別に集計
  - [ ] グラフ描画用データ構造に変換
- [ ] `useMonthlyDiff` フック実装
  - [ ] 月ごとの合計・カテゴリー別差分を計算
- [ ] `CategoryToggle` コンポーネント
  - [ ] 「カテゴリー別 / 所有者別」切り替えピル
- [ ] `StackedBarChart` コンポーネント
  - [ ] victory-native で積み上げ棒グラフ
  - [ ] カテゴリー色に対応
  - [ ] X軸に月ラベル（11月〜4月）
  - [ ] カテゴリー別・所有者別切り替え対応
- [ ] `MonthlyDataTable` コンポーネント
  - [ ] 月 / 合計 / 前月比（合計）の行
  - [ ] カテゴリー別差分（緑：増加 / グレー：変化なし / 赤：減少）
  - [ ] ScrollView でスクロール可能
- [ ] データが6ヶ月に満たない場合の対応（あるだけ表示）

---

## Phase 7: 品質・仕上げ

- [ ] ローディング状態の実装（データ取得中はスピナー表示）
- [ ] エラーハンドリング（DB操作失敗時のアラート）
- [ ] 金額フォーマット関数の共通化（例: `¥25,000,000`）
- [ ] iPhoneの安全領域（Safe Area）対応確認
- [ ] 各画面でキーボードが入力欄を隠さないか確認（`KeyboardAvoidingView`）
- [ ] フォントサイズ・余白がデザイン通りか最終確認

---

## 各フェーズの依存関係

```
Phase 1（セットアップ）
    ↓
Phase 2（DB層）
    ↓
Phase 3（ナビゲーション）
    ↓
Phase 4（記録）─┐
                ├─▶ Phase 5（ダッシュボード）
                └─▶ Phase 6（グラフ）
                              ↓
                        Phase 7（仕上げ）
```

Phase 4 が完了してデータが入るようになってから、Phase 5・6 の実装・動作確認ができる。

---

## 将来対応（V2以降）

### V2: Supabase + Next.js Web アプリ（PowerSync は V2.5 で導入）
設計は `architecture.md` の「V2 / V2.5」を参照。V2 ではモバイルも Web も Supabase を直接読み書きする（オンライン前提）。オフライン対応は V2.5 の PowerSync で戻す。

**V2-1: 公開前の準備**
- [x] ルートに `.gitignore` を追加（`*.db` `*.sqlite*` `*.csv` `.env*`）
- [x] `.claude/settings.local.json` と `.DS_Store` を追跡から外す（`git rm --cached`）
- [x] README.md 作成

**V2-2: スキーマ準備（ローカル SQLite のまま）**
- [x] 主キーを `INTEGER AUTOINCREMENT` から UUID（クライアント生成）に変更
- [x] `snapshot_entries` に `UNIQUE(snapshot_id, category, owner)` を追加
- [x] 保存処理を「全削除→再 INSERT」から UPSERT に変更
- [x] 既存ローカルデータのマイグレーション（既存行に UUID を付与）
- [x] 型定義（`id: string`）と、`id` を使う箇所の修正

**V2-3: データアクセス層の抽象化**
- [x] `SnapshotRepository` インターフェースを定義（`upsertSnapshot` / `getLatestSnapshot` / `getSnapshotByYearMonth` / `getSnapshotsByRange` / `deleteSnapshot`）
- [x] 現在の `database.ts` を `SqliteSnapshotRepository` として実装
- [x] フックはインターフェース経由で利用（実装の差し替えで V2.5 に対応できる状態にする）

**V2-4: Supabase セットアップ**
- [x] Supabase プロジェクト作成
- [x] テーブル作成: `households` / `household_members` / `snapshots` / `snapshot_entries`（UUID 主キー、`household_id` 付き）
- [x] 制約: `UNIQUE(household_id, year, month)`、`UNIQUE(snapshot_id, category, owner)`
- [x] RLS 有効化と、世帯メンバーのみ読み書き可能なポリシー
- [x] Supabase Auth（メール or マジックリンク）を設定
- [x] マイグレーション SQL を `supabase/migrations/` で管理

**V2-5: モバイルを Supabase に接続**
- [x] `SupabaseSnapshotRepository` を実装して差し替え
- [x] ログイン画面とセッション管理
- [x] 既存ローカルデータを Supabase へアップロードする移行処理（1回限り）
- [x] 通信失敗時のエラー表示（V2 ではオフライン非対応）

**V2-6: monorepo 化と共通コード**
- [x] `apps/mobile` / `apps/web` / `packages/shared` 構成に再編
- [x] 共通化: 型定義、`categories.ts`、集計・前月比ロジック、金額フォーマット、リポジトリのインターフェース

**V2-7: Next.js Web アプリ**
- [ ] Next.js (App Router) プロジェクト作成
- [ ] Supabase Auth ログイン
- [ ] ダッシュボード / グラフ / 記録の各画面（`SupabaseSnapshotRepository` を共有）
- [ ] モバイルとのデータ共有を確認

### V2.5: PowerSync 導入（オフラインファースト同期）
V2 完了後に、データアクセス層を PowerSync に差し替える。Supabase 側のテーブルは V2 のものをそのまま使う。

**V2.5-1: PowerSync セットアップ**
- [ ] PowerSync Service を作成し Supabase Postgres に接続（logical replication 用の publication / ロール）
- [ ] sync rules を定義（ログインユーザーの世帯のデータのみ配信）
- [ ] クライアント側スキーマ定義（`snapshots` / `snapshot_entries`）

**V2.5-2: モバイル移行**
- [ ] development build に切り替え（Expo Go から移行）
- [ ] PowerSync SDK 導入、`PowerSyncSnapshotRepository` を実装して差し替え
- [ ] BackendConnector 実装（`fetchCredentials` / `uploadData`）
- [ ] 同期状態の表示（オフライン / 同期中 / 完了）
- [ ] 2端末での動作確認（オフライン編集 → 復帰後に同期）

**V2.5-3: Web 移行**
- [ ] PowerSync Web SDK 導入（Client Component 限定）
- [ ] Web 側のリポジトリも PowerSync 実装に差し替え
- [ ] モバイルとの同期確認

### V3: 資産・負債の分離表示
資産（投資信託/株/債券/現金/不動産）と負債（住宅ローン等）を区別して管理する。

**データモデル変更**
- `snapshot_entries` に `entry_type: 'asset' | 'liability'` カラムを追加
- 資産カテゴリー追加：`'real_estate'`（不動産）
- 負債カテゴリー追加：`'loan'`（住宅ローン等）

**表示変更**
- ダッシュボード：総資産 / 総負債 / 純資産（総資産 − 総負債）の3段表示
- 記録する：資産タブ・負債タブを切り替えて入力
- グラフ：純資産の推移を表示（資産棒グラフ + 負債を下向きに表示するオプション）

**実装タスク**
- [ ] DBマイグレーション（`entry_type` カラム追加）
- [ ] 不動産・住宅ローンカテゴリー定数追加
- [ ] InputScreen に資産/負債タブ切り替えUI追加
- [ ] DashboardScreen に純資産表示を追加
- [ ] GraphScreen に負債グラフ対応を追加

### V4: 資産プロジェクション
- [ ] 資産プロジェクション機能（年率X%でN年後の純資産予測）
- [ ] ローン残高の自動計算（元利均等返済）
