# quruquruyuki.github.io

自作アプリの入口と、URLの転送だけを置くリポジトリ。

- `index.html`：https://quruquruyuki.github.io/ を開くと Orbix（全アプリの一覧）へ移動する
- `404.html`：どのリポジトリにも当てはまらないURLで出るページ。古いURL（`/minutes/` など）や小文字で打ったURL（`/orbix/` など）を今のURLへ移動する。対応表は中の `MAP`

アプリの名前（リポジトリ名）を変えたら、`404.html` の `MAP` に「前の名前（小文字）→ 今の名前」を足す。新しいアプリは今の名前の一覧に足す。

## motion/（全アプリ共通の動き）

- `motion/motion.css`・`motion/motion.js`：ボタンが沈む・波紋、ダイアログやシートの出方、一覧が順に出る、トースト、保存中→チェック、紙吹雪など。各アプリは `<link rel="stylesheet" href="/motion/motion.css">` と `<script src="/motion/motion.js"></script>` を読むだけで自動の動きがつき、`window.Motion` の部品も使える
- `motion/index.html`：動きの見本＝動きをためる場所（Orbixの「開発」から開ける）。カードは `motion/catalog.js` に1件ずつ。足すときは catalog.js に1件足す
- `motion/apps.json`：どのアプリが共通の動きを読んでいるか（loaded）と、アプリ側で呼んでいる動き（uses）。アプリに入れたらここも直す。カードの「使っているアプリ」の印はここから出る
- `motion/test.html`：自己テスト（全部 OK になるか）
- 止めたいアプリは `<html data-motion="off">`、要素だけなら `data-m-off`
