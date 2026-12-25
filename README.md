# 勉強アプリ（接続テスト版）

## GitHubで公開する
1. GitHubで新しいリポジトリを作る（無料プランは Public）
2. このフォルダの中身をすべてアップロード
3. Settings → Pages → Branch を `main` / `(root)` にして Save
4. 数分後に `https://ユーザー名.github.io/リポジトリ名/` をスマホのChromeで開く

## Google連携・友達・メッセージ（Firebaseの設定）
1. https://console.firebase.google.com でプロジェクトを作る
2. 「ウェブアプリ」を追加し、表示された設定を `firebase-config.js` に貼る
3. Authentication → ログイン方法 → Google を有効にする
4. Authentication → 設定 → 承認済みドメインに `ユーザー名.github.io` を追加
5. Firestore Database を作成し、「ルール」に `firestore.rules` の中身を貼って公開

## 確かめる（アプリの 友達 →「接続テスト」）
- [ ] テスト通知が届く
- [ ] `テスト花子_QR.png` を読み取ると架空の友達が追加され、5秒後に返信が来る（設定不要）
- [ ] 2台で別々のGoogleアカウントでログインする
- [ ] リンク・ID・QRで申請し、相手が承認する
- [ ] メッセージが相手に届く

## いまできないこと
- アプリを完全に閉じているときの通知（プッシュ用サーバーか、APK側の仕組みが必要）
- 勉強データのGoogleアカウントへの保存・同期
- APKのWebViewではGoogleログインが使えないため、APK化の際は別の方式が必要
