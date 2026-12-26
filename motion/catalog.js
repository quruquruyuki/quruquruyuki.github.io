/* ───────────────────────────────────────────────
   catalog.js — 動きをためる場所（見本ページのカード）
   動き1つ＝1件。足すときは、この配列に1件足すだけ。
     id:   短い名前（apps.json の uses と同じ名前）
     g:    使う場面（押した時・アイコン・待たせる時・知らせる時・入力する時・画面を切り替える時・AIの返事・画面全体・資料）
     name: カードの見出し
     auto: true なら、motion.js を読んでいるアプリには自動で入る
     src:  出どころ（どの一覧・録画から来たか）
     html: 見本の中身
     run:  見本を動かす（el はそのカード、q はカードの中を探す）
   ─────────────────────────────────────────────── */
window.MOTION_CATALOG = (() => {
  const M = window.Motion, wait = ms => new Promise(r => setTimeout(r, ms));
  const L = [];
  const add = (g, id, name, o = {}) => L.push({ g, id, name, ...o });
  const iconCard = (id, name, icon, mode, src = "Tiny Motions") => add("アイコン", id, name, { src,
    html: `<button class="ic" aria-label="${name}">${M.icon(icon, { size: 28 })}</button><span class="note" style="margin:0">押してみる</span>`,
    run: (el, q) => { const b = q("button"); b.onclick = () => { if (mode.includes("on")) b.classList.toggle("on"); if (mode.includes("go")) M.kick(b); if (icon === "star" && b.classList.contains("on")) M.burst(b, { colors: ["#ffb020", "#ffd43b"] }); if (icon === "shutter") M.flash(); }; } });

  // ── 押した時 ──
  add("押した時", "press", "ボタンが沈む", { auto: true, src: "小技30選・小さな動き16選", html: `<button class="primary">保存する</button><button>メニュー</button>` });
  add("押した時", "ripple", "押したところから波紋", { auto: true, src: "小技30選・小さな動き16選", html: `<button class="primary" style="padding:14px 40px">ここを押す</button>` });
  add("押した時", "like", "いいねで粒が散る", { auto: true, src: "小技30選・Tiny Motions", html: `<button aria-pressed="false">♡ 12</button>`,
    run: (el, q) => { let n = 12; q("button").onclick = e => { const b = e.currentTarget, on = b.getAttribute("aria-pressed") !== "true"; n += on ? 1 : -1; b.setAttribute("aria-pressed", on); b.textContent = (on ? "♥ " : "♡ ") + n; b.style.color = on ? "#e0245e" : ""; }; } });
  add("押した時", "toggle", "トグルのつまみが滑る", { auto: true, src: "小技30選・設定16選", html: `<button class="sw" aria-label="通知"></button><span>通知</span>`, run: (el, q) => { q(".sw").onclick = e => e.currentTarget.classList.toggle("on"); } });
  add("押した時", "autoWait", "押して待つ間は円、終わったらチェック", { auto: true, src: "小技30選・ローディング", html: `<div style="flex:1"><button class="primary" style="min-width:140px">送信する</button> <span class="r note" style="margin:0"></span><p class="note">アプリがボタンを押せない状態にしている間は自動で円が回り、「送りました」が出たらチェック、「できませんでした」なら×に変わります</p></div>`,
    run: (el, q) => { let n = 0; q("button").onclick = e => { const b = e.currentTarget; b.disabled = true; q(".r").textContent = ""; setTimeout(() => { q(".r").textContent = ++n % 3 ? "送りました" : "送れませんでした（エラー）"; b.disabled = false; }, 1600); }; } });
  add("押した時", "longPress", "長押しで円が一周したら削除", { src: "小技30選", html: `<button>🗑 長押しで消す</button>`, run: (el, q) => M.longPress(q("button"), () => M.toast("消しました")) });
  add("押した時", "slideConfirm", "スワイプで確定（誤操作を防ぐ）", { src: "小さな動き16選", html: `<div class="w" style="flex:1;min-width:0"></div>`, run: (el, q) => { const s = M.slideConfirm(q(".w"), () => { M.toast("確定しました"); setTimeout(() => s.reset(), 1500); }); } });
  add("押した時", "sendFly", "送信で紙飛行機が飛ぶ", { src: "小さな動き16選・Tiny Motions", html: `<button class="primary">${M.icon("send", { size: 18 })} 送信</button>`, run: (el, q) => { q("button").onclick = e => { M.sendFly(e.currentTarget); M.kick(e.currentTarget); setTimeout(() => M.toast("送りました"), 600); }; } });
  add("押した時", "doneButton", "押したら「✓ 完了」に変わる", { src: "Tiny Motions（Pay）", html: `<button class="primary">¥1,200 を払う（見本）</button>`, run: (el, q) => { q("button").onclick = e => M.doneButton(e.currentTarget, "完了"); } });
  add("押した時", "flyTo", "カートに飛んで入る", { src: "Tiny Motions（Add to Cart）", html: `<button>🍎 入れる</button><span class="badgewrap">${M.icon("cart", { size: 28 })}<span class="badge hidden">0</span></span>`,
    run: (el, q) => { let n = 0; q("button").onclick = async e => { await M.flyTo(e.currentTarget, q(".m-i"), { content: "🍎" }); M.kick(q(".badgewrap")); const b = q(".badge"); b.classList.remove("hidden"); b.textContent = ++n; }; } });
  add("押した時", "lift", "押すと浮くカード", { src: "LP16選（ホバーで浮く）", html: `<div class="tile m-lift" style="flex:1">カードを押してみる</div>` });
  add("押した時", "shine", "光が走るボタン（シャイン）", { src: "LP16選", html: `<button class="primary m-shine">無料で試す</button>` });

  // ── アイコン ──
  iconCard("i-menu", "メニュー → ×", "menu", "on");
  iconCard("i-play", "再生 ↔ 一時停止", "play", "on");
  iconCard("i-bell", "ベルが揺れて点がつく", "bell", "go+on");
  iconCard("i-trash", "ごみ箱のふたが開く", "trash", "go");
  iconCard("i-lock", "鍵が開く", "lock", "on");
  iconCard("i-save", "しおりに保存", "save", "on");
  iconCard("i-download", "ダウンロード → チェック", "download", "on");
  iconCard("i-refresh", "更新で一回転", "refresh", "go");
  iconCard("i-theme", "太陽 ↔ 月", "theme", "on");
  iconCard("i-pin", "地図のピンが落ちる", "pin", "go");
  iconCard("i-volume", "音量 ↔ 消音", "volume", "on");
  iconCard("i-wifi", "Wi-Fiの電波が順につく", "wifi", "on");
  iconCard("i-battery", "充電がたまっていく", "battery", "on");
  iconCard("i-chevron", "開く▼が回る", "chevron", "on");
  iconCard("i-star", "★お気に入り", "star", "on");
  iconCard("i-plus", "＋ → ×", "plus", "on");
  iconCard("i-copy", "コピー → チェック", "copy", "on");
  iconCard("i-shutter", "シャッターと画面が光る", "shutter", "go");
  add("アイコン", "online", "オンラインの点", { src: "Tiny Motions（Online）", html: `<span class="m-online"></span><span>話せます</span>` });

  // ── 待たせる時 ──
  add("待たせる時", "skeleton", "スケルトン（灰色の枠に光）", { src: "小技30選・起動16選", html: `<div style="flex:1"><button>読み込んでみる</button><div class="list"></div></div>`,
    run: (el, q) => { q("button").onclick = async () => { M.skeleton(q(".list"), 3); await wait(1300); q(".list").innerHTML = ""; }; } });
  add("待たせる時", "stagger", "一覧が上から順に出る", { auto: true, src: "小技30選・LP16選", html: `<div style="flex:1"><button>出してみる</button><div class="list"></div></div>`,
    run: (el, q) => { q("button").onclick = () => { q(".list").innerHTML = ["朝の振り返り", "今日の言葉", "読んだ本", "続いていること"].map(t => `<div>${t}</div>`).join(""); }; } });
  add("待たせる時", "busy", "回る円がチェックに変わる", { src: "小技30選・小さな動き16選", html: `<button class="primary">保存</button>`, run: (el, q) => { q("button").onclick = async e => { const t = e.currentTarget, b = M.busy(t); await wait(1100); await b.done(); t.disabled = false; }; } });
  add("待たせる時", "busyFail", "失敗は×と揺れ", { src: "小技30選", html: `<button>失敗する例</button>`, run: (el, q) => { q("button").onclick = async e => { const b = M.busy(e.currentTarget); await wait(900); b.fail(); M.toast("保存できませんでした", { type: "error" }); }; } });
  add("待たせる時", "shrinkBusy", "丸く縮んでくるくる", { src: "起動16選（ローディングボタン）", html: `<button class="primary" style="min-width:160px">ログイン</button>`, run: (el, q) => { q("button").onclick = async e => { const b = M.shrinkBusy(e.currentTarget); await wait(1300); b.done(); }; } });
  add("待たせる時", "progress", "進み具合の棒", { src: "小技30選", html: `<div style="flex:1"><div class="m-progress"><i></i></div><button style="margin-top:8px">進める</button></div>`,
    run: (el, q) => { let p = 0; q("button").onclick = () => { p = p >= 100 ? 0 : p + 25; q(".m-progress i").style.width = p + "%"; }; } });
  add("待たせる時", "ring", "進み具合の輪", { src: "小さな動き16選・起動16選", html: `<span class="r"></span><button>進める</button>`, run: (el, q) => { let p = 0; M.ring(q(".r"), 0); q("button").onclick = () => { p = p >= 100 ? 0 : p + 25; M.ring(q(".r"), p); }; } });
  add("待たせる時", "indeterminate", "終わりが見えない時の棒", { src: "小技30選", html: `<div class="m-progress indeterminate" style="flex:1"><i></i></div>` });
  add("待たせる時", "loadingText", "「読み込み中…」の文字が光る", { auto: true, src: "起動16選（スケルトン）", html: `<p style="margin:0">NotionのBook Listを読み込んでいます…</p>` });
  add("待たせる時", "blurIn", "画像がぼかしからくっきり", { auto: true, src: "小技30選", html: `<div style="flex:1"><button>画像を読む</button><div class="box" style="margin-top:8px"></div></div>`,
    run: (el, q) => { q("button").onclick = () => { const img = new Image(); img.alt = "見本の画像"; img.style.cssText = "width:100%;height:120px;object-fit:cover;border-radius:10px;display:block";
      img.src = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="600" height="240"><defs><linearGradient id="g" x2="1" y2="1"><stop offset="0" stop-color="#7ab8ff"/><stop offset="1" stop-color="#ffb37a"/></linearGradient></defs><rect width="600" height="240" fill="url(#g)"/><circle cx="460" cy="70" r="36" fill="#ffffff88"/><path d="M0 240 L180 100 L300 190 L420 120 L600 240z" fill="#3b5b9c"/></svg>');
      img.classList.add("m-blur-in"); q(".box").replaceChildren(img); }; } });
  add("待たせる時", "thinking", "考え中の3つの点", { src: "小技30選・Tiny Motions", html: `<div class="d"></div>`, run: (el, q) => M.thinking(q(".d")) });
  add("待たせる時", "scan", "顔認証のスキャン", { src: "起動16選", html: `<div class="face">🙂</div><button>読み取る</button>`, run: (el, q) => { q("button").onclick = async () => { await M.scan(q(".face"), 1600); M.check(q(".face"), 56); setTimeout(() => q(".face").textContent = "🙂", 1800); }; } });
  add("待たせる時", "track", "動く配達状況", { src: "通知16選", html: `<div style="flex:1"><div class="t"></div><button style="margin-top:8px">進める</button></div>`,
    run: (el, q) => { let p = 10; M.track(q(".t"), p, { label: "あと12分で到着" }); q("button").onclick = () => { p = p >= 100 ? 10 : p + 30; M.track(q(".t"), Math.min(100, p), { label: p >= 100 ? "到着しました" : `あと${Math.max(1, Math.round((100 - p) / 8))}分で到着` }); }; } });
  add("待たせる時", "autosave", "自動保存の表示", { src: "設定16選", html: `<div style="flex:1"><textarea rows="2" placeholder="書くと自動で保存（見本）"></textarea><div style="margin-top:6px"><span class="s"></span></div></div>`,
    run: (el, q) => { const a = M.autosave(q(".s")); let t; q("textarea").oninput = () => { a.saving(); clearTimeout(t); t = setTimeout(() => a.saved(), 900); }; } });

  // ── 知らせる時 ──
  add("知らせる時", "toast", "トースト（下からふわっと）", { src: "小技30選・Tiny Motions", html: `<button>保存したら</button>`, run: (el, q) => { q("button").onclick = () => M.toast("保存しました"); } });
  add("知らせる時", "toastTop", "上から出る札", { src: "通知16選・小さな動き16選", html: `<button>返信が来たら</button>`, run: (el, q) => { q("button").onclick = () => M.toast("田中さんから返信が届きました", { type: "info", top: true }); } });
  add("知らせる時", "toastError", "失敗のトースト（揺れる）", { src: "小技30選", html: `<button>失敗したら</button>`, run: (el, q) => { q("button").onclick = () => M.toast("通信できませんでした", { type: "error" }); } });
  add("知らせる時", "notice", "お知らせの帯", { src: "通知16選", html: `<button>帯を出す</button>`, run: (el, q) => { q("button").onclick = () => M.notice("明日はお休みのため、通知は朝にまとめます", { action: "わかった", ms: 6000 }); } });
  add("知らせる時", "badge", "バッジがぽんと出る", { auto: true, src: "小技30選・小さな動き16選", html: `<span class="badgewrap">🔔<span class="badge hidden">3</span></span><button>新着を出す</button>`,
    run: (el, q) => { q("button").onclick = () => { const b = q(".badge"); if (b.classList.contains("hidden")) b.classList.remove("hidden"); else b.textContent = +b.textContent + 1; }; } });
  add("知らせる時", "shake", "間違えた欄が揺れる", { auto: true, src: "小技30選・起動16選", html: `<form class="row" novalidate style="flex:1"><input type="email" placeholder="メール" required style="flex:1"><button>送る</button></form>`,
    run: (el, q) => { q("form").onsubmit = e => { e.preventDefault(); const i = q("input"); if (!i.checkValidity()) { i.classList.add("error"); setTimeout(() => i.classList.remove("error"), 500); } else M.toast("送りました"); }; } });
  add("知らせる時", "check", "チェックの線描き", { src: "小技30選・起動16選", html: `<span class="c"></span><button>完了</button>`, run: (el, q) => { q("button").onclick = () => M.check(q(".c"), 40); } });
  add("知らせる時", "confetti", "はじめての達成で紙吹雪", { src: "小技30選・起動16選", html: `<button>達成した！</button>`, run: (el, q) => { q("button").onclick = () => M.confetti(); } });
  add("知らせる時", "stack", "重なった通知のまとめ（押すと開く）", { src: "通知16選", html: `<div class="s" style="flex:1"><div class="tile">田中さん 写真が3件</div><div class="tile">田中さん「7時でいい？」</div><div class="tile">田中さん「了解です」</div></div>`, run: (el, q) => M.stack(q(".s")) });
  add("知らせる時", "readAll", "まとめて既読", { src: "通知16選", html: `<div style="flex:1"><div class="list"><div><span class="m-unread"></span> 荷物が出ました</div><div><span class="m-unread"></span> 返信が届いた</div><div><span class="m-unread"></span> 予定が変わった</div></div><button style="margin-top:8px">すべて既読</button></div>`,
    run: (el, q) => { q("button").onclick = () => M.readAll(q(".list")); } });
  add("知らせる時", "highlight", "その場所へ飛んで光る", { src: "通知16選", html: `<button>「並べ替えがなめらか」へ</button>`, run: (el, q) => { q("button").onclick = () => M.highlight(document.querySelector('[data-id="flip"]')); } });
  add("知らせる時", "coach", "はじめてだけのスポットライト（コーチマーク）", { src: "起動16選", html: `<button>この見出しを案内する</button>`, run: (el, q) => { q("button").onclick = () => { localStorage.removeItem("m-coach-demo"); M.coach(document.querySelector("header b"), "ここに動きの数が出ます", { key: "demo" }); }; } });
  add("知らせる時", "splash", "起動のロゴ（スプラッシュ）", { src: "起動16選", html: `<button>起動してみる</button>`, run: (el, q) => { q("button").onclick = () => { sessionStorage.removeItem("m-splash"); M.splash({ icon: "📌", name: "Re-mind" }); }; } });
  add("知らせる時", "empty", "空っぽの画面", { src: "起動16選（エンプティステート）", html: `<div class="m-empty" style="flex:1"><span class="m-empty-art">📭</span><p class="note">まだ何もありません</p><button class="primary">最初の1件を足す</button></div>` });

  // ── 入力する時 ──
  add("入力する時", "float", "欄の名前が上に移る", { src: "小技30選・小さな動き16選", html: `<label class="m-float" style="flex:1"><input placeholder=" "><span>メールアドレス</span></label>` });
  add("入力する時", "pwStrength", "パスワードの強さ", { src: "小技30選", html: `<div style="flex:1"><input type="password" placeholder="パスワード"><div class="b"></div></div>`, run: (el, q) => M.passwordStrength(q("input"), q(".b")) });
  add("入力する時", "pwToggle", "パスワード表示切替（目のアイコン）", { src: "起動16選", html: `<div style="flex:1"><input type="password" value="secret123" aria-label="パスワード"></div>`, run: (el, q) => M.passwordToggle(q("input")) });
  add("入力する時", "count", "残りの文字数（少なくなると赤）", { auto: true, src: "小技30選", html: `<input maxlength="30" placeholder="ひとこと（30文字まで）" style="flex:1;min-width:0">` });
  add("入力する時", "roll", "数字が縦に回って変わる（ステッパー）", { auto: true, src: "小技30選・Tiny Motions", html: `<button class="mi">−</button><span class="num">5</span><button class="pl">＋</button>`,
    run: (el, q) => { let n = 5; q(".pl").onclick = () => { q(".num").textContent = ++n; }; q(".mi").onclick = () => { q(".num").textContent = --n; }; } });
  add("入力する時", "searchExpand", "検索欄が伸びる", { src: "小技30選", html: `<div class="s"></div>`, run: (el, q) => M.searchExpand(q(".s"), { placeholder: "アニメ" }) });
  add("入力する時", "otp", "ワンタイムコード（1マスずつ）", { src: "起動16選", html: `<div style="flex:1"><div class="o"></div><p class="note">123456 で正解、それ以外は揺れます</p></div>`,
    run: (el, q) => { const o = M.otp(q(".o"), { onComplete: c => { if (c === "123456") M.toast("ログインしました"); else { o.wrong(); setTimeout(() => o.clear(), 700); } } }); } });
  add("入力する時", "rating", "星の評価", { src: "Tiny Motions", html: `<div class="r"></div>`, run: (el, q) => M.rating(q(".r"), { value: 3 }) });
  add("入力する時", "rangeBubble", "つまみに値の吹き出し", { src: "Tiny Motions（Slider）", html: `<div style="flex:1"><input type="range" min="0" max="100" value="60"><p class="note" style="margin:4px 0 0">つまみを動かすと上に値が出ます</p></div>`, run: (el, q) => M.rangeBubble(q("input")) });
  add("入力する時", "tween", "初期値になめらかに戻す", { src: "設定16選", html: `<div style="flex:1"><input type="range" min="0" max="100" value="20"><button style="margin-top:8px">初期値（70）に戻す</button></div>`, run: (el, q) => { q("button").onclick = () => M.tween(q("input"), 70); } });
  add("入力する時", "checkPop", "チェックボックス・ラジオが弾む", { auto: true, src: "Tiny Motions", html: `<label class="row"><input type="checkbox" style="width:22px;height:22px"> 毎朝知らせる</label><label class="row"><input type="radio" name="r1" style="width:22px;height:22px"> 7日 <input type="radio" name="r1" style="width:22px;height:22px"> 30日</label>` });
  add("入力する時", "swatch", "色を選ぶとその場で見本が変わる", { src: "設定16選", html: `<div style="flex:1"><div class="row sws"></div><div class="tile prev" style="margin-top:8px">今日の予定</div></div>`,
    run: (el, q) => { ["#2383e2", "#2f9e6b", "#e0245e", "#b06bff", "#37352f"].forEach((c, i) => { const b = document.createElement("button"); b.className = "swatch" + (i ? "" : " on"); b.style.background = c; b.setAttribute("aria-label", "色" + (i + 1)); b.onclick = () => { el.querySelectorAll(".swatch").forEach(x => x.classList.toggle("on", x === b)); q(".prev").style.background = c; q(".prev").style.color = "#fff"; M.pop(q(".prev")); }; q(".sws").appendChild(b); }); } });
  add("入力する時", "fontSize", "文字の大きさがその場で変わる", { src: "設定16選", html: `<div style="flex:1"><input type="range" min="13" max="24" value="16"><div class="tile prev" style="margin-top:8px">今日の予定</div></div>`, run: (el, q) => { q("input").oninput = e => q(".prev").style.fontSize = e.target.value + "px"; } });
  add("入力する時", "typeConfirm", "名前を打つと押せるようになって弾む", { src: "設定16選", html: `<div style="flex:1"><p class="note" style="margin-top:0">消すには「sample」と打つ</p><input><button disabled style="margin-top:8px">消す</button></div>`,
    run: (el, q) => { const b = q("button"); q("input").oninput = e => { const ok = e.target.value === "sample"; if (ok && b.disabled) { b.disabled = false; b.style.cssText = "margin-top:8px;background:#e03e3e;color:#fff;border-color:transparent"; M.pop(b); } else if (!ok) { b.disabled = true; b.style.cssText = "margin-top:8px"; } }; b.onclick = () => M.toast("消しました（見本）"); } });

  // ── 画面を切り替える時 ──
  add("画面を切り替える時", "tabSlide", "タブの印が滑る", { auto: true, src: "小技30選・Tiny Motions", html: `<div class="tabs" style="flex:1"><button class="on">すべて</button><button>未読</button><button>保存</button></div>`,
    run: (el, q) => { el.querySelectorAll(".tabs button").forEach(b => b.onclick = () => el.querySelectorAll(".tabs button").forEach(x => x.classList.toggle("on", x === b))); } });
  add("画面を切り替える時", "enter", "画面の中身がふわっと切り替わる", { src: "LP16選（フェードアップ）", html: `<div style="flex:1"><div class="row"><button data-v="0">すべて</button><button data-v="1">未読</button></div><div class="list b"><div>すべての記事</div><div>2件目</div></div></div>`,
    run: (el, q) => { el.querySelectorAll("[data-v]").forEach(b => b.onclick = () => { q(".b").innerHTML = b.dataset.v === "1" ? "<div>まだ読んでいない記事</div><div>2件目</div>" : "<div>すべての記事</div><div>2件目</div>"; M.enter(q(".b")); }); } });
  add("画面を切り替える時", "sheet", "下からのシート", { auto: true, src: "小技30選・起動16選", html: `<button>並べ替え</button>`, run: (el, q) => { q("button").onclick = () => document.getElementById("sheet").showModal(); } });
  add("画面を切り替える時", "modal", "確認の窓が少し拡大しながら出る", { auto: true, src: "小技30選", html: `<button>削除…</button>`, run: (el, q) => { q("button").onclick = () => document.getElementById("modal").showModal(); } });
  add("画面を切り替える時", "palette", "コマンドパレット（上からの窓）", { auto: true, src: "検索16選", html: `<button>⌘ コマンド</button>`, run: (el, q) => { q("button").onclick = () => document.getElementById("cmd").showModal(); } });
  add("画面を切り替える時", "accordion", "なめらかな折り畳み", { auto: true, src: "小技30選・LP16選", html: `<div style="flex:1"><details><summary>料金は？</summary><p style="margin:8px 0 0">無料で始められます。</p></details><details><summary>解約は？</summary><p style="margin:8px 0 0">いつでもできます。</p></details></div>` });
  add("画面を切り替える時", "swipeRow", "左にずらして削除", { src: "小技30選・Tiny Motions", html: `<div style="flex:1"><div class="list s"><div>議事録_1129.pdf</div><div>議事録_1203.pdf</div></div><p class="note">行を左にずらすと削除が出ます</p></div>`,
    run: (el, q) => el.querySelectorAll(".s > div").forEach(r => M.swipeRow(r, { onAction: async row => { await M.remove(row); M.toast("削除しました"); return false; } })) });
  add("画面を切り替える時", "ptr", "引っぱって更新", { src: "小さな動き16選", html: `<p class="note" style="margin:0">ホーム画面から開いたアプリで、いちばん上で下に引っぱる</p>` });
  add("画面を切り替える時", "carousel", "最初の説明を横に送る・伸び縮みする点", { src: "起動16選・LP16選", html: `<div class="c" style="flex:1;min-width:0"><div class="slide">👋<br>ようこそ</div><div class="slide">📌<br>決めたことを聞きます</div><div class="slide">🎉<br>続いたらお祝い</div></div>`, run: (el, q) => M.carousel(q(".c")) });
  add("画面を切り替える時", "wipe", "色の帯で次の画面へ", { src: "LP16選（ページ遷移）", html: `<button>次の画面へ</button><span class="note p">1ページ目</span>`, run: (el, q) => { let p = 1; q("button").onclick = () => M.wipe(() => { p = p % 3 + 1; q(".p").textContent = p + "ページ目"; }); } });
  add("画面を切り替える時", "expandFrom", "小さな欄から全画面へ（全画面の検索）", { src: "検索16選", html: `<button>🔍 検索</button>`, run: (el, q) => { q("button").onclick = e => { const f = document.getElementById("full"); M.expandFrom(e.currentTarget, f); setTimeout(() => f.querySelector("input").focus(), 300); }; } });
  add("画面を切り替える時", "morph", "形を変えてつなぐ（モーフ）", { src: "起動16選・資料12選", html: `<div style="flex:1"><div class="row"><div class="logo a">LOGO</div><button>上のバーへ</button></div><div class="tile hidden b" style="margin-top:8px;font-weight:700">LOGO　アプリ名</div></div>`,
    run: (el, q) => { q("button").onclick = () => { const b = q(".b"); if (!b.classList.contains("hidden")) { b.classList.add("hidden"); return; } b.classList.remove("hidden"); M.morph(q(".a"), b); }; } });
  add("画面を切り替える時", "remove", "札を外すと縮んで消える", { src: "検索16選（条件の札）", html: `<div class="row c"></div>`,
    run: (el, q) => { const draw = () => { q(".c").innerHTML = ["黒", "26cm", "セール"].map(c => `<span class="chip">${c}<button aria-label="外す">×</button></span>`).join("") + '<button class="rs">元に戻す</button>'; el.querySelectorAll(".chip button").forEach(b => b.onclick = () => M.remove(b.parentElement)); q(".rs").onclick = draw; }; draw(); } });
  add("画面を切り替える時", "flip", "並べ替えがなめらか", { src: "検索16選", html: `<div style="flex:1"><div class="row"><button class="u">安い順</button><button class="d">高い順</button></div><div class="list s"><div data-p="3200">3,200円</div><div data-p="980">980円</div><div data-p="1500">1,500円</div></div></div>`,
    run: (el, q) => { const by = k => M.flip(q(".s"), () => [...q(".s").children].sort((a, b) => (a.dataset.p - b.dataset.p) * k).forEach(x => q(".s").appendChild(x))); q(".u").onclick = () => by(1); q(".d").onclick = () => by(-1); } });
  add("画面を切り替える時", "sortable", "つかんで順番を入れ替え（≡ を持つ）", { src: "設定16選", html: `<div class="list s" style="flex:1"><div><span class="m-handle handle">≡</span> ホーム</div><div><span class="m-handle handle">≡</span> 地図</div><div><span class="m-handle handle">≡</span> 予定</div><div><span class="m-handle handle">≡</span> 設定</div></div>`,
    run: (el, q) => M.sortable(q(".s"), { onSort: () => M.toast("順番を変えました") }) });
  add("画面を切り替える時", "filter", "打ちながらしぼる", { src: "検索16選・設定16選", html: `<div style="flex:1"><input placeholder="りんご と打つ"><div class="list s"><div>りんごジャム</div><div>りんごの木</div><div>みかん</div><div>ぶどう</div></div></div>`,
    run: (el, q) => { q("input").oninput = e => { const v = e.target.value.trim(); M.filter(q(".s"), x => !v || x.textContent.includes(v)); }; } });
  add("画面を切り替える時", "mark", "合ったことばに印が走る", { src: "検索16選（前後の文の抜粋）", html: `<div style="flex:1"><input placeholder="有給 と打つ"><p class="t" style="margin:8px 0 0">来月の有給は、早めに申請してください。</p></div>`,
    run: (el, q) => { const T = q(".t").textContent; q("input").oninput = e => { q(".t").textContent = T; M.mark(q(".t"), e.target.value.trim()); }; } });
  add("画面を切り替える時", "headerShadow", "スクロールするとヘッダーに影", { auto: true, src: "LP16選（スティッキーヘッダー）", html: `<p class="note" style="margin:0">いちばん上の見出しで確かめられます</p>` });

  // ── AIの返事 ──
  add("AIの返事", "typewriter", "1文字ずつ流れる", { src: "小技30選", html: `<div style="flex:1"><button>要約して</button><p class="o" style="min-height:24px"></p></div>`,
    run: (el, q) => { q("button").onclick = async e => { const t = e.currentTarget, out = q(".o"); out.textContent = ""; const stop = M.thinking(out); const b = M.busy(t); await wait(1200); stop(); b.stop(); t.disabled = false; await M.typewriter(out, "保存ボタンを右上に移しました。押しやすくなり、間違って押すことも減ります。", { cps: 40 }); }; } });
  add("AIの返事", "copied", "コピー完了の印", { auto: true, src: "小技30選・Tiny Motions", html: `<button>文をコピー</button>`, run: (el, q) => { q("button").onclick = () => navigator.clipboard?.writeText("この文を3行に要約して").catch(() => M.copied(q("button"))); } });
  add("AIの返事", "wave", "音声入力の波形", { src: "小技30選・Tiny Motions", html: `<button class="ic" style="border-radius:50%;color:var(--blue)">${M.icon("mic")}</button><span class="w"></span>`,
    run: (el, q) => { let s = null; q("button").onclick = () => { if (s) { s(); s = null; return; } s = M.wave(q(".w"), null); setTimeout(() => { if (s) { s(); s = null; } }, 3000); }; } });
  add("AIの返事", "pulse", "マイクの波紋（音声検索）", { src: "検索16選", html: `<button class="ic m-pulse" style="border-radius:50%;color:var(--blue)">${M.icon("mic")}</button><span class="note" style="margin:0">話してください…</span>` });
  add("AIの返事", "dropzone", "ファイルを重ねると枠が光る（パソコン）", { src: "小技30選", html: `<div class="drop" style="flex:1">ここにファイルを重ねる</div>`, run: (el, q) => M.dropzone(q(".drop"), f => M.toast(`${f.length}件受け付けました`)) });

  // ── 画面全体・資料 ──
  add("画面全体・資料", "countUp", "数字のカウントアップ", { src: "資料12選・LP16選", html: `<span class="num">0</span><button>数える</button>`, run: (el, q) => { q("button").onclick = () => M.countUp(q(".num"), 1200); } });
  add("画面全体・資料", "reveal", "スクロールで下からふわっと", { src: "LP16選（フェードアップ）・資料12選", html: `<div style="flex:1"><div class="m-reveal tile">見出し</div><div class="m-reveal tile" style="margin-top:6px">本文の1行目</div><div class="m-reveal tile" style="margin-top:6px">本文の2行目</div></div>` });
  add("画面全体・資料", "fromSides", "左右から出す（今まで ↔ これから）", { src: "資料12選", html: `<div class="row" style="flex:1;flex-wrap:nowrap"><div class="tile m-from-left" style="flex:1">今まで</div><div class="tile m-from-right" style="flex:1">これから</div></div>` });
  add("画面全体・資料", "marker", "大事な一文にマーカー", { src: "資料12選", html: `<p style="margin:0;font-size:18px;font-weight:700"><span class="m-marker">ここが一番大事</span></p>` });
  add("画面全体・資料", "bars", "棒グラフが下から伸びる", { src: "資料12選", html: `<div style="flex:1"><div class="b"></div><button style="margin-top:8px">もう一度</button></div>`,
    run: (el, q) => { const d = () => M.bars(q(".b"), [40, 65, 52, 90, 74]); d(); q("button").onclick = () => { q(".b").innerHTML = ""; requestAnimationFrame(d); }; } });
  add("画面全体・資料", "arrow", "伸びる矢印", { src: "資料12選", html: `<span class="tile">課題</span><span class="m-arrow" style="--w:70px"></span><span class="tile" style="background:var(--blue);color:#fff">解決</span>` });
  add("画面全体・資料", "drawLine", "線を描くように出す", { src: "LP16選（ラインアニメーション）", html: `<svg class="m-draw-line" viewBox="0 0 200 60" width="100%" height="60"><path d="M5 50 C 50 10, 90 60, 130 25 S 185 15, 195 8" pathLength="1" fill="none" stroke="var(--blue)" stroke-width="4" stroke-linecap="round"/></svg>` });
  add("画面全体・資料", "zoom", "結論の図にズームして寄る", { src: "資料12選", html: `<div class="tile">A</div><div class="tile">B</div><div class="tile z" style="background:var(--blue);color:#fff">結論</div><button>寄る</button>`, run: (el, q) => { q("button").onclick = () => M.zoom(q(".z")); } });
  add("画面全体・資料", "split", "見出しを1字ずつ下から", { src: "LP16選（スプリットテキスト）", html: `<div style="flex:1"><p class="s" style="font-size:24px;font-weight:800;margin:0">速く、美しく。</p><button style="margin-top:8px">もう一度</button></div>`,
    run: (el, q) => { M.split(q(".s")); q("button").onclick = () => { q(".s").textContent = "速く、美しく。"; M.split(q(".s")); }; } });
  add("画面全体・資料", "marquee", "ロゴが流れる（マーキー）", { src: "LP16選", html: `<div class="m-marquee" style="flex:1;min-width:0"><div>${"<span class='logo'>LOGO A</span><span class='logo'>LOGO B</span><span class='logo'>LOGO C</span><span class='logo'>LOGO D</span>".repeat(2)}</div></div>` });
  add("画面全体・資料", "parallax", "背景だけ遅れて動く（パララックス）", { src: "LP16選", html: `<div class="hero" style="flex:1"><div class="bgimg" data-m-parallax="0.35"></div><span>スクロールしてみる</span></div>`, run: (el, q) => M.parallax(q(".bgimg"), .35) });
  add("画面全体・資料", "kenburns", "写真にゆっくり寄る（ケンバーンズ）", { src: "資料12選・LP16選", html: `<div class="hero m-kenburns" style="flex:1"><div class="m-kb" style="position:absolute;inset:0;background:radial-gradient(circle at 70% 30%,#ffd27a,transparent 30%),linear-gradient(180deg,#a5c8ff,#6f8fd8 60%,#3b5b9c)"></div><span>🏔</span></div>` });
  add("画面全体・資料", "bgDrift", "章の扉の背景がゆっくり動く", { src: "資料12選", html: `<div class="hero m-bg-drift" style="flex:1"><span style="color:#37352f;text-shadow:none">第2章　なぜ今、記憶なのか</span></div>` });
  add("画面全体・資料", "spotlight", "話している箱以外を薄くする（スポットライト）", { src: "資料12選", html: `<div style="flex:1"><div class="row sp"><div class="tile">1</div><div class="tile">2</div><div class="tile">3</div></div><p class="note">箱を押すと切り替わります</p></div>`,
    run: (el, q) => { const k = [...q(".sp").children]; k.forEach(t => t.onclick = () => M.spotlight(t)); M.spotlight(k[1]); } });
  add("画面全体・資料", "readBar", "読んだ割合のバー", { src: "LP16選（読了バー）", html: `<p class="note" style="margin:0">画面のいちばん上の細い線</p>` });
  add("画面全体・資料", "theme", "ダークモードへなめらかに", { auto: true, src: "設定16選・Tiny Motions", html: `<p class="note" style="margin:0">右上の 太陽 / 月 を押す</p>` });

  // ── 検索・通知・設定の一覧から（画面の作りに近いもの） ──
  add("画面を切り替える時", "suggest", "打ち始めると候補がふわっと出る", { auto: true, src: "検索16選（検索候補）", html: `<div style="flex:1"><input placeholder="コー と打つ"><div class="list s hidden"><div>コーヒー</div><div>コート</div><div>コード</div></div></div>`,
    run: (el, q) => { q("input").oninput = e => q(".s").classList.toggle("hidden", !e.target.value.trim()); } });
  add("画面を切り替える時", "history", "最近の検索（×で縮んで消える）", { src: "検索16選（検索の履歴）", html: `<div class="list h" style="flex:1"><div class="row" style="justify-content:space-between">白いシャツ<button class="x" aria-label="消す" style="min-height:0;padding:0 8px;border:none;background:none">×</button></div><div class="row" style="justify-content:space-between">冬の靴<button class="x" aria-label="消す" style="min-height:0;padding:0 8px;border:none;background:none">×</button></div><div class="row" style="justify-content:space-between">革のかばん<button class="x" aria-label="消す" style="min-height:0;padding:0 8px;border:none;background:none">×</button></div></div>`,
    run: (el, q) => el.querySelectorAll(".x").forEach(b => b.onclick = () => M.remove(b.parentElement)) });
  add("画面を切り替える時", "didYouMean", "打ち間違いに「もしかして」がぽんと出る", { src: "検索16選（もしかして）", html: `<div style="flex:1"><input placeholder="こーひい と打つ"><div class="tile hidden dm" style="margin-top:8px;border:2px solid var(--blue);font-weight:600;text-align:center">もしかして コーヒー</div></div>`,
    run: (el, q) => { q("input").oninput = e => { const on = /こーひ/.test(e.target.value), d = q(".dm"), was = !d.classList.contains("hidden"); d.classList.toggle("hidden", !on); if (on && !was) M.pop(d); }; } });
  add("画面を切り替える時", "countFilter", "絞り込むと件数が回って変わる", { auto: true, src: "検索16選（件数つき絞り込み）", html: `<div style="flex:1"><label class="row"><input type="checkbox" checked class="k" data-n="128" style="width:20px;height:20px"> 黒</label><label class="row"><input type="checkbox" class="k" data-n="64" style="width:20px;height:20px"> 白</label><button class="primary" style="margin-top:8px;width:100%"><span class="n">128</span>件を見る</button></div>`,
    run: (el, q) => el.querySelectorAll(".k").forEach(k => k.onchange = () => { q(".n").textContent = [...el.querySelectorAll(".k")].reduce((a, x) => a + (x.checked ? +x.dataset.n : 0), 0); }) });
  add("画面を切り替える時", "zeroHint", "0件のときに提案がふわっと出る", { auto: true, src: "検索16選（0件の時の提案）", html: `<div style="flex:1"><button>青いぼうし で探す</button><div class="z"></div></div>`,
    run: (el, q) => { q("button").onclick = () => { q(".z").innerHTML = `<p style="margin:8px 0 4px;font-weight:700">0件でした</p><p class="note" style="margin:0 0 8px">条件を1つ外すと12件</p><div class="row"><button>ぼうし</button><button>青い小物</button></div>`; }; } });
  add("入力する時", "range2", "つまみ2つで上と下を決める（価格の幅）", { src: "検索16選（価格の幅で絞る）", html: `<div style="flex:1"><div class="r2"><i class="tr"></i><i class="fill"></i><b class="k lo" role="slider" tabindex="0" aria-label="下限"></b><b class="k hi" role="slider" tabindex="0" aria-label="上限"></b></div><p style="margin:6px 0 0;font-weight:700"><span class="a">1,000</span>〜<span class="b">5,000</span>円</p></div>`,
    run: (el, q) => {
      const box = q(".r2"), fill = q(".fill"), K = { lo: q(".lo"), hi: q(".hi") }, MAX = 10000, STEP = 500, GAP = 500, v = { lo: 1000, hi: 5000 };
      const draw = () => { const p = x => x / MAX * 100 + "%"; K.lo.style.left = p(v.lo); K.hi.style.left = p(v.hi); fill.style.left = p(v.lo); fill.style.width = (v.hi - v.lo) / MAX * 100 + "%"; q(".a").textContent = v.lo.toLocaleString(); q(".b").textContent = v.hi.toLocaleString(); K.lo.setAttribute("aria-valuenow", v.lo); K.hi.setAttribute("aria-valuenow", v.hi); };
      const set = (w, x) => { x = Math.round(Math.min(MAX, Math.max(0, x)) / STEP) * STEP; x = w === "lo" ? Math.min(x, v.hi - GAP) : Math.max(x, v.lo + GAP); if (x !== v[w]) { v[w] = x; draw(); } };
      const at = e => { const r = box.getBoundingClientRect(); return (e.clientX - r.left) / r.width * MAX; };
      let w = null;
      box.addEventListener("pointerdown", e => { const x = at(e); w = Math.abs(x - v.lo) <= Math.abs(x - v.hi) ? "lo" : "hi"; if (x < v.lo) w = "lo"; if (x > v.hi) w = "hi"; box.setPointerCapture(e.pointerId); K[w].classList.add("on"); K[w].focus({ preventScroll: true }); set(w, x); e.preventDefault(); });
      box.addEventListener("pointermove", e => { if (w) set(w, at(e)); });
      const up = () => { if (w) K[w].classList.remove("on"); w = null; };
      box.addEventListener("pointerup", up); box.addEventListener("pointercancel", up);
      Object.entries(K).forEach(([n, k]) => k.addEventListener("keydown", e => { const d = { ArrowRight: STEP, ArrowUp: STEP, ArrowLeft: -STEP, ArrowDown: -STEP }[e.key]; if (d) { set(n, v[n] + d); e.preventDefault(); } }));
      draw();
    } });
  add("知らせる時", "savedSearch", "保存した条件に新着の数がつく", { auto: true, src: "検索16選（条件の保存）", html: `<div class="tile row" style="flex:1;justify-content:space-between">渋谷 2部屋<span class="pill-n badge hidden" style="position:static;background:var(--blue)">新着3件</span></div><button>新着が来たら</button>`,
    run: (el, q) => { q("button").onclick = () => q(".pill-n").classList.remove("hidden"); } });
  add("知らせる時", "quickReply", "通知が広がって、その場で返信", { src: "通知16選（その場で返信）", html: `<div class="tile qr" style="flex:1;cursor:pointer"><b>田中さん</b><div>7時でいい？</div><div class="more hidden" style="margin-top:8px"><div class="row"><input placeholder="返信" style="flex:1"><button class="primary">送る</button></div></div></div>`,
    run: (el, q) => { q(".qr").onclick = e => { if (e.target.closest(".more")) return; q(".more").classList.toggle("hidden"); }; q(".more button").onclick = () => { M.toast("返信しました"); q(".more").classList.add("hidden"); }; } });
  add("知らせる時", "snooze", "あとで知らせる（縮んで、時刻だけ残る）", { src: "通知16選（あとで知らせる）", html: `<div style="flex:1"><div class="tile n">電気代の支払い</div><div class="row" style="margin-top:8px"><button>1時間後</button><button>今夜</button></div><p class="note t"></p></div>`,
    run: (el, q) => el.querySelectorAll(".row button").forEach(b => b.onclick = async () => { const n = q(".n"); if (n) await M.remove(n); q(".t").textContent = `${b.textContent}にもう一度知らせます`; }) });
  add("知らせる時", "quietHours", "おやすみ時間（月が出て暗くなる）", { src: "通知16選（おやすみ時間）", html: `<div class="tile qh" style="flex:1;transition:background-color .5s,color .5s"><div class="row" style="justify-content:space-between"><span><span class="mn" style="display:inline-block;transition:transform .5s var(--m-spring),opacity .4s;opacity:0;transform:translateY(8px) rotate(-30deg)">🌙</span> 22:00〜7:00</span><button class="sw" aria-label="おやすみ時間"></button></div><div class="note">朝にまとめて出します</div></div>`,
    run: (el, q) => { q(".sw").onclick = e => { const on = e.currentTarget.classList.toggle("on"); q(".qh").style.background = on ? "#1f2440" : ""; q(".qh").style.color = on ? "#fff" : ""; q(".mn").style.opacity = on ? 1 : 0; q(".mn").style.transform = on ? "none" : "translateY(8px) rotate(-30deg)"; }; } });
  add("知らせる時", "soundRing", "音ありの通知だけベルに波紋", { src: "通知16選（音を分ける）", html: `<div class="list" style="flex:1"><div class="row"><span class="m-pulse" style="border-radius:50%;color:var(--blue);display:inline-grid;place-items:center;width:30px;height:30px">${M.icon("bell", { size: 20 })}</span> 家族 <span class="note" style="margin:0 0 0 auto">音あり</span></div><div class="row"><span style="display:inline-grid;place-items:center;width:30px;height:30px;opacity:.4">${M.icon("bell", { size: 20 })}</span> お店の広告 <span class="note" style="margin:0 0 0 auto">音なし</span></div></div>` });
  add("知らせる時", "digest", "1日1回のまとめ（時刻が順に集まる）", { src: "通知16選（1日1回のまとめ）", html: `<div style="flex:1"><div class="row t"></div><button style="margin-top:8px">夕方にまとめる</button></div>`,
    run: (el, q) => { q("button").onclick = () => { q(".t").innerHTML = ["9:10", "11:30", "15:05", "17:40"].map(t => `<span class="tag">${t}</span>`).join(""); M.rise(q(".t"), 90); setTimeout(() => M.toast("4件を1通にまとめました", { type: "info" }), 700); }; } });
  add("知らせる時", "permission", "許可を求める前に、下からのシートで説明", { auto: true, src: "起動16選・通知16選（許可の前の説明）", html: `<button>通知をオンにする</button>`, run: (el, q) => { q("button").onclick = () => document.getElementById("perm").showModal(); } });
  add("入力する時", "crop", "写真を丸い枠に合わせる", { src: "設定16選（写真の切り抜き）", html: `<div class="cr" style="width:110px;height:110px;border-radius:14px;background:linear-gradient(160deg,#9bc5ff,#ffb37a);position:relative;overflow:hidden"><div class="ring" style="position:absolute;inset:0;border-radius:14px;box-shadow:0 0 0 999px rgba(0,0,0,.45);transition:border-radius .5s var(--m-out),inset .5s var(--m-out)"></div><span style="position:absolute;inset:0;display:grid;place-items:center;font-size:44px">🙂</span></div><button>切り抜く</button>`,
    run: (el, q) => { q("button").onclick = () => { const r = q(".ring"), on = r.style.borderRadius !== "50%"; r.style.borderRadius = on ? "50%" : "14px"; r.style.inset = on ? "10px" : "0"; }; } });
  add("アイコン", "speed", "再生速度が 1× → 1.5× → 2× と回る", { auto: true, src: "Tiny Motions（Speed）", html: `<button class="primary" style="border-radius:99px;min-width:72px"><span class="v">1×</span></button>`,
    run: (el, q) => { const V = ["1×", "1.5×", "2×"]; let i = 0; q("button").onclick = () => { i = (i + 1) % 3; q(".v").textContent = V[i]; M.roll(q(".v")); }; } });
  add("画面を切り替える時", "shrinkHeader", "スクロールでヘッダーが縮んで固定", { src: "LP16選（スティッキーヘッダー）", html: `<div class="sc" style="flex:1;height:150px;overflow:auto;border-radius:10px;background:var(--bg)"><div class="hd" style="position:sticky;top:0;background:var(--bg);padding:18px 12px;font-size:20px;font-weight:700;transition:padding .3s var(--m-out),font-size .3s var(--m-out),box-shadow .3s">見出し</div><div style="padding:12px;height:400px" class="note">この中をスクロールしてみる</div></div>`,
    run: (el, q) => { q(".sc").onscroll = e => { const s = e.target.scrollTop > 8, h = q(".hd"); h.style.padding = s ? "8px 12px" : "18px 12px"; h.style.fontSize = s ? "15px" : "20px"; h.style.boxShadow = s ? "0 6px 14px -8px rgba(0,0,0,.3)" : "none"; }; } });

  // ── のこりの全部（Yuki「全部足して」12/26） ──
  add("押した時", "sentPill", "送信ボタンが「✓ Sent」に変わる", { src: "Tiny Motions（Send）", html: `<button class="primary sp" style="border-radius:99px;min-width:110px;transition:background-color .3s">Send ${M.icon("send", { size: 16 })}</button>`,
    run: (el, q) => { const b = q(".sp"); b.onclick = () => { if (b.dataset.s) return; b.dataset.s = 1; M.doneButton(b, "Sent").then(() => delete b.dataset.s); }; } });
  add("アイコン", "tabBarDot", "下のタブバーで点が動く", { auto: true, src: "Tiny Motions（Tab Bar）", html: `<nav class="tb" style="flex:1;display:flex;background:var(--bg);border-radius:12px;padding:4px"><button class="on" style="flex:1;border:none;background:none">🏠<span style="display:block;font-size:11px">ホーム</span></button><button style="flex:1;border:none;background:none">📅<span style="display:block;font-size:11px">予定</span></button><button style="flex:1;border:none;background:none">⚙️<span style="display:block;font-size:11px">設定</span></button></nav>`,
    run: (el, q) => el.querySelectorAll(".tb button").forEach(b => b.onclick = () => el.querySelectorAll(".tb button").forEach(x => x.classList.toggle("on", x === b))) });
  add("待たせる時", "checkList", "終わった項目に順にチェックがつく", { src: "小さな動き16選（チェックアニメ）", html: `<div style="flex:1"><div class="list l"><div style="padding-left:30px"><span>メールを確かめる</span></div><div style="padding-left:30px"><span>名前を入れる</span></div><div style="padding-left:30px"><span>写真を選ぶ</span></div></div><button style="margin-top:8px">順にチェック</button></div>`,
    run: (el, q) => { q("button").onclick = () => { el.querySelectorAll(".l > div").forEach(d => d.classList.remove("m-done-item")); M.checkList([...el.querySelectorAll(".l > div")]); }; } });
  add("待たせる時", "setupRing", "初期設定の進み具合を輪で（0/4 → 4/4）", { src: "起動16選（進捗リング）", html: `<span class="r" style="position:relative;display:inline-grid;place-items:center"></span><b class="t">0/4</b><button>1つ終える</button>`,
    run: (el, q) => { let n = 0; M.ring(q(".r"), 0); q("button").onclick = () => { n = n >= 4 ? 0 : n + 1; M.ring(q(".r"), n * 25); q(".t").textContent = `${n}/4`; if (n === 4) M.confetti({ n: 50 }); }; } });
  add("待たせる時", "notifProgress", "送り終わるまで進み具合を出す（通知の中）", { src: "通知16選（進み具合の通知）", html: `<div class="tile" style="flex:1"><b>動画を送っています</b><div class="m-progress" style="margin:8px 0"><i></i></div><span class="note">閉じても続きます</span><button style="margin-top:8px;display:block">送る</button></div>`,
    run: (el, q) => { q("button").onclick = async () => { const i = q(".m-progress i"); for (let p = 0; p <= 100; p += 20) { i.style.width = p + "%"; await wait(350); } M.toast("送り終わりました"); }; } });
  add("知らせる時", "lockScreen", "ロック画面に要点だけの通知が下から出る", { src: "通知16選（ロック画面の通知）", html: `<div class="ls" style="flex:1;height:170px;border-radius:18px;background:#1f2440;color:#fff;position:relative;overflow:hidden;padding:14px"><div style="text-align:center;font-size:34px;font-weight:300">9:41</div><div class="nt hidden" style="position:absolute;left:10px;right:10px;bottom:12px;background:rgba(255,255,255,.16);backdrop-filter:blur(10px);border-radius:14px;padding:10px 12px;font-size:13px"><b>荷物</b><br>明日の午前に届きます</div></div><button>通知が来たら</button>`,
    run: (el, q) => { q("button").onclick = () => { const n = q(".nt"); n.classList.add("hidden"); requestAnimationFrame(() => n.classList.remove("hidden")); }; } });
  add("知らせる時", "newDot", "新着は数字を出さず小さな丸だけ", { auto: true, src: "通知16選（新着の印）", html: `<nav class="row" style="flex:1;background:var(--bg);border-radius:12px;padding:8px;justify-content:space-around"><span>ホーム</span><span style="position:relative">連絡<span class="dot badge hidden" style="right:-10px;top:-2px;width:8px;height:8px;padding:0"></span></span><span>自分</span></nav><button>新着</button>`,
    run: (el, q) => { q("button").onclick = () => q(".dot").classList.toggle("hidden"); } });
  add("知らせる時", "notifToggles", "種類ごとに通知の入切", { auto: true, src: "通知16選（種類ごとの入切）", html: `<div class="list" style="flex:1">${["注文と配達", "返信", "お得な知らせ"].map((t, i) => `<div class="row" style="justify-content:space-between">${t}<button class="sw ${i < 2 ? "on" : ""}" aria-label="${t}"></button></div>`).join("")}</div>`,
    run: (el, q) => el.querySelectorAll(".sw").forEach(b => b.onclick = () => b.classList.toggle("on")) });
  add("入力する時", "settingsSearch", "設定の名前で探せる欄", { src: "設定16選（設定の検索）", html: `<div style="flex:1"><input placeholder="音 と打つ"><div class="list s"><div>画面の明るさ</div><div>音の大きさ</div><div>言葉</div><div>呼び出し音</div></div></div>`,
    run: (el, q) => { q("input").oninput = e => { const v = e.target.value.trim(); M.filter(q(".s"), x => !v || x.textContent.includes(v)); }; } });
  add("入力する時", "settingsGroups", "近い設定をまとめて見出しをつける（見出しが残る）", { src: "設定16選（項目のまとめ）", html: `<div class="sc" style="flex:1;height:150px;overflow:auto;border-radius:10px;background:var(--bg)">${["通知", "表示", "アカウント"].map(g => `<div style="position:sticky;top:0;background:var(--soft);padding:6px 12px;font-size:12px;font-weight:700;color:var(--sub)">${g}</div>${[1, 2, 3].map(i => `<div style="padding:10px 12px;border-bottom:1px solid var(--line)">${g}の設定 ${i}</div>`).join("")}`).join("")}</div>` });
  add("入力する時", "dangerZone", "危ない操作は下に離して枠で囲む", { src: "設定16選（危ない操作の枠）", html: `<div style="flex:1;border:1.5px solid var(--m-err);border-radius:10px;padding:12px"><b style="color:var(--m-err)">退会</b><p class="note" style="margin:4px 0 8px">記録はすべて消えます</p><button class="hold" style="color:var(--m-err)">長押しで退会（見本）</button></div>`,
    run: (el, q) => M.longPress(q(".hold"), () => M.toast("（見本）退会しました", { type: "info" }), { ms: 1200 }) });
  add("入力する時", "language", "ことばの一覧はその国のことばで並べる", { auto: true, src: "設定16選（言語の選択）", html: `<details style="flex:1"><summary>ことば　日本語</summary><div class="list">${["日本語", "English", "한국어", "中文", "Español"].map(l => `<div>${l}</div>`).join("")}</div></details>` });
  add("入力する時", "devices", "使っている端末の一覧（切り離すと縮んで消える）", { src: "設定16選（端末の一覧）", html: `<div class="list" style="flex:1"><div class="row" style="justify-content:space-between">このパソコン<span class="note" style="margin:0">利用中</span></div><div class="row" style="justify-content:space-between">スマホ<span class="note" style="margin:0">昨日</span></div><div class="row" style="justify-content:space-between">知らない端末<button class="primary x" style="min-height:0;padding:4px 10px">切り離す</button></div></div>`,
    run: (el, q) => { q(".x").onclick = e => { M.remove(e.currentTarget.parentElement); M.toast("切り離しました"); }; } });
  add("入力する時", "usage", "使った量を棒で出す（8GB / 10GB）", { src: "設定16選（使った量の表示）", html: `<div style="flex:1"><div class="m-progress" style="height:10px"><i></i></div><p style="margin:6px 0 0;font-weight:700"><span class="n">0</span>GB / 10GB</p></div>`,
    run: (el, q) => { const go = () => { q(".m-progress i").style.width = "80%"; M.countUp(q(".n"), 8, { ms: 700 }); }; new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { go(); o.disconnect(); } })).observe(el); } });
  add("入力する時", "retention", "残す期間を3つから選ぶ（7日・30日・ずっと）", { auto: true, src: "設定16選（残す期間を選ぶ）・Tiny Motions（Tabs）", html: `<div class="tabs seg" style="flex:1"><button class="on">7日</button><button>30日</button><button>ずっと</button></div>`,
    run: (el, q) => el.querySelectorAll(".seg button").forEach(b => b.onclick = () => el.querySelectorAll(".seg button").forEach(x => x.classList.toggle("on", x === b))) });
  add("画面を切り替える時", "typeTabs", "文書と画像をタブで分ける", { auto: true, src: "検索16選（種類のタブ）", html: `<div style="flex:1"><div class="tabs tt"><button class="on" data-k="0">すべて</button><button data-k="1">文書</button><button data-k="2">画像</button></div><div class="list b"><div>会議メモ.pdf</div><div>会議の写真.jpg</div></div></div>`,
    run: (el, q) => { const D = [["会議メモ.pdf", "会議の写真.jpg"], ["会議メモ.pdf", "議事録.docx"], ["会議の写真.jpg", "ホワイトボード.png"]]; el.querySelectorAll(".tt button").forEach(b => b.onclick = () => { el.querySelectorAll(".tt button").forEach(x => x.classList.toggle("on", x === b)); q(".b").innerHTML = D[b.dataset.k].map(t => `<div>${t}</div>`).join(""); M.enter(q(".b")); }); } });
  add("画面を切り替える時", "imageSearch", "写真を読み取って似たものを並べる", { src: "検索16選（画像で検索）", html: `<div style="flex:1"><div class="row"><div class="ph" style="width:80px;height:80px;border-radius:12px;background:var(--bg);display:grid;place-items:center;font-size:40px;position:relative">👟</div><button>この写真で探す</button></div><div class="list r"></div></div>`,
    run: (el, q) => { q("button").onclick = async () => { q(".r").innerHTML = ""; await M.scan(q(".ph"), 1200); q(".r").innerHTML = ["白いスニーカー", "ランニングシューズ", "キャンバス地の靴"].map(t => `<div>👟 ${t}</div>`).join(""); }; } });
  add("知らせる時", "logoMorph", "起動のロゴがそのまま上のバーになる", { src: "起動16選（ロゴのモーフィング）", html: `<div class="lm" style="flex:1;height:170px;border-radius:14px;background:var(--bg);position:relative;overflow:hidden"><div class="bar2 hidden" style="position:absolute;top:0;left:0;right:0;padding:10px 12px;border-bottom:1px solid var(--line);display:flex;gap:8px;align-items:center"><span class="lg2" style="font-size:20px">📌</span><b>Re-mind</b></div><div class="lg1" style="position:absolute;inset:0;display:grid;place-items:center;font-size:60px">📌</div></div><button>起動する</button>`,
    run: (el, q) => { q("button").onclick = async () => { const a = q(".lg1"), bar = q(".bar2"); a.classList.remove("hidden"); bar.classList.add("hidden"); await wait(600); bar.classList.remove("hidden"); M.morph(a, q(".lg2")); a.classList.add("hidden"); }; } });
  add("画面全体・資料", "bulletsOne", "箇条書きを1項目ずつ順番に出す", { src: "資料12選（1項目ずつ表示）", html: `<div style="flex:1"><p class="note" style="margin:0 0 4px">押すと1つずつ出ます</p><ul class="u" style="margin:0;padding-left:20px"><li>作業時間が半分に</li><li>入力ミスが減る</li><li>毎朝まとめて届く</li></ul><button style="margin-top:8px">次の項目</button></div>`,
    run: (el, q) => { const li = [...el.querySelectorAll(".u li")]; let i = 0; li.forEach(x => x.style.visibility = "hidden"); q("button").onclick = () => { if (i >= li.length) { i = 0; li.forEach(x => x.style.visibility = "hidden"); return; } const x = li[i++]; x.style.visibility = ""; x.animate([{ opacity: 0, translate: "0 10px" }, { opacity: 1, translate: "0 0" }], { duration: 380, easing: "cubic-bezier(.22,1,.36,1)" }); }; } });
  add("画面全体・資料", "headlineFirst", "結論の見出しを先に、それから本文", { src: "資料12選（見出し先行）", html: `<div style="flex:1"><div class="hf"><p class="note" style="margin:0">押すと見出し、少し遅れて本文が出ます</p></div><button style="margin-top:8px">出す</button></div>`,
    run: (el, q) => { q("button").onclick = () => { q(".hf").innerHTML = `<b style="font-size:18px">結論：3つに絞る</b><p class="note" style="margin:6px 0 0">理由は、時間・費用・続けやすさの3つです。</p>`; const [h1, p1] = q(".hf").children; h1.animate([{ opacity: 0, scale: .96 }, { opacity: 1, scale: 1 }], { duration: 380 }); p1.animate([{ opacity: 0 }, { opacity: 0, offset: .5 }, { opacity: 1 }], { duration: 900 }); }; } });
  add("画面全体・資料", "typewriterCopy", "キャッチコピーをタイプライターで", { src: "LP16選（タイプライター）", html: `<p class="t" style="margin:0;font-size:20px;font-weight:800;min-height:30px;flex:1"></p><button>もう一度</button>`,
    run: (el, q) => { const go = () => M.typewriter(q(".t"), "毎日、もっと身軽に。", { cps: 9 }); go(); q("button").onclick = go; } });
  add("画面全体・資料", "testimonials", "お客様の声を自動で横に流す（スライダー）", { src: "LP16選（スライダー）", html: `<div class="c" style="flex:1;min-width:0"><div class="slide">「入力が半分になった」<br><span class="note">30代・営業</span></div><div class="slide">「朝の準備が楽に」<br><span class="note">40代・事務</span></div><div class="slide">「続けられている」<br><span class="note">20代・学生</span></div></div>`,
    run: (el, q) => M.carousel(q(".c"), { auto: 3000 }) });
  return L;
})();
