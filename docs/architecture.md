# アーキテクチャ設計

## 技術スタック

| 領域 | 採用技術 |
|---|---|
| フレームワーク | React Native + Expo (TypeScript) |
| ナビゲーション | React Navigation v6 (Bottom Tabs) |
| データ永続化 | expo-sqlite (ローカル SQLite) |
| チャート | victory-native |
| 状態管理 | React hooks のみ（外部ライブラリなし） |

---

## レイヤー構成

```
┌─────────────────────────────────────────┐
│             Presentation Layer           │
│  ┌───────────┐ ┌────────┐ ┌──────────┐  │
│  │ Dashboard │ │ Graph  │ │  Input   │  │
│  │  Screen   │ │ Screen │ │  Screen  │  │
│  └─────┬─────┘ └───┬────┘ └────┬─────┘  │
│        └───────────┼───────────┘         │
│              Components                  │
└────────────────────┬────────────────────┘
                     │
┌────────────────────▼────────────────────┐
│              Logic Layer                 │
│   useDashboardData  useChartData         │
│   useSnapshots      useMonthlyDiff       │
└────────────────────┬────────────────────┘
                     │
┌────────────────────▼────────────────────┐
│               Data Layer                 │
│         DatabaseService (SQLite)         │
│   snapshots table + snapshot_entries     │
└─────────────────────────────────────────┘
```

---

## データモデル

```
snapshots
┌─────────────────────────────┐
│ id          INTEGER PK      │
│ year        INTEGER         │  ← 2026
│ month       INTEGER         │  ← 4  (1〜12)
│ created_at  TEXT            │
│ updated_at  TEXT            │
│ UNIQUE(year, month)         │  ← 同月は上書き
└─────────────┬───────────────┘
              │ 1
              │
              │ N
snapshot_entries
┌─────────────────────────────┐
│ id           INTEGER PK     │
│ snapshot_id  INTEGER FK     │
│ category     TEXT           │  ← 'mutual_fund'|'stock'|'bond'|'cash'
│ owner        TEXT           │  ← 'self'|'spouse'|'child'
│ amount       INTEGER        │  ← 円単位で保存
└─────────────────────────────┘
```

### カテゴリー定数

| 定数値 | 表示名 | カラー |
|---|---|---|
| `mutual_fund` | 投資信託 | #4CAF50 |
| `stock` | 株 | #2196F3 |
| `bond` | 債券 | #FF9800 |
| `cash` | 現金 | #9E9E9E |

### 所有者定数

| 定数値 | 表示名 |
|---|---|
| `self` | 自分 |
| `spouse` | 妻 |
| `child` | 子供 |

---

## フォルダ構成

```
src/
├── navigation/
│   └── AppNavigator.tsx       # ボトムタブナビゲーション
│
├── screens/
│   ├── DashboardScreen.tsx
│   ├── GraphScreen.tsx
│   └── InputScreen.tsx
│
├── components/
│   ├── dashboard/
│   │   ├── TotalAssetCard.tsx     # 総資産カード
│   │   └── BreakdownList.tsx      # カテゴリー/所有者別リスト
│   ├── graph/
│   │   ├── StackedBarChart.tsx    # 積み上げ棒グラフ
│   │   ├── CategoryToggle.tsx     # カテゴリー別/所有者別トグル
│   │   └── MonthlyDataTable.tsx   # 月次データテーブル
│   └── input/
│       ├── MonthSelector.tsx      # 月選択（◀ 2026年5月 ▶）
│       └── AssetInputRow.tsx      # カテゴリー/所有者/金額の1行
│
├── hooks/
│   ├── useSnapshots.ts        # スナップショットのCRUD
│   ├── useDashboardData.ts    # 最新月の集計データ
│   ├── useChartData.ts        # グラフ用データ変換
│   └── useMonthlyDiff.ts      # 前月比計算
│
├── services/
│   └── database.ts            # SQLite初期化・クエリ
│
├── types/
│   └── index.ts               # 共通型定義
│
└── constants/
    ├── colors.ts              # カラーパレット（Starbucks系）
    └── categories.ts          # カテゴリー/所有者定数
```

---

## 画面とコンポーネントの関係

```
AppNavigator (Bottom Tabs)
├── DashboardScreen
│   ├── TotalAssetCard
│   └── BreakdownList (mode: 'category' | 'owner')
│
├── GraphScreen
│   ├── CategoryToggle
│   ├── StackedBarChart
│   └── MonthlyDataTable
│
└── InputScreen
    ├── MonthSelector
    ├── AssetInputRow × N
    ├── 「行を追加」ボタン
    └── 「保存する」ボタン
```

---

## データフロー

### スナップショット保存（InputScreen）

```
ユーザー入力
    ↓
InputScreen (state: rows[])
    ↓
useSnapshots.upsertSnapshot(year, month, rows)
    ↓
DatabaseService.upsert()
  1. snapshots に UPSERT（同月なら updated_at 更新）
  2. 既存の snapshot_entries を DELETE
  3. 新しい entries を INSERT
```

### ダッシュボード表示

```
useDashboardData()
    ↓
DatabaseService.getLatestSnapshot()
    ↓
集計: entries を category/owner でグループ化して合計
    ↓
DashboardScreen へ渡す
```

### グラフ表示

```
useChartData(months: number)   ← 過去N月分
    ↓
DatabaseService.getSnapshotsByRange()
    ↓
useMonthlyDiff()
  各月のentries合計 → 前月との差分を計算
    ↓
GraphScreen (StackedBarChart + MonthlyDataTable)
```

---

## V2 以降の拡張方針

### 自宅iMacサーバー同期（V2）

```
[iPhone SQLite] ──自宅WiFi接続時──▶ [iMac: Node.js + SQLite/PostgreSQL]
                                            ↑
                                     [妻のiPhone SQLite]
```

- オフラインファースト設計を維持
- 同期はバックグラウンドで自動実行
- コンフリクトは「更新日時が新しい方が勝つ」ルール

### 資産・負債の分離表示（V3）

`snapshot_entries` に `entry_type` カラムを追加するだけで対応可能。V1のデータはすべて `'asset'` として扱う。

```
snapshot_entries（V3拡張後）
┌──────────────────────────────────────┐
│ id           INTEGER PK              │
│ snapshot_id  INTEGER FK              │
│ entry_type   TEXT  ← 追加           │  'asset' | 'liability'
│ category     TEXT                    │
│   asset:     'mutual_fund' | 'stock' | 'bond' | 'cash' | 'real_estate'
│   liability: 'loan'
│ owner        TEXT                    │
│ amount       INTEGER                 │
└──────────────────────────────────────┘
```

**純資産の計算**
```
純資産 = Σ(asset entries) − Σ(liability entries)
```

**ダッシュボード表示イメージ（V3）**
```
総資産      ¥45,000,000
  うち不動産  ¥20,000,000

総負債      ¥18,000,000
  住宅ローン  ¥18,000,000

純資産      ¥27,000,000  ← メインに表示
```

### プロジェクション機能（V4）

- 純資産プロジェクションは純粋な計算ロジックで実装（DB変更不要）
- ローン残高は元利均等返済の計算式で自動算出
