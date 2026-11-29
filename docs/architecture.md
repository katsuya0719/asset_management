# アーキテクチャ設計

## 技術スタック

| 領域 | 採用技術 |
|---|---|
| フレームワーク | React Native + Expo (TypeScript) |
| ナビゲーション | React Navigation v6 (Bottom Tabs) |
| データ永続化 | expo-sqlite (ローカル SQLite)。V2 で Supabase、V2.5 で PowerSync を導入（下記参照） |
| Web アプリ（V2） | Next.js |
| バックエンド（V2） | Supabase (Postgres / Auth) |
| 同期（V2.5） | PowerSync |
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

pnpm workspaces の monorepo（V2-6）。パッケージマネージャは pnpm（`.npmrc` で `node-linker=hoisted`: Metro が pnpm の symlink 構成に対応しきれないため）。

```
.
├── package.json               # pnpm-workspace.yaml: apps/*, packages/*
├── apps/
│   ├── mobile/                # Expo アプリ (@asset-management/mobile)
│   │   └── src/               # 下記
│   └── web/                   # Next.js アプリ (@asset-management/web)
├── packages/
│   └── shared/                # @asset-management/shared（モバイル・Web 共通）
│       └── src/
│           ├── types.ts           # 共通型定義（Snapshot, Category, ...）
│           ├── categories.ts      # カテゴリー/所有者の定数・ラベル・色
│           ├── aggregation.ts     # 集計・前月比・グラフ用データ変換（純粋関数）
│           ├── format.ts          # 金額・月ラベルのフォーマット
│           ├── repository.ts      # SnapshotRepository インターフェース
│           ├── supabaseRepository.ts # SupabaseSnapshotRepository（UUID 生成関数を注入。モバイル・Web 共通）
│           └── __tests__/         # node:test によるユニットテスト
└── supabase/                  # マイグレーション SQL
```

`packages/shared` はビルドせず TypeScript のソースをそのまま公開する（Metro / Next.js がトランスパイルする）。React や React Native には依存させない。

```
apps/mobile/src/
├── navigation/
│   └── AppNavigator.tsx       # ボトムタブナビゲーション
│
├── screens/
│   ├── DashboardScreen.tsx
│   ├── GraphScreen.tsx
│   ├── InputScreen.tsx
│   └── LoginScreen.tsx
│
├── components/
│   ├── common/
│   │   └── ErrorMessage.tsx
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
├── hooks/                     # 取得と状態管理のみ。計算は shared の aggregation
│   ├── useSnapshots.ts        # スナップショットの保存・読み込み
│   ├── useDashboardData.ts    # 最新月の集計データ
│   ├── useChartData.ts        # グラフ・月次差分データ
│   └── useLocalMigrationPrompt.ts
│
├── repositories/              # SnapshotRepository の実装
│   ├── index.ts               # 使う実装を選ぶ唯一の場所
│   ├── SupabaseSnapshotRepository.ts
│   └── SqliteSnapshotRepository.ts  # V1 のローカルデータ（移行用）
│
├── contexts/AuthContext.tsx
├── lib/supabase.ts
├── services/localMigration.ts # ローカルデータの一回限りのアップロード
│
└── constants/
    └── colors.ts              # UI カラーパレット（Starbucks系）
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

### V2: Supabase + Next.js（オンライン前提）

モバイルアプリと Next.js の Web アプリが、同じ Supabase Postgres を直接読み書きする。

```
[Expo app]  ──┐
              ├── Supabase (Postgres + Auth + RLS)
