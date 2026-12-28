# hatenablog_extends

はてなブログで運用している [blog.ymmtdisk.jp](https://blog.ymmtdisk.jp/) と [ymmtdisk.jp](https://ymmtdisk.jp/) の表示を調整する CSS と JavaScript です。
圧縮したファイルを GitHub Pages（`code.ymmtdisk.jp`）で公開し、それぞれのサイトから読み込みます。

## ファイル

| ファイル | 内容 |
| --- | --- |
| `style_blog.scss` | blog.ymmtdisk.jp の CSS の元ファイル。`boilerplate/` に重ねる調整を書く |
| `boilerplate/` | 土台にした [Hatena Blog Theme Boilerplate](https://github.com/hatena/Hatena-Blog-Theme-Boilerplate) 2.0.0（MIT License）。配布物のままで、編集しない |
| `style_portal.scss` | ymmtdisk.jp の CSS の元ファイル |
| `script.js` | blog.ymmtdisk.jp の JavaScript の元ファイル |
| `index.html` | `code.ymmtdisk.jp` を開いたときに `ymmtdisk.jp` へ移動させるページ |
| `.github/workflows/deploy.yml` | 圧縮と公開を行う GitHub Actions のワークフロー |

## 編集と公開

1. `style_blog.scss`、`style_portal.scss`、`script.js` のいずれかを編集する
2. `master` に push する
3. GitHub Actions が圧縮し、`*.min.css` と `*.min.js` として GitHub Pages に公開する

キャッシュがあるため、サイトへの反映には 10 分ほどかかることがあります。
コンパイルに失敗した場合は公開されず、前回の内容が残ります。

push の前に SCSS の誤りを確かめるには、次のコマンドを実行します。変換後の CSS が表示されれば問題ありません。

```sh
npx sass style_blog.scss
npx sass style_portal.scss
```

## blog.ymmtdisk.jp での読み込み

はてなブログの「headに要素を追加」に、次の内容を書きます。

```html
<script defer src="https://code.ymmtdisk.jp/script.min.js"></script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@500&display=swap">
<link rel="stylesheet" href="https://code.ymmtdisk.jp/style_blog.min.css">
```

- 「デザインCSS」には、レスポンシブ対応のテーマであることを示す次のコメントだけを残します。

  ```css
  /*
    Theme: ymmtdisk blog
    Responsive: yes
  */
  ```

- Noto Sans JP は、記事のタイトルと記事内の見出し、サイドバーと記事下のタイトルに使います。軽くするため、使う太さ（500）だけを読み込みます。
- `script.js` は、はてなブログがページ末尾で読み込む jQuery（1.12.4）を使います。`defer` を外すと jQuery より先に実行され、動かなくなります。
- ヘッダー画像は、はてなブログのデザイン設定にあります。

## ymmtdisk.jp での読み込み

はてなブログの「headに要素を追加」に、次の内容を書きます。

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@100..900&display=swap">
<link rel="stylesheet" href="https://code.ymmtdisk.jp/style_portal.min.css">
```

- 「デザインCSS」には、レスポンシブ対応のテーマであることを示す次のコメントだけを残します。

  ```css
  /*
    Theme: ymmtdisk portal
    Responsive: yes
  */
  ```

- ナビゲーションやプロフィールの HTML は、はてなブログの設定側にあります。

## script.js の主な機能

- 全角の括弧書きを `span.parentheses` で囲み、小さく表示できるようにする
- 外部サイトへのリンクを新しいタブで開き、Amazon へのリンクにはアイコン用のクラスを付ける
- 記事内のリンクに、はてなブックマーク数の画像を付ける（画像は、リンクが画面に近づいてから読み込む）
- 脚注のリンクの表示を整える
- 記事下のプロフィールとページ送りを、共有ボタンの下に表示する
- 画像の右クリックメニューを無効にする
