# quruquruyuki.github.io

自作アプリの入口と、URLの転送だけを置くリポジトリ。

- `index.html`：https://quruquruyuki.github.io/ を開くと Orbix（全アプリの一覧）へ移動する
- `404.html`：どのリポジトリにも当てはまらないURLで出るページ。古いURL（`/minutes/` など）や小文字で打ったURL（`/orbix/` など）を今のURLへ移動する。対応表は中の `MAP`

アプリの名前（リポジトリ名）を変えたら、`404.html` の `MAP` に「前の名前（小文字）→ 今の名前」を足す。新しいアプリは今の名前の一覧に足す。
