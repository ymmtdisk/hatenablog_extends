# hatenablog_extends

はてなブログ [blog.ymmtdisk.jp](https://blog.ymmtdisk.jp/) の表示を調整する CSS と JavaScript です。
圧縮したファイルを GitHub Pages（`code.ymmtdisk.jp`）で公開し、ブログから読み込んでいます。

## ファイル

| ファイル | 内容 |
| --- | --- |
| `style.scss` | CSS の元ファイル |
| `script.js` | JavaScript の元ファイル |
| `index.html` | `code.ymmtdisk.jp` を開いたときに `ymmtdisk.jp` へ移動させるページ |
| `.github/workflows/deploy.yml` | 圧縮と公開を行う GitHub Actions のワークフロー |
| `style.min.css` / `script.min.js` | ワークフロー導入前の圧縮版。更新されず、公開にも使われない |

## 編集と公開

1. `style.scss` または `script.js` を編集する
2. `master` に push する
3. GitHub Actions が圧縮し、GitHub Pages に公開する

キャッシュがあるため、ブログへの反映には 10 分ほどかかることがあります。
コンパイルに失敗した場合は公開されず、前回の内容が残ります。

push の前に SCSS の誤りを確かめるには、次のコマンドを実行します。変換後の CSS が表示されれば問題ありません。

```sh
npx sass style.scss
```

## ブログでの読み込み

```html
<script src="//code.jquery.com/jquery-3.6.1.min.js"></script>
<script src="https://code.ymmtdisk.jp/script.min.js"></script>
<link rel="stylesheet" type="text/css" href="https://code.ymmtdisk.jp/style.min.css" />
```

- `script.js` は jQuery を使うため、jQuery を先に読み込みます。
- アイコンの表示には、はてなブログのテーマ「Innocent」が読み込む Font Awesome 4.5 を使っています。

## script.js の主な機能

- 全角の括弧書きを `span.parentheses` で囲み、小さく表示できるようにする
- 外部サイトへのリンクを新しいタブで開き、Amazon へのリンクにはアイコン用のクラスを付ける
- 記事内のリンクに、はてなブックマーク数の画像を付ける
- 脚注のリンクの表示を整える
- 記事下のプロフィールとページ送りを、共有ボタンの下に表示する
- 画像の右クリックメニューを無効にする
