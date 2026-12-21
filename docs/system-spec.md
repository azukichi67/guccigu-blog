# システム仕様

## ページ構成

| URL | ルートファイル | 説明 |
|-----|--------------|------|
| `/` | `app/routes/index.tsx` | 記事一覧（Blog）の 1 ページ目。日付降順で 10 件を表示 |
| `/page/[page]` | `app/routes/page/[page].tsx` | 記事一覧の 2 ページ目以降。SSG で総ページ数まで生成 |
| `/posts` | なし | `public/_redirects` で `/` へ 301 |
| `/page/1` | なし | `public/_redirects` で `/` へ 301。HTML は生成しない |
| `/posts/[slug]` | `app/routes/posts/[slug].tsx` | 個別記事ページ。SSG で全記事の静的ページを生成 |
| `/about` | `app/routes/about.tsx` | About ページ（現在「準備中」） |

### 特殊ルート

| ファイル | 役割 |
|---------|------|
| `app/routes/_renderer.tsx` | 全ページ共通の HTML テンプレート。`<html lang="ja">` でラップし、Header / Footer を含む |
| `app/routes/_error.tsx` | 500 エラーハンドラ。HTTPException はそのレスポンスを返し、それ以外は "Internal Server Error" を表示 |
| `app/routes/_404.tsx` | 404 ハンドラ。"404 Not Found" を表示 |

## 共通レイアウト (_renderer.tsx)

全ページに適用される HTML 構造:

```
<html lang="ja">
  <head>
    - charset, title, description, viewport, favicon
    - set-theme.js（本番）/ set-theme.ts（開発） ← ダークモードフラッシュ防止
    - client.ts ← クライアントサイドハイドレーション
    - style.css ← グローバルスタイル
  </head>
  <body class="max-w-7xl px-5 md:px-20 mx-auto">
    <Header />   ← ナビゲーション、テーマ切替、ハンバーガーメニュー
    {children}   ← ページコンテンツ
    <Footer />   ← コピーライト
  </body>
</html>
```

## 記事データフロー

```
MDX ファイル (app/posts/YYYYMM/*.mdx)
  ↓ Vite import.meta.glob（eager: true）
app/libs/posts.ts
  ↓ frontmatter 抽出 → published: true のみフィルタ → 日付降順ソート
getPosts() / getPost(slug)
  ↓
app/libs/pagination.ts（一覧を 10 件ずつのページに分割。記事ページでは通らない）
  ↓
ルートハンドラ (index.tsx, page/[page].tsx, posts/[slug].tsx)
  ↓
コンポーネント (ArticleCardList → ArticleCard / MDX レンダリング)
```

### slug 生成ルール

ファイルパスから正規表現 `/(?<=[0-9]\/).+(?=\.mdx)/` で抽出する。

- 例: `../posts/202502/create-blog-by-honox.mdx` → slug: `create-blog-by-honox`
- URL: `/posts/create-blog-by-honox`

### SSG での動的ルート生成

`posts/[slug].tsx` では `ssgParams()` を使い、ビルド時に全記事のスラッグを列挙して静的 HTML を生成する。`page/[page].tsx` も `ssgParams()` で 2〜総ページ数を列挙し、`dist/page/N.html` を生成する。ランタイムでの API 呼び出しは行わない。

## 記事フォーマット

- ファイル形式: MDX
- 配置先: `app/posts/YYYYMM/slug-name.mdx`
- 段落内の改行には末尾に半角スペース2つを付ける

### frontmatter

```yaml
title: "記事タイトル"
description: "記事の説明"
date: "YYYY/MM/DD"
tags: "tag1,tag2"      # カンマ区切り文字列
published: true         # false の記事はビルド対象外
```

### Post 型

```typescript
type Formatter = {
  title: string;
  description: string;
  date: string;
  tags: string;          // カンマ区切り
  published: boolean;
};

type Post = Formatter & {
  path: string;
  slug: string;
  getElement: () => JSX.Element;
};
```

## ダークモード

- 方式: Tailwind CSS の `class` 戦略（`<html>` 要素の `dark` クラスで切替）
- 永続化: `localStorage.theme` に `"dark"` / `"light"` を保存
- フラッシュ防止: `set-theme.ts` を `<head>` 内で同期実行し、ハイドレーション前にテーマを適用
- フォールバック: localStorage に値がなければ `prefers-color-scheme: dark` を参照
- UI: ThemeButton コンポーネントで太陽/月アイコンを切替

## レスポンシブデザイン

- モバイルファースト（`md:` ブレークポイントでデスクトップ対応）
- モバイル: ハンバーガーメニュー（`backdrop-blur-md` 付きオーバーレイ）
- デスクトップ: インラインナビゲーション、スティッキーヘッダー
- コンテナ: `max-w-7xl` に `px-5 md:px-20` のパディング

## ナビゲーション

Header コンポーネントが提供するリンク:

- **Blog** (`/`) — 記事一覧
- **About** (`/about`) — About ページ
- **SNS アイコン** — GitHub（https://github.com/azukichi67 ）・X（https://x.com/azk1c167 ）。別タブで開く
  - PC: ナビの右、テーマボタンの左
  - モバイル: ハンバーガーメニュー内、`Blog` `About` の下に横並び

ロゴ（プロフィール画像 + サイト名）はトップページへのリンク。

## ページング

- 1 ページ 10 件（`app/libs/pagination.ts` の `PAGE_SIZE`）
- URL 規則

| ページ | URL |
|---|---|
| 1 ページ目 | `/` |
| N ページ目（N ≥ 2） | `/page/N` |

- ページナビ（`PageNavigation`）: 一覧の下に `← 前へ`・ページ番号・`次へ →` を並べる
  - 現在ページは強調し、リンクにしない
  - 前／次のページが無い方向は表示しない
  - 総ページ数が 1 ならページナビ自体を表示しない
- ページ番号の省略（`…`）はしない。1〜総ページ数を全て並べる

## リダイレクト

`public/_redirects`（ビルドで `dist/` 直下にコピーされ、Cloudflare Pages が解釈する）:

| 転送元 | 転送先 | コード |
|---|---|---|
| `/posts` | `/` | 301 |
| `/posts/` | `/` | 301 |
| `/page/1` | `/` | 301 |

- `npm run dev`（Vite 開発サーバー）では効かない。確認は `npm run build && npm run preview` で行う
- `/posts/[slug]` はマッチしない（パスの完全一致）
