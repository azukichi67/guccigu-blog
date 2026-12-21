# コンポーネントリファレンス

## UI コンポーネント (`app/components/`)

### ArticleCard

**ファイル:** `app/components/ArticleCard.tsx`

記事カードを1件表示するコンポーネント。

```typescript
type Props = {
  article: Post;
};
```

- タグ一覧: `article.tags` をカンマで split し、`#` 付きバッジとして表示（緑系配色）
- 日付: `article.date` をそのまま表示
- タイトル: `<h2>` で表示（`text-xl md:text-2xl`）
- ホバー時に `text-gray-500` に変化

### ArticleCardList

**ファイル:** `app/components/ArticleCardList.tsx`

記事カードのリストを表示するコンポーネント。

```typescript
type Props = {
  articles: Post[];
};
```

- `remeda` の `sortBy` で日付降順にソート
- 各記事を `<a href="/posts/{slug}">` でラップした `<li>` として描画
- 中央揃えレイアウト

### Title

**ファイル:** `app/components/Title.tsx`

セクションタイトルを表示するコンポーネント。

```typescript
type Props = PropsWithChildren; // hono/jsx
```

- `<h2>` 要素、Alfa Slab One フォント
- 背景色: `bg-slate-300`（ライト）/ `dark:bg-slate-600`（ダーク）
- `rounded-3xl` の角丸スタイル
- `cn()` ユーティリティでクラスを結合

### PageNavigation

**ファイル:** `app/components/PageNavigation.tsx`

記事一覧の下に出すページナビ。

```typescript
type Props = {
  page: Page<unknown>; // app/libs/pagination.ts
};
```

- 表示: `← 前へ`・ページ番号（1〜総ページ数）・`次へ →`
- 現在ページは `aria-current="page"` の `<span>` で強調し、リンクにしない
- 前／次のページが無い方向は表示しない
- 総ページ数が 1 なら何も描画しない（`null`）
- 表示の判断と URL は `pagination.ts` の関数に任せる

## レイアウトコンポーネント (`app/layouts/`)

### Header

**ファイル:** `app/layouts/$Header.tsx`

サイトヘッダー。ナビゲーション・SNS リンク・テーマ切替を含む。

- **ロゴ**: プロフィール画像 (`/images/icon.jpg`) + サイト名 "guccigu blog"（`/` へのリンク）
- **ナビリンク**: Blog (`/`), About (`/about`)、その後ろに SNS アイコン（`SnsLinks`）
- **モバイル**: `useState` でハンバーガーメニューの開閉を管理。`backdrop-blur-md` 付きオーバーレイ表示
- **デスクトップ**: インラインナビゲーション、`md:sticky` でスティッキーヘッダー
- **子コンポーネント**: HamburgerMenu, ThemeButton, SnsLinks

### HamburgerMenu

**ファイル:** `app/layouts/$HamburgerMenu.tsx`

モバイル用ハンバーガーメニューボタン。

```typescript
type Props = {
  onClick: () => void;
  isMenuOpen: boolean;
};
```

- `md:hidden` でデスクトップでは非表示
- SVG アイコン: 閉じ状態は3本線、開き状態は X マーク

### ThemeButton

**ファイル:** `app/layouts/$ThemeButton.tsx`

ダークモード切替ボタン。

- `useState<boolean | null>(null)` でハイドレーションミスマッチを回避（初期値 `null` 時は空 `<div>` を返す）
- `useEffect` で初回マウント時に localStorage / システム設定からテーマを検出
- クリックで `document.documentElement` の `dark` クラスをトグルし、`localStorage.theme` に保存
- SVG アイコン: ライトモードは太陽、ダークモードは月

### SnsLinks

**ファイル:** `app/layouts/SnsLinks.tsx`

GitHub・X のアイコンリンク。Props なし。

| 名前 | URL |
|---|---|
| GitHub | https://github.com/azukichi67 |
| X | https://x.com/azk1c167 |

- `target="_blank"` `rel="noopener noreferrer"` で別タブに開く
- アイコンのみなので `aria-label` にサービス名を入れる
- SVG は `fill="currentColor"` で文字色に追従（ダークモード対応）
- アイコンの出典: Simple Icons（CC0-1.0）
- island ではない（状態を持たない）。`$Header.tsx` から読み込まれる

### Footer

**ファイル:** `app/layouts/Footer.tsx`

フッター。コピーライト表示のみ。

- 表示: "© 2025 guccigu blog. All rights reserved."
- 中央揃え、上部マージン付き

## ライブラリ (`app/libs/`)

### posts.ts

**ファイル:** `app/libs/posts.ts`

ブログ記事のデータ管理モジュール。

#### エクスポート

| 名前 | 型 | 説明 |
|------|-----|------|
| `posts` | `Post[]` | 全公開記事の配列（日付降順） |
| `getPosts()` | `() => Post[]` | `posts` を返す |
| `getPost(slug)` | `(slug: string) => Post` | スラッグで記事を検索。見つからなければ `throw Error` |

#### 内部処理

1. `import.meta.glob("../posts/**/*.mdx", { eager: true })` で全 MDX ファイルを読み込み
2. `published: true` の記事のみフィルタ
3. ファイルパスから `slugFrom()` でスラッグを抽出（正規表現: `/(?<=[0-9]\/).+(?=\.mdx)/`）
4. `remeda` の `sortBy` で日付降順ソート

### pagination.ts

**ファイル:** `app/libs/pagination.ts`

記事一覧を 10 件ずつのページに分け、前後ページの有無と URL を決めるモジュール。純粋関数のみで、記事の型に依存しない（`T` で受ける）。

#### エクスポート

| 名前 | 型 | 説明 |
|------|-----|------|
| `PAGE_SIZE` | `number` | 1 ページの件数（10） |
| `Page<T>` | 型 | `{ number, totalPages, items }` |
| `countPages(itemCount)` | `(number) => number` | 総ページ数。0 件でも 1 |
| `firstPageOf(items)` | `(readonly T[]) => Page<T>` | 1 ページ目 |
| `findPage(items, pageNumber)` | `(readonly T[], number) => Page<T> \| null` | N ページ目。範囲外・整数でなければ `null` |
| `hasPreviousPage(page)` | `(Page) => boolean` | 前のページがあるか |
| `hasNextPage(page)` | `(Page) => boolean` | 次のページがあるか |
| `hasMultiplePages(page)` | `(Page) => boolean` | 総ページ数が 2 以上か |
| `listPageNumbers(page)` | `(Page) => number[]` | 1〜総ページ数 |
| `pagePathOf(pageNumber)` | `(number) => string` | 1 ページ目は `/`、それ以外は `/page/N` |
| `listPageNumbersAfterFirst(itemCount)` | `(number) => number[]` | 2〜総ページ数（SSG で生成するページ） |

## ユーティリティ (`app/utils/`)

### tailwind.util.ts

**ファイル:** `app/utils/tailwind.util.ts`

Tailwind CSS クラス結合ユーティリティ。

| 関数 | 説明 |
|------|------|
| `cn(...inputs: ClassValue[])` | `clsx` + `twMerge` で Tailwind クラスを安全に結合 |
| `sm(...inputs: string[])` | 各入力に `sm:` プレフィックスを付与してマージ |
| `md(...inputs: string[])` | 各入力に `md:` プレフィックスを付与してマージ |
