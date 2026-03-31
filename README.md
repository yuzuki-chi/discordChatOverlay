# Discord Chat Overlay

Discordのチャンネルメッセージをオーバーレイでリアルタイム表示するChrome拡張機能です。

## ビルド

```bash
npm install
npm run build
```

## 読み込み方法

1. Chromeで `chrome://extensions/` を開く
2. 「デベロッパーモード」をON
3. 「パッケージ化されていない拡張機能を読み込む」で `dist` フォルダを指定

## アイコン（任意）

`public/icons/` に以下を置くと拡張アイコンとして表示されます（省略時はChromeのデフォルトアイコンになります）。

- `icon16.png` (16x16)
- `icon48.png` (48x48)
- `icon128.png` (128x128)

## 使い方

1. Discord（https://discord.com）でチャンネルを開く
2. 拡張アイコンをクリックして「有効にする」を押す
3. 新着メッセージが画面上にオーバーレイ表示されます

表示時間・順序・色などはポップアップから変更できます。
