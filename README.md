# YouTube Terminal View

YouTubeの動画一覧を、サムネイルを使わない端末風のテキストリストで表示するFirefox拡張機能のテンプレートです。

## 一時的にFirefoxへ読み込む

1. `about:debugging#/runtime/this-firefox` を開きます。
2. **一時的なアドオンを読み込む** を選びます。
3. このフォルダー内の `manifest.json` を選びます。
4. YouTubeのトップ、検索結果、チャンネルなどを開きます。

動画タイトルを選ぶと通常のYouTube動画ページへ移動します。「閉じる」で通常表示に戻り、右下の「端末ビュー」から再度開けます。表示後にページ内で読み込まれた動画は自動で一覧に追加されます。「更新」は現在読み込まれている動画を再取得します。

## ファイル

- `manifest.json`: Firefox WebExtension の設定
- `content.js`: YouTubeページから動画リンクを集めて一覧を作成
- `terminal.css`: サムネイルなしの端末風スタイル

このテンプレートはYouTubeのページ構造に依存します。YouTube側の変更で動画の検出方法を調整する必要が出る場合があります。