[Next.js]   ──┘
```

**方針**

- データアクセスは `SnapshotRepository` インターフェースの背後に隠す。フックと画面は実装を知らない。
- 実装は差し替え可能にする: `SqliteSnapshotRepository`（V1）→ `SupabaseSnapshotRepository`（V2）→ `PowerSyncSnapshotRepository`（V2.5）。
- 型定義・カテゴリ定数・集計ロジック・リポジトリのインターフェースは `packages/shared` で共有する（monorepo: `apps/mobile` / `apps/web` / `packages/shared`）。
- V2 ではモバイルもオンライン必須になる（オフラインは V2.5 で復活）。
- **ORM は現時点では導入しない**。V1 は `expo-sqlite` で生の SQL を書く。`SnapshotRepository` は保存先を差し替えるための抽象化であり、ORM の代わりではない。
  - 理由: テーブルが少なく（月次スナップショット中心）、メソッドも 5 つだけで、ORM の利点が小さい。また V2 の Supabase や V2.5 の PowerSync は独自の API・スキーマ定義を持つため、単一の ORM で統一できない。
  - 導入の目安: テーブルが 4〜5 個を超える、JOIN を使うクエリが増える、または SQLite と Postgres の両スキーマを長期に維持する見込みが出たとき。
  - 導入する場合は Drizzle を候補とし、各 Repository 実装（例: `SqliteSnapshotRepository`）の内部に閉じ込める。インターフェースの外側（フック・画面）は変更しない。

**スキーマ変更（同期を見据えて V2 で実施）**

| 項目 | 現状 | V2 |
|---|---|---|
| 主キー | `INTEGER AUTOINCREMENT` | `UUID`（クライアントで生成） |
| 保存方式 | entries を全削除して再 INSERT | `(snapshot_id, category, owner)` を自然キーにして UPSERT |
| 所有者 | `owner` 文字列のみ | `household_id` を追加し、世帯メンバー全員が閲覧・編集可能 |
| 同月重複 | `UNIQUE(year, month)` | `UNIQUE(household_id, year, month)` |
| 削除 | 物理削除 | 物理削除のまま（PowerSync は削除操作もキューで伝播する） |

**アクセス制御**: Supabase Auth のユーザーが `household_members` に属する世帯の行だけを、RLS で読み書き可能にする。

### V2.5: PowerSync によるオフラインファースト同期

V2 の Supabase を正本としたまま、クライアントにローカル SQLite を戻し、PowerSync で同期する。

```
[Expo app]   SQLite (PowerSync) ──┐
                                  ├── PowerSync Service ◀── Supabase Postgres (source of truth)
[Next.js]    SQLite/wa-sqlite  ───┘          ▲                      ▲
             (PowerSync Web SDK)             │ sync rules           │ Auth (JWT) / RLS
                                             └──────────────────────┘
```

**役割分担**

| 要素 | 役割 |
|---|---|
| Supabase Postgres | データの正本（V2 と同じテーブル） |
| Supabase Auth | ログイン。発行した JWT を PowerSync の認証にも使う |
| PowerSync Service | Postgres の変更をクライアントへ配信（sync rules でフィルタ） |
| PowerSync SDK (RN / Web) | クライアント側の SQLite 管理、読み取りの購読、書き込みキュー |
| Backend Connector | クライアントの書き込みキューを Supabase へ反映する `uploadData` を実装 |

**書き込みの流れ**

```
UI → PowerSync ローカル SQLite に即時書き込み（オフラインでも動く）
   → アップロードキュー → connector.uploadData() → Supabase (PostgREST)
   → Postgres 更新 → PowerSync Service が他端末へ配信
```

**V2 → V2.5 の変更点**: `PowerSyncSnapshotRepository` を追加して差し替えるだけで、画面とフックは変更しない。V2 のテーブルはそのまま使う。

**競合解決**: PowerSync は行単位の last-write-wins。入力が月次で同時編集が稀なため許容する。

**制約・注意**

- PowerSync の SDK はネイティブモジュールを使うため、Expo Go では動かず development build が必要。
- Next.js 側の SDK はブラウザ専用（wa-sqlite / Web Worker）。Client Component 内でのみ初期化する。
- リポジトリは public にする想定。`.env` と Supabase の service role key はコミットしない。anon key は公開前提だが、RLS を必ず有効にすること。
- 実装前に PowerSync / Supabase の最新ドキュメントで SDK のパッケージ名・API・Expo 対応状況を確認する。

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
