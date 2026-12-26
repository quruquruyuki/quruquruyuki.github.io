/* ───────────────────────────────────────────────
   motion.js — 自作アプリ共通の「小さな動き」 v2
   使い方: <script src="https://quruquruyuki.github.io/motion/motion.js" defer></script>
   読み込むだけで「自動の動き」がつき、window.Motion の部品も使える。
   自動の動き（アプリのコードを変えなくてよいもの）:
     ボタンが沈む・波紋 / ダイアログ・下からのシートが出る / 画面が切り替わる時にふわっと /
     一覧が順に出る・足された行がふわっと / 「読み込み中…」の文字が光る / 「保存中…」のボタンが息をする /
     数字が変わったら縦に回る / バッジがぽんと出る / 間違えた欄が揺れる / タブの印が滑る /
     画像がぼかしからくっきり / チェックボックスが弾む / コピーしたら✓ / 残りの文字数 /
     ヘッダーに影 / ダークモードへの切り替えが滑らか / ♥や★を押すと粒が散る
   止めたいとき: <html data-motion="off">（全部）、要素に data-m-off（その中だけ）
   ─────────────────────────────────────────────── */
(() => {
  if (window.Motion && window.Motion.version >= 2) return;
  const mq = matchMedia("(prefers-reduced-motion: reduce)");
  let reduce = mq.matches;
  mq.addEventListener?.("change", e => { reduce = e.matches; });
  const off = () => reduce || document.documentElement.dataset.motion === "off";
  const wait = ms => new Promise(r => setTimeout(r, off() ? 0 : ms));
  const raf2 = f => requestAnimationFrame(() => requestAnimationFrame(f));
  const SPRING = "cubic-bezier(.34,1.56,.64,1)", OUT = "cubic-bezier(.22,1,.36,1)";
  const ICON = {
    ok: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    error: '<svg viewBox="0 0 24 24"><path d="M7 7l10 10M17 7L7 17"/></svg>',
    info: '<svg viewBox="0 0 24 24"><path d="M12 7v.5M12 11v6"/></svg>',
  };
  const isEl = n => n && n.nodeType === 1;
  const skip = el => !isEl(el) || el.closest?.("[data-m-off], svg, canvas, video, select, [contenteditable='true'], .CodeMirror, .monaco-editor") != null;
  const cs = el => getComputedStyle(el);
  // その要素が自分で動きを持っている（CSSのtransition/animation、動いている最中）なら手を出さない
  function ownMotion(el) {
    try {
      if (el.getAnimations && el.getAnimations().length) return true;
      const s = cs(el);
      const dur = s.transitionDuration.split(",").some(d => parseFloat(d) > 0);
      if (dur && /opacity|transform|translate|scale|all|visibility|top|bottom|left|right|height|max-height/.test(s.transitionProperty)) return true;
      if (s.animationName && s.animationName !== "none") return true;
    } catch {}
    return false;
  }
  const anim = (el, kf, o) => { try { return el.animate(kf, { easing: OUT, ...o }); } catch { return null; } };
  const visible = el => { if (!el.isConnected) return false; const r = el.getClientRects(); if (!r.length) return false; const s = cs(el); return s.visibility !== "hidden" && s.display !== "none"; };

  // ═════════ 部品（アプリから呼ぶもの） ═════════

  // ── トースト ──
  let wrap;
  function toast(msg, opt = {}) {
    if (typeof opt === "number") opt = { ms: opt };
    const type = opt.type || "ok", ms = opt.ms || (type === "error" ? 4000 : 2400);
    if (!wrap) { wrap = document.createElement("div"); wrap.className = "m-toast-wrap"; }
    // 開いているダイアログ（モーダル）の中に置かないと、トーストが後ろに隠れる
    const dlg = [...document.querySelectorAll("dialog[open]")].pop();
    const host = dlg || document.body;
    if (wrap.parentNode !== host) host.appendChild(wrap);
    wrap.classList.toggle("top", !!opt.top);
    while (wrap.children.length >= 2) wrap.firstChild.remove();
    const t = document.createElement("div");
    t.className = `m-toast ${type}`;
    t.setAttribute("role", type === "error" ? "alert" : "status");
    t.innerHTML = `<span class="m-ic">${ICON[type] || ICON.info}</span><span></span>`;
    t.lastChild.textContent = msg;
    wrap.appendChild(t);
    raf2(() => t.classList.add("in"));
    setTimeout(() => { t.classList.add("out"); setTimeout(() => t.remove(), 260); }, ms);
  }

  // ── 保存ボタン：回る → チェック（または ×） ──
  function busy(btn) {
    if (!btn) return { done: async () => {}, fail: async () => {} };
    btn._mApi = true; // アプリが自分で呼んだボタン（自動の円・チェックは出さない）
    try { btn.style.setProperty("--m-c", cs(btn).color); } catch {}
    btn.style.minWidth = btn.offsetWidth + "px";
    btn.classList.add("m-busy");
    btn.disabled = true;
    const end = async (cls, icon, ms) => {
      btn.classList.remove("m-busy");
      btn.querySelector(":scope > .m-btn-icon")?.remove();
      btn.classList.add(cls);
      const ic = document.createElement("span");
      ic.innerHTML = icon; ic.firstChild.classList.add("m-btn-icon");
      btn.appendChild(ic.firstChild);
      await wait(ms);
      btn.querySelector(":scope > .m-btn-icon")?.remove();
      btn.classList.remove(cls);
      btn.style.minWidth = "";
    };
    return {
      done: () => end("m-done", ICON.ok, 750),
      fail: async () => { shake(btn); await end("m-fail", ICON.error, 650); btn.disabled = false; },
      stop: () => { btn.classList.remove("m-busy"); btn.style.minWidth = ""; },
    };
  }

  // ── シェイク ──
  function shake(el) {
    if (!el || off()) return;
    el.classList.remove("m-shake"); void el.offsetWidth; el.classList.add("m-shake");
    setTimeout(() => el.classList.remove("m-shake"), 450);
  }
  // ── 弾む ──
  function pop(el) {
    if (!el || off()) return;
    el.classList.remove("m-pop"); void el.offsetWidth; el.classList.add("m-pop");
    setTimeout(() => el.classList.remove("m-pop"), 450);
  }

  // ── スケルトン（読み込み中の仮の形） ──
  function skeleton(el, rows = 6) {
    if (!el) return;
    el.innerHTML = Array.from({ length: rows }, () =>
      `<div class="m-skel-row" aria-hidden="true"><div style="flex:1"><div class="m-skel a"></div><div class="m-skel b"></div></div><div class="m-skel c"></div></div>`).join("");
  }

  // ── 一覧を上から順に出す ──
  function rise(el, step = 35) {
    if (!el || off()) return;
    const kids = [...el.children].filter(c => !/^(SCRIPT|STYLE|TEMPLATE)$/.test(c.tagName));
    kids.slice(0, 24).forEach((c, i) => {
      const tr = c.tagName === "TR";
      anim(c, tr ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, translate: "0 10px" }, { opacity: 1, translate: "0 0" }],
        { duration: 460, delay: Math.min(i * step, 520), fill: "backwards" });
    });
  }
  // ── 画面が切り替わったとき（中身ごと） ──
  function enter(el, { y = 8, stagger = true } = {}) {
    if (!el || off()) return;
    anim(el, [{ opacity: 0, translate: `0 ${y}px` }, { opacity: 1, translate: "0 0" }], { duration: 340 });
    if (stagger) rise(el, 28);
  }

  // ── 数字が変わったら軽く跳ねる ──
  function bump(el, text) {
    if (!el) return;
    const changed = el.textContent !== String(text);
    el.textContent = text;
    if (changed && el.dataset.mSeen && !off()) { el.classList.remove("m-bump"); void el.offsetWidth; el.classList.add("m-bump"); }
    el.dataset.mSeen = "1";
  }
  // ── 数字を縦に回して切り替える（ステッパーなど） ──
  function roll(el, up = true) {
    if (!el || off()) return;
    const inline = cs(el).display === "inline";
    if (inline) el.style.display = "inline-block";
    anim(el, [{ translate: `0 ${up ? 45 : -45}%`, opacity: 0 }, { translate: "0 0", opacity: 1 }], { duration: 320, easing: SPRING });
  }
  // ── 0から数えあげる ──
  function countUp(el, to, { ms = 900, from = 0, format } = {}) {
    if (!el) return;
    const f = format || (n => Math.round(n).toLocaleString("ja-JP"));
    if (off()) { el.textContent = f(to); return; }
    const t0 = performance.now();
    const step = t => { const p = Math.min((t - t0) / ms, 1), e = 1 - Math.pow(1 - p, 3); el.textContent = f(from + (to - from) * e); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }

  // ── バッジがぽんと出る ──
  function badges(root = document) { if (off()) return; root.querySelectorAll(".dot, .m-badge, .badge").forEach((b, i) => { b.style.animationDelay = 200 + i * 60 + "ms"; b.classList.add("m-badge-pop"); b.addEventListener("animationend", () => { b.classList.remove("m-badge-pop"); b.style.animationDelay = ""; }, { once: true }); }); }

  // ── いいねバースト：光の粒 ──
  const COLORS = ["#ff5c7a", "#ffb020", "#3dbb7f", "#4f8cff", "#b06bff", "#ff7b39"];
  function burst(el, { n = 10, colors } = {}) {
    if (!el || off()) return;
    const r = el.getBoundingClientRect(), b = document.createElement("div");
    b.className = "m-burst"; b.style.left = r.left + r.width / 2 + "px"; b.style.top = r.top + r.height / 2 + "px";
    document.body.appendChild(b);
    const cols = colors || COLORS, R = Math.max(r.width, r.height) * .55 + 18;
    for (let i = 0; i < n; i++) {
      const d = document.createElement("i"), a = (i / n) * Math.PI * 2 + Math.random() * .4;
      d.style.background = cols[i % cols.length]; b.appendChild(d);
      anim(d, [{ transform: "translate(0,0) scale(.6)", opacity: 1 }, { transform: `translate(${Math.cos(a) * R}px,${Math.sin(a) * R}px) scale(0)`, opacity: 0 }], { duration: 620 + Math.random() * 200 });
    }
    anim(el, [{ scale: 1 }, { scale: 1.28 }, { scale: .94 }, { scale: 1 }], { duration: 520, easing: SPRING });
    setTimeout(() => b.remove(), 900);
  }

  // ── 紙吹雪（初めての達成など） ──
  function confetti({ n = 90, colors } = {}) {
    if (off()) return;
    const box = document.createElement("div"); box.className = "m-confetti"; document.body.appendChild(box);
    const W = innerWidth, H = innerHeight, cols = colors || COLORS;
    for (let i = 0; i < n; i++) {
      const c = document.createElement("i");
      c.style.left = Math.random() * W + "px"; c.style.background = cols[i % cols.length];
      if (i % 3 === 0) c.style.borderRadius = "50%";
      box.appendChild(c);
      const dx = (Math.random() - .5) * 160, rot = (Math.random() - .5) * 1080, dur = 1800 + Math.random() * 1400;
      anim(c, [{ transform: `translate(0,0) rotate(0deg)`, opacity: 1 }, { transform: `translate(${dx}px,${H * .6}px) rotate(${rot / 2}deg)`, opacity: 1, offset: .7 }, { transform: `translate(${dx * 1.3}px,${H + 40}px) rotate(${rot}deg)`, opacity: 0 }],
        { duration: dur, delay: Math.random() * 400, easing: "cubic-bezier(.2,.6,.4,1)", fill: "backwards" });
    }
    setTimeout(() => box.remove(), 3800);
  }

  // ── チェックの線描き（完了の印） ──
  function check(el, size = 56) {
    if (!el) return;
    el.innerHTML = `<span class="m-check" style="width:${size}px;height:${size}px"><svg viewBox="0 0 26 26"><circle cx="13" cy="13" r="12"/><path d="M7.5 13.5l3.6 3.6 7.4-7.6"/></svg></span>`;
  }

  // ── 考え中の3つの点 ──
  function thinking(el) {
    if (!el) return () => {};
    const s = document.createElement("span"); s.className = "m-dots"; s.setAttribute("aria-label", "考え中"); s.innerHTML = "<i></i><i></i><i></i>";
    el.appendChild(s);
    return () => s.remove();
  }
  // ── 1文字ずつ流して出す ──
  function typewriter(el, text, { cps = 60, html = false } = {}) {
    if (!el) return Promise.resolve();
    text = String(text ?? "");
    if (off() || text.length > 4000) { html ? (el.innerHTML = text) : (el.textContent = text); return Promise.resolve(); }
    return new Promise(res => {
      el.classList.add("m-caret");
      let i = 0; const t0 = performance.now();
      const plain = html ? (() => { const d = document.createElement("div"); d.innerHTML = text; return d.textContent; })() : text;
      const step = t => {
        const n = Math.min(plain.length, Math.floor(((t - t0) / 1000) * cps) + 1);
        if (n !== i) { i = n; el.textContent = plain.slice(0, i); }
        if (i < plain.length) requestAnimationFrame(step);
        else { if (html) el.innerHTML = text; el.classList.remove("m-caret"); res(); }
      };
      requestAnimationFrame(step);
    });
  }
  // ── コピー完了の印 ──
  function copied(near, label = "コピーしました") {
    const r = near?.getBoundingClientRect?.(); if (!r) return;
    const b = document.createElement("div"); b.className = "m-copied"; b.innerHTML = ICON.ok + "<span></span>"; b.lastChild.textContent = label;
    document.body.appendChild(b);
    const w = b.offsetWidth, x = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)), y = r.top > 50 ? r.top - 36 : r.bottom + 8;
    b.style.left = x + "px"; b.style.top = y + "px";
    anim(b, [{ opacity: 0, transform: "translateY(6px) scale(.9)" }, { opacity: 1, transform: "none" }], { duration: 260, easing: SPRING });
    setTimeout(() => { const a = anim(b, [{ opacity: 1 }, { opacity: 0, transform: "translateY(-4px)" }], { duration: 220, fill: "forwards" }); if (a) a.onfinish = () => b.remove(); else b.remove(); }, 1000);
  }
  // ── 音声入力の波形（マイクの stream を渡す） ──
  function wave(el, stream, bars = 18) {
    if (!el) return () => {};
    el.classList.add("m-wave"); el.innerHTML = "<i></i>".repeat(bars);
    const is = [...el.children]; let ctx, an, raf;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      an = ctx.createAnalyser(); an.fftSize = 64; ctx.createMediaStreamSource(stream).connect(an);
      const buf = new Uint8Array(an.frequencyBinCount);
      const loop = () => { an.getByteFrequencyData(buf); is.forEach((b, i) => { b.style.height = 4 + (buf[(i * 2) % buf.length] / 255) * 24 + "px"; }); raf = requestAnimationFrame(loop); };
      loop();
    } catch {
      let t = 0; const loop = () => { t += .15; is.forEach((b, i) => { b.style.height = 6 + Math.abs(Math.sin(t + i * .6)) * 18 + "px"; }); raf = requestAnimationFrame(loop); }; loop();
    }
    return () => { cancelAnimationFrame(raf); try { ctx && ctx.close(); } catch {} el.innerHTML = ""; el.classList.remove("m-wave"); };
  }
  // ── ファイルを重ねたら枠が光る ──
  function dropzone(el, onFiles) {
    if (!el) return;
    let n = 0;
    el.addEventListener("dragenter", e => { if (![...(e.dataTransfer?.types || [])].includes("Files")) return; e.preventDefault(); n++; el.classList.add("m-drop-over"); });
    el.addEventListener("dragover", e => { if ([...(e.dataTransfer?.types || [])].includes("Files")) e.preventDefault(); });
    el.addEventListener("dragleave", () => { if (--n <= 0) { n = 0; el.classList.remove("m-drop-over"); } });
    el.addEventListener("drop", e => { e.preventDefault(); n = 0; el.classList.remove("m-drop-over"); el.classList.add("m-drop-ok"); setTimeout(() => el.classList.remove("m-drop-ok"), 720); if (e.dataTransfer?.files?.length) onFiles?.([...e.dataTransfer.files]); });
  }
  // ── 進み具合の輪（pct 0〜100） ──
  function ring(el, pct) {
    if (!el) return;
    let svg = el.querySelector(".m-ring");
    if (!svg) { el.innerHTML = `<svg class="m-ring" viewBox="0 0 44 44"><circle class="bg" cx="22" cy="22" r="18"/><circle class="fg" cx="22" cy="22" r="18" stroke-dasharray="113.1" stroke-dashoffset="113.1"/></svg>`; svg = el.querySelector(".m-ring"); }
    const fg = svg.querySelector(".fg"); raf2(() => fg.setAttribute("stroke-dashoffset", String(113.1 * (1 - Math.max(0, Math.min(100, pct)) / 100))));
  }
  // ── 長押しで円が一周したら実行（削除など） ──
  function longPress(el, onDone, { ms = 800 } = {}) {
    if (!el) return;
    let t, a, svg;
    const cancel = () => { clearTimeout(t); a?.cancel(); svg?.remove(); svg = null; };
    el.addEventListener("pointerdown", e => {
      if (e.button) return; cancel();
      if (cs(el).position === "static") el.style.position = "relative";
      svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"); svg.setAttribute("class", "m-hold-ring"); svg.setAttribute("viewBox", "0 0 100 100"); svg.setAttribute("preserveAspectRatio", "none");
      svg.innerHTML = '<circle cx="50" cy="50" r="46" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/>';
      el.appendChild(svg);
      a = anim(svg.firstChild, [{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], { duration: off() ? 1 : ms, easing: "linear", fill: "forwards" });
      t = setTimeout(() => { cancel(); pop(el); onDone?.(); }, ms);
    });
    ["pointerup", "pointerleave", "pointercancel"].forEach(ev => el.addEventListener(ev, cancel));
    el.addEventListener("contextmenu", e => e.preventDefault());
  }
  // ── 行を左にずらしたら削除ボタン ──
  function swipeRow(row, { label = "削除", onAction, width = 88 } = {}) {
    if (!row || row._mSwipe) return; row._mSwipe = 1;
    const rs = cs(row);
    const body = document.createElement("div"); body.className = "m-swipe-body";
    // 行の余白・角丸・背景は中身の側へ移す（削除の赤が端からのぞかないように）
    body.style.padding = rs.padding; body.style.borderRadius = rs.borderRadius;
    body.style.background = rs.backgroundColor === "rgba(0, 0, 0, 0)" ? (cs(document.body).backgroundColor || "#fff") : rs.backgroundColor;
    row.style.padding = "0";
    while (row.firstChild) body.appendChild(row.firstChild);
    const act = document.createElement("button"); act.type = "button"; act.className = "m-swipe-act"; act.textContent = label; act.style.width = width + "px"; act.tabIndex = -1;
    row.classList.add("m-swipe"); row.append(act, body);
    let x0 = null, y0, dx = 0, base = 0, lock = null;
    const set = (x, anim2) => {
      body.style.transition = anim2 ? "transform 280ms cubic-bezier(.22,1,.36,1)" : "none"; body.style.transform = `translateX(${x}px)`;
      act.style.transition = anim2 ? "opacity 200ms" : "none"; act.style.opacity = String(Math.min(1, -x / (width * .6)));
      act.tabIndex = x < 0 ? 0 : -1;
    };
    set(0);
    row.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; lock = null; }, { passive: true });
    row.addEventListener("touchmove", e => {
      if (x0 == null) return; const mx = e.touches[0].clientX - x0, my = e.touches[0].clientY - y0;
      if (lock == null && Math.abs(mx) + Math.abs(my) > 8) lock = Math.abs(mx) > Math.abs(my) ? "x" : "y";
      if (lock !== "x") return; dx = Math.min(0, Math.max(-width * 1.4, base + mx)); set(dx);
    }, { passive: true });
    row.addEventListener("touchend", () => { if (lock === "x") { base = dx < -width / 2 ? -width : 0; set(base, true); } x0 = null; });
    act.addEventListener("click", async e => { e.stopPropagation(); const ok = await onAction?.(row); if (ok !== false) { base = 0; set(0, true); } });
    body.addEventListener("click", e => { if (base) { e.stopPropagation(); e.preventDefault(); base = 0; set(0, true); } }, true);
  }

  // ── 引っぱって更新（ホーム画面から開いたときだけ。Safariは自分で持っているため） ──
  function pullToRefresh(onRefresh, { threshold = 70, always = false } = {}) {
    const standalone = navigator.standalone || matchMedia("(display-mode: standalone)").matches;
    if (!standalone && !always) return;
    const ind = document.createElement("div");
    ind.className = "m-ptr";
    ind.innerHTML = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7"/></svg>';
    document.body.appendChild(ind);
    const circle = ind.querySelector("circle");
    let y0 = null, dist = 0, running = false;
    addEventListener("touchstart", e => { if (running || scrollY > 0 || e.touches.length > 1 || document.querySelector("dialog[open]")) return; y0 = e.touches[0].clientY; dist = 0; ind.classList.remove("back"); }, { passive: true });
    addEventListener("touchmove", e => {
      if (y0 == null) return;
      dist = Math.max(0, e.touches[0].clientY - y0);
      if (scrollY > 0) { y0 = null; return; }
      const p = Math.min(dist / threshold, 1), eased = Math.min(dist * .5, threshold * .9);
      ind.style.transform = `translateY(${eased - 50}px) rotate(${p * 270}deg)`;
      ind.style.opacity = Math.min(p * 1.4, 1);
      circle.style.strokeDashoffset = 44 - p * 36;
    }, { passive: true });
    addEventListener("touchend", async () => {
      if (y0 == null) return;
      y0 = null;
      ind.classList.add("back");
      if (dist < threshold) { ind.style.transform = "translateY(-60px)"; ind.style.opacity = 0; return; }
      running = true;
      ind.style.transform = "translateY(22px)"; ind.style.opacity = 1;
      ind.classList.add("spin");
      try { await onRefresh(); } finally {
        await wait(250);
        ind.classList.remove("spin");
        ind.style.transform = "translateY(-60px)"; ind.style.opacity = 0;
        running = false;
      }
    });
  }

  // ═════════ 自動の動き ═════════

  // 押した時：沈み方を大きさに合わせる（横長の行は控えめに）＋ 塗りのあるボタンに波紋
  document.addEventListener("pointerdown", e => {
    const t = e.target.closest?.("button, [role='button'], a.btn, a.button, a.open, .m-press, .m-ripple-host");
    if (!t || t.disabled || skip(t)) return;
    const w = t.offsetWidth || 1;
    t.style.setProperty("--m-s", String(Math.max(.955, 1 - Math.min(.045, 7 / w))));
    if (off()) return;
    const s = cs(t);
    const filled = t.classList.contains("m-ripple-host") || (s.backgroundColor && !/rgba\(0, 0, 0, 0\)|transparent/.test(s.backgroundColor) && t.offsetHeight >= 28 && t.offsetHeight <= 120);
    if (!filled || t.tagName === "A" && !t.classList.contains("btn")) return;
    if (s.position === "static") t.style.position = "relative";
    let box = t.querySelector(":scope > .m-ripple-box");
    if (!box) { box = document.createElement("span"); box.className = "m-ripple-box"; box.setAttribute("aria-hidden", "true"); t.appendChild(box); }
    const r = t.getBoundingClientRect(), size = Math.max(r.width, r.height) * 2.2;
    const d = document.createElement("span");
    d.className = "m-ripple";
    d.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
    box.appendChild(d);
    setTimeout(() => { d.remove(); if (box.isConnected && !box.children.length) box.remove(); }, 650);
  }, { passive: true, capture: true });

  // 折り畳み（details）を滑らかに開け閉め
  document.addEventListener("click", e => {
    const sum = e.target.closest?.("summary");
    if (!sum || off() || e.target.closest("a, button, input, select, textarea")) return;
    const d = sum.parentElement;
    if (!d || d.tagName !== "DETAILS" || d.dataset.mAnim === "off" || skip(d)) return;
    e.preventDefault();
    if (d._mAnim) d._mAnim.cancel();
    const start = d.offsetHeight, closing = d.open;
    if (!closing) d.open = true;
    const end = closing ? sum.offsetHeight + (parseFloat(cs(d).paddingTop) || 0) + (parseFloat(cs(d).paddingBottom) || 0) + (parseFloat(cs(d).borderTopWidth) || 0) * 2 : d.offsetHeight;
    d.style.overflow = "hidden";
    const a = anim(d, [{ height: start + "px" }, { height: end + "px" }], { duration: closing ? 240 : 320 });
    if (!a) { if (closing) d.open = false; d.style.overflow = ""; return; }
    d._mAnim = a;
    if (!closing) [...d.children].filter(c => c !== sum).forEach((c, i) => anim(c, [{ opacity: 0, transform: "translateY(-4px)" }, { opacity: 1, transform: "none" }], { duration: 260, delay: 40 + i * 25, fill: "backwards" }));
    a.onfinish = () => { if (closing) d.open = false; d.style.overflow = ""; d._mAnim = null; d.dispatchEvent(new Event("toggle")); };
    a.oncancel = () => { d.style.overflow = ""; };
  });

  // 間違えた欄が揺れる（フォームの入力チェックに引っかかったとき）
  let lastInvalid = 0;
  document.addEventListener("invalid", e => { if (Date.now() - lastInvalid < 300) return; lastInvalid = Date.now(); shake(e.target); }, true);

  // チェックボックス・ラジオが弾む ／ ♥・★のボタンが粒を散らす
  document.addEventListener("change", e => {
    const t = e.target;
    if (off() || !t || skip(t) || !/^(checkbox|radio)$/.test(t.type)) return;
    const vis = t.offsetWidth > 4 ? t : (t.nextElementSibling && t.nextElementSibling.offsetWidth ? t.nextElementSibling : null);
    if (vis && !ownMotion(vis)) anim(vis, [{ scale: 1 }, { scale: .82 }, { scale: 1.12 }, { scale: 1 }], { duration: 380, easing: SPRING });
  }, true);
  const LIKE = /[♥❤♡★☆⭐💖💗💛🤍]|いいね|お気に入り/;
  document.addEventListener("click", e => {
    const b = e.target.closest?.("button, [role='button']");
    if (!b || off() || skip(b)) return;
    const txt = (b.textContent || "").trim();
    if (txt.length > 14 || !(LIKE.test(txt) || /(^|[-_\s])(like|fav|favorite|star|heart)([-_\s]|$)/i.test(b.className))) return;
    const state = x => x.getAttribute("aria-pressed") + "|" + x.className + "|" + (x.textContent || "").trim();
    const before = state(b), px = e.clientX, py = e.clientY;
    setTimeout(() => {
      let x = b;
      if (!x.isConnected) { x = document.elementFromPoint(px, py)?.closest?.("button, [role='button']"); if (!x || !LIKE.test(x.textContent || "")) return; }
      const nowOn = x.getAttribute("aria-pressed") === "true" || /(^|\s)(on|active|liked|is-on|selected|faved)(\s|$)/.test(x.className) || /[♥❤★⭐💖💗💛]/.test(x.textContent || "");
      if (state(x) !== before && nowOn) burst(x);
    }, 60);
  }, true);

  // コピーしたら ✓（navigator.clipboard を使うアプリすべて）
  let lastPress = null;
  document.addEventListener("pointerdown", e => { lastPress = e.target.closest?.("button, [role='button'], a") || null; }, true);
  try {
    const cb = navigator.clipboard;
    if (cb && cb.writeText && !cb._mWrapped) {
      const orig = cb.writeText.bind(cb);
      cb.writeText = function (...a) { const near = lastPress; const p = orig(...a); Promise.resolve(p).then(() => { if (near && near.isConnected && !off()) copied(near); }).catch(() => {}); return p; };
      cb._mWrapped = 1;
    }
  } catch {}

  // 残りの文字数（maxlength のある欄にフォーカスしている間）
  let counter, cTarget;
  const showCount = el => {
    const max = el.maxLength;
    if (!(max > 0 && max <= 100000) || /^(number|password|email|date|time|tel|url)$/.test(el.type) || skip(el)) return hideCount();
    const left = max - el.value.length;
    if (max > 300 && left > 50) return hideCount();
    if (!counter) { counter = document.createElement("div"); counter.className = "m-count"; counter.setAttribute("aria-hidden", "true"); document.body.appendChild(counter); }
    const host = el.closest("dialog[open]") || document.body; if (counter.parentNode !== host) host.appendChild(counter);
    counter.textContent = "残り" + left;
    counter.classList.toggle("low", left <= Math.max(1, Math.min(10, Math.floor(max / 4))));
    // ページの中に置く（iPhoneでキーボードが出て画面がずれても欄についていく）
    if (!counter._probe) { counter._probe = document.createElement("span"); counter._probe.setAttribute("aria-hidden", "true"); counter._probe.style.cssText = "position:absolute;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none"; }
    if (counter._probe.parentNode !== host) host.appendChild(counter._probe);
    const o = counter._probe.getBoundingClientRect(), r = el.getBoundingClientRect();
    counter.style.left = Math.max(4, r.right - o.left - counter.offsetWidth - 6) + "px";
    counter.style.top = r.bottom - o.top - counter.offsetHeight - 6 + "px";
    counter.classList.add("in"); cTarget = el;
  };
  const hideCount = () => { counter?.classList.remove("in"); cTarget = null; };
  document.addEventListener("focusin", e => { if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) showCount(e.target); });
  document.addEventListener("input", e => { if (e.target === cTarget || /^(INPUT|TEXTAREA)$/.test(e.target.tagName) && document.activeElement === e.target) showCount(e.target); }, true);
  document.addEventListener("focusout", hideCount);
  addEventListener("scroll", () => { if (cTarget) showCount(cTarget); }, { passive: true, capture: true });
  window.visualViewport?.addEventListener("resize", () => { if (cTarget) showCount(cTarget); });
  addEventListener("resize", () => { if (cTarget) showCount(cTarget); });

  // ヘッダーに影（スクロールしたら）
  let headers = [];
  const findHeaders = () => { headers = [...document.querySelectorAll("header, .header, .topbar, .appbar, .top-bar, .navbar")].filter(h => { if (skip(h)) return false; const s = cs(h); return (s.position === "sticky" || s.position === "fixed") && parseFloat(s.top || "0") <= 1 && h.getBoundingClientRect().top <= 2; }); };
  let sTick = false;
  addEventListener("scroll", () => {
    if (sTick) return; sTick = true;
    requestAnimationFrame(() => { sTick = false; const on = scrollY > 6; headers.forEach(h => h.classList.toggle("m-scrolled", on && h.isConnected)); });
  }, { passive: true });

  // ダークモードへの切り替えを滑らかに
  const themeAnim = () => { if (off()) return; const h = document.documentElement; h.classList.add("m-theme"); clearTimeout(h._mT); h._mT = setTimeout(() => h.classList.remove("m-theme"), 520); };
  matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", themeAnim);

  // 画像がぼかしからくっきり（読み込みに少し時間がかかった画像だけ）
  const imgSeen = new WeakSet();
  function watchImg(img) {
    if (imgSeen.has(img) || skip(img)) return; imgSeen.add(img);
    if (img.complete && img.naturalWidth) return;
    const t0 = performance.now();
    img.addEventListener("load", () => {
      if (off() || performance.now() - t0 < 90 || img.offsetWidth < 60 || ownMotion(img)) return;
      anim(img, [{ filter: "blur(14px)", opacity: .35 }, { filter: "blur(0)", opacity: 1 }], { duration: 520 });
    }, { once: true });
  }

  // 「読み込み中…」「考えています…」の文字が光る
  const LOADING = /(読み?込|取得|考え|生成|処理|送信|保存|解析|分析|文字起こし|翻訳|検索|準備|作成|探し|待っ|変換|計算|確認|集計|アップロード|ダウンロード|更新|整理|要約|loading|processing)/i;
  const isLoadingText = t => t.length <= 40 && LOADING.test(t) && /(中|ています|でいます|てます|しています|ing)\s*(…|\.\.\.|・・・|‥)?\s*$/i.test(t);
  function markLoading(el) {
    if (!isEl(el) || skip(el) || el.children.length > 1) return;
    const t = (el.textContent || "").trim();
    const on = isLoadingText(t);
    if (el.tagName === "BUTTON") { el.classList.toggle("m-auto-busy", on && el.disabled); if (on) el.classList.remove("m-wait"); return; }
    if (on && !el.classList.contains("m-shimmer-text")) { try { el.style.setProperty("--m-c", cs(el).color); } catch {} el.classList.add("m-shimmer-text"); }
    else if (!on && el.classList.contains("m-shimmer-text")) el.classList.remove("m-shimmer-text");
  }
  // 押したボタンが、そのまま待ち状態（押せない状態）になったら中で円を回す。押せるように戻ったら消す
  let lastTap = null, lastTapAt = 0;
  document.addEventListener("click", e => {
    const b = e.target?.closest?.("button"); if (!b) return;
    const at = lastTapAt = performance.now(); lastTap = b;
    // 押せない状態にならないボタンでも、すぐに「保存しました」などの知らせが出たらチェック／×
    setTimeout(() => {
      if (b._mWaitAt || (b._mWaited || 0) >= at || b._mApi || b.disabled || skip(b) || /m-busy|m-done|m-fail|m-wait/.test(b.className)) return;
      const said = recentText.filter(x => x.t >= at && x.toast && !b.contains(x.el)).map(x => x.s);
      if (said.some(x => NG_TEXT.test(x))) flashResult(b, false);
      else if (said.some(x => OK_TEXT.test(x))) flashResult(b, true);
    }, 700);
  }, true);
  // 最近画面に出た文字（押したあとに「保存しました」「できませんでした」が出たかを見る）
  const recentText = [];
  const TOASTY = /toast|snack|msg|err|status|notice|alert|flash/i;
  function toastish(el) {
    for (let i = 0; el && i < 4; i++, el = el.parentElement) {
      if (el === document.body) return false;
      if (el.matches?.("[role=status],[role=alert],[aria-live]") || TOASTY.test((el.id || "") + " " + (typeof el.className === "string" ? el.className : ""))) return true;
      try { const p = cs(el).position; if (p === "fixed" || p === "sticky") return true; } catch {}
    }
    return false;
  }
  function noteText(str, el) {
    str = (str || "").trim(); if (!str || str.length > 200) return;
    const now = performance.now(); recentText.push({ t: now, s: str, el, toast: str.length <= 80 && toastish(el) });
    while (recentText.length > 40 || (recentText[0] && now - recentText[0].t > 30000)) recentText.shift();
  }
  const OK_TEXT = /(ました|^完了|[✓✔]\s*$|^[✓✔])/;
  const NG_TEXT = /(できませんでした|失敗|エラー|ませんでした|いけません|ないため|違います|足りません)/;
  async function flashResult(btn, ok) {
    if (off() || !btn.isConnected || btn.offsetWidth < 44 || /m-busy|m-done|m-fail/.test(btn.className)) return;
    try { btn.style.setProperty("--m-c", cs(btn).color); } catch {}
    btn.style.minWidth = btn.offsetWidth + "px";
    if (!ok) shake(btn);
    btn.classList.add(ok ? "m-done" : "m-fail");
    const box = document.createElement("span"); box.innerHTML = ok ? ICON.ok : ICON.error;
    const ic = box.firstChild; ic.classList.add("m-btn-icon"); btn.appendChild(ic);
    await wait(ok ? 750 : 650);
    ic.remove(); btn.classList.remove("m-done", "m-fail"); btn.style.minWidth = "";
  }
  function afterWait(btn) {
    const since = btn._mWaitAt; btn._mWaitAt = 0; if (since) btn._mWaited = performance.now();
    if (!since || btn._mApi) return;
    setTimeout(() => {
      const said = recentText.filter(x => x.t >= since - 50).map(x => x.s);
      if (said.some(x => NG_TEXT.test(x))) flashResult(btn, false);
      else if (said.some(x => OK_TEXT.test(x))) flashResult(btn, true);
    }, 220);
  }
  function autoWait(btn) {
    if (!btn.disabled) { clearTimeout(btn._mw); btn.classList.remove("m-wait"); afterWait(btn); return; }
    if (btn._mApi || btn !== lastTap || performance.now() - lastTapAt > 800 || off() || skip(btn) || btn.offsetWidth < 44) return;
    clearTimeout(btn._mw); btn._mWaitAt = performance.now();
    btn._mw = setTimeout(() => {
      if (!btn.disabled || !btn.isConnected || /m-busy|m-done|m-fail|m-auto-busy/.test(btn.className)) return;
      try { btn.style.setProperty("--m-c", cs(btn).color); } catch {}
      btn.classList.add("m-wait");
      btn._mw = setTimeout(() => btn.classList.remove("m-wait"), 20000);
    }, 250);
  }
  // 足された中身から「…中」「…しています」の文字だけを探す（数が多くても軽いように文字だけを見る）
  function scanLoading(root) {
    if (!root.querySelectorAll) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n, seen = 0;
    while ((n = w.nextNode()) && seen++ < 3000) {
      const t = n.nodeValue; if (!t || t.length > 60) continue;
      const el = n.parentElement; if (!el || el === root || el.children.length) continue;
      if (isLoadingText(t.trim()) || el.classList.contains("m-shimmer-text")) markLoading(el);
    }
  }
  const DONE = /(しました|完了|済み|できました|入れました|残しました|送りました|✓|✔)\s*$/;

  // 数字が変わったら縦に回る（よく変わるタイマーなどは止める）
  const NUM = /^[\s¥$€£+\-−]*[\d０-９][\d０-９,.:／/\s]*\s*(%|％|円|件|回|冊|人|個|日|時間|分|秒|kg|km|g|m|点|位|本|枚|杯|歩|kcal|h|min)?\s*$/;
  const numState = new WeakMap();
  function numChanged(el, oldText) {
    if (off() || skip(el) || el.children.length) return;
    const t = (el.textContent || "").trim(); if (!t || t === oldText || t.length > 16 || !NUM.test(t) || !NUM.test(oldText || "")) return;
    const now = Date.now(), st = numState.get(el) || { n: 0, t: 0, quiet: 0 };
    if (now < st.quiet) return;
    st.n = now - st.t < 5000 ? st.n + 1 : 1; st.t = now; numState.set(el, st);
    if (st.n >= 3) { st.quiet = now + 15000; return; }
    if (ownMotion(el)) return;
    const up = parseFloat(t.replace(/[^\d.\-]/g, "")) >= parseFloat(oldText.replace(/[^\d.\-]/g, ""));
    if (cs(el).display === "inline") anim(el, [{ opacity: 0, filter: "blur(3px)" }, { opacity: 1, filter: "blur(0)" }], { duration: 300 });
    else anim(el, [{ translate: `0 ${up ? 40 : -40}%`, opacity: 0 }, { translate: "0 0", opacity: 1 }], { duration: 320, easing: SPRING });
  }

  // バッジがぽんと出る
  const BADGE = /(^|[-_\s])(badge|unread|count-badge|notif-count|dot)([-_\s]|$)/;
  const badgePop = el => { if (!off() && !ownMotion(el) && el.offsetWidth && el.offsetWidth < 60) anim(el, [{ scale: 0 }, { scale: 1.3, offset: .7 }, { scale: 1 }], { duration: 480, easing: SPRING }); };

  // 間違えた欄に「エラー」の印がついたら揺れる
  const ERRCLS = /(^|[-_\s])(error|invalid|is-invalid|has-error|ng|bad|wrong)([-_\s]|$)/;

  // タブの印が滑る（「選ばれている」印が兄弟の間で移ったとき）
  const ACTIVE = /(^|\s)(on|active|selected|sel|current|is-active|is-selected|now|cur|checked)(\s|$)/;
  const isTabLike = el => /^(BUTTON|A|LI|LABEL|DIV|SPAN)$/.test(el.tagName) && el.parentElement && el.parentElement.children.length >= 2 && el.parentElement.children.length <= 9;
  function tabSlide(from, to) {
    if (off() || skip(to)) return;
    const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
    if (!a.width || !b.width || Math.abs(a.top - b.top) > 40) return;
    const bar = to.closest("nav") || to.parentElement;
    const br = bar.getBoundingClientRect(), atBottom = br.bottom > innerHeight - 4 && br.top > innerHeight * .6;
    const g = document.createElement("div"); g.className = "m-tabbar-ghost";
    let c = cs(to).color; g.style.setProperty("--m-c", c);
    const w0 = Math.min(a.width * .5, 36), w1 = Math.min(b.width * .5, 36);
    const y = atBottom ? b.top + 1 : b.bottom - 3;
    g.style.cssText += `left:0;top:${y}px;height:3px;width:${w1}px`;
    (to.closest("dialog[open]") || document.body).appendChild(g);
    const x0 = a.left + a.width / 2 - w1 / 2, x1 = b.left + b.width / 2 - w1 / 2;
    const k = anim(g, [{ transform: `translateX(${x0}px) scaleX(${w0 / w1})`, opacity: .9 }, { transform: `translateX(${x1}px) scaleX(1.4)`, opacity: 1, offset: .7 }, { transform: `translateX(${x1}px) scaleX(1)`, opacity: 0 }], { duration: 520 });
    if (k) k.onfinish = () => g.remove(); else g.remove();
    const icon = to.querySelector("span, i, svg, img");
    if (icon && !ownMotion(icon)) anim(icon, [{ scale: 1 }, { scale: .8 }, { scale: 1.15 }, { scale: 1 }], { duration: 420, easing: SPRING });
  }

  // 出てきたもの（ダイアログ・シート・画面・小さな窓）に合った出方をつける
  const OVERLAY = /(^|[-_\s])(modal|sheet|overlay|dialog|popup|popover|drawer|backdrop|mask|lightbox|bottomsheet|bottom-sheet|menu|dropdown)([-_\s]|$)/i;
  const SHOWCLS = /(^|\s)(show|open|opened|visible|is-open|is-visible|shown|in|active|on)(\s|$)/;
  const HIDECLS = /(^|\s)(hidden|hide|d-none|is-hidden|closed|none|off|invisible)(\s|$)/;
  const appeared = new WeakMap();
  function appear(el) {
    if (off() || skip(el) || !visible(el)) return;
    const now = Date.now(); if (now - (appeared.get(el) || 0) < 400) return; appeared.set(el, now);
    if (ownMotion(el)) return;
    const s = cs(el), r = el.getBoundingClientRect(), W = innerWidth, H = innerHeight;
    let modal = false; try { modal = el.tagName === "DIALOG" && el.matches(":modal"); } catch {}
    const fixed = s.position === "fixed" || modal;
    const cover = fixed && r.width >= W * .9 && r.height >= H * .85;
    if (cover) {
      // 画面全体を覆うもの＝背景。中の箱にも出方をつける
      const panel = el.tagName === "DIALOG" && !(r.height >= H * .98 && s.backgroundColor === "rgba(0, 0, 0, 0)") ? el : [...el.children].find(c => { const q = c.getBoundingClientRect(); return q.width && q.height && (q.width < W * .98 || q.height < H * .95); });
      if (panel !== el) anim(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 220 });
      if (panel && !ownMotion(panel)) panelIn(panel);
      return;
    }
    if (fixed || OVERLAY.test(el.className) || el.tagName === "DIALOG") return panelIn(el);
    if (r.width >= W * .5 && r.height >= 120) return enter(el, { y: 8, stagger: false });
    if (r.height > 0 && r.height < 400) anim(el, [{ opacity: 0, translate: "0 -3px" }, { opacity: 1, translate: "0 0" }], { duration: 220 });
  }
  function panelIn(p) {
    const r = p.getBoundingClientRect(), H = innerHeight;
    const sheet = r.bottom >= H - 2 && r.height < H * .97 && r.top > 0; // 下に付いている＝下からのシート
    if (sheet) anim(p, [{ translate: `0 ${Math.round(r.height + 20)}px` }, { translate: "0 0" }], { duration: 440, easing: "cubic-bezier(.2,.9,.25,1.04)" });
    else if (r.top < 4 && r.height < H * .4) anim(p, [{ translate: `0 -${Math.round(r.bottom + 10)}px`, opacity: .4 }, { translate: "0 0", opacity: 1 }], { duration: 380, easing: SPRING });
    else anim(p, [{ scale: .92, opacity: 0 }, { scale: 1.015, opacity: 1, offset: .65 }, { scale: 1, opacity: 1 }], { duration: 360 });
  }

  // 新しく入った一覧・行
  const listSeen = new WeakMap();
  function listAdded(parent, added, removed) {
    if (off() || skip(parent)) return;
    const els = added.filter(n => isEl(n) && !/^(SCRIPT|STYLE|TEMPLATE|LINK|META|BR|OPTION)$/.test(n.tagName) && !n.classList.contains("m-ripple-box") && !String(n.className).startsWith("m-"));
    if (!els.length) return;
    const now = Date.now();
    // 最初に一覧が埋まったとき（空 or 「読み込み中」1つ → たくさん）
    if (els.length >= 2 && removed <= 1) {
      if (now - (listSeen.get(parent) || 0) < 600) return; listSeen.set(parent, now);
      if (cs(els[0]).display === "inline") return;
      els.slice(0, 24).forEach((c, i) => { if (!ownMotion(c)) anim(c, c.tagName === "TR" ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, translate: "0 10px" }, { opacity: 1, translate: "0 0" }], { duration: 440, delay: Math.min(i * 32, 520), fill: "backwards" }); });
      return;
    }
    // 1〜2行だけ足されたとき（新しいメッセージ・新しい記録）
    if (els.length <= 2 && removed === 0 && parent.children.length > els.length) {
      els.forEach(c => { if (cs(c).display === "inline" || ownMotion(c)) return; const s = cs(c); if (s.position === "fixed" || s.position === "absolute") return appear(c);
        anim(c, c.tagName === "TR" ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, translate: "0 8px", scale: .985 }, { opacity: 1, translate: "0 0", scale: 1 }], { duration: 380 }); });
    }
  }

  // popover（showPopover）で出てきたもの
  document.addEventListener("toggle", e => { const t = e.target; if (isEl(t) && t.hasAttribute?.("popover") && e.newState === "open") appear(t); }, true);

  // ── 変化を見張る ──
  let queue = [], scheduled = false;
  function flush() {
    scheduled = false;
    const recs = queue; queue = [];
    if (recs.length > 400) return; // 一度に大量に変わったとき（重い画面）は何もしない
    const textChanged = new Map();
    let budget = 300;
    for (const m of recs) {
      const t = m.target;
      if (m.type === "attributes") {
        if (!isEl(t) || skip(t)) continue;
        const a = m.attributeName, ov = m.oldValue || "";
        if (a === "open") { if (t.tagName === "DIALOG" && t.hasAttribute("open") && m.oldValue === null) appear(t); continue; }
        if (a === "hidden") { if (!t.hasAttribute("hidden")) appear(t); continue; }
        if (a === "style") { if (/display:\s*none|visibility:\s*hidden/.test(ov) && !/display:\s*none|visibility:\s*hidden/.test(t.getAttribute("style") || "")) appear(t); continue; }
        if (a === "aria-invalid") { if (t.getAttribute("aria-invalid") === "true") shake(t); continue; }
        if (a === "aria-selected" || a === "aria-pressed" || a === "aria-current") {
          const on = v => v && v !== "false";
          if (on(t.getAttribute(a)) && !on(ov) && isTabLike(t)) { const prev = [...t.parentElement.children].find(s => s !== t && s._mWasOn); if (prev) tabSlide(prev, t); }
          continue;
        }
        if (a === "class") {
          const nv = t.getAttribute("class") || "";
          if (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) && ERRCLS.test(nv) && !ERRCLS.test(ov)) shake(t);
          if ((HIDECLS.test(ov) && !HIDECLS.test(nv)) || (SHOWCLS.test(nv) && !SHOWCLS.test(ov) && OVERLAY.test(nv))) appear(t);
          if (ACTIVE.test(nv) && !ACTIVE.test(ov) && isTabLike(t)) {
            const sib = recs.find(r => r.type === "attributes" && r.attributeName === "class" && r.target !== t && r.target.parentElement === t.parentElement && ACTIVE.test(r.oldValue || "") && !ACTIVE.test(r.target.getAttribute("class") || ""));
            if (sib) tabSlide(sib.target, t);
          }
          if (BADGE.test(nv) && !BADGE.test(ov)) badgePop(t);
          if (/^BUTTON$/.test(t.tagName)) markLoading(t);
        }
        if (a === "disabled" && t.tagName === "BUTTON") { markLoading(t); autoWait(t); }
      } else if (m.type === "childList") {
        const p = t;
        const parentEl = isEl(p) ? p : p.parentElement;
        const addedEls = [...m.addedNodes];
        const onlyText = addedEls.every(n => n.nodeType === 3) && [...m.removedNodes].every(n => n.nodeType === 3);
        if (onlyText && isEl(parentEl)) {
          if (!textChanged.has(parentEl)) textChanged.set(parentEl, [...m.removedNodes].map(n => n.textContent).join(""));
          continue;
        }
        if (isEl(parentEl)) listAdded(parentEl, addedEls, [...m.removedNodes].filter(isEl).length);
        for (const n of addedEls) {
          if (!isEl(n) || skip(n)) continue;
          if (n.tagName === "IMG") watchImg(n); else if (budget > 0) n.querySelectorAll?.("img").forEach(watchImg);
          if (n.tagName === "DIALOG" && n.open) appear(n);
          else if (n.parentElement === document.body && cs(n).position === "fixed") appear(n);
          if (typeof n.className === "string" && BADGE.test(n.className)) badgePop(n);
          if (budget-- > 0) { markLoading(n); scanLoading(n); }
        }
      } else if (m.type === "characterData") {
        const el = t.parentElement; if (el && !textChanged.has(el)) textChanged.set(el, m.oldValue || "");
      }
    }
    textChanged.forEach((old, el) => {
      if (skip(el)) return;
      markLoading(el);
      if (el.tagName === "BUTTON" && isLoadingText(old.trim()) && DONE.test((el.textContent || "").trim())) pop(el);
      numChanged(el, old.trim());
      if (BADGE.test(el.className || "")) badgePop(el);
    });
    // タブ用：いま「選ばれている」ものを覚えておく（aria-selected の移り先を見つけるため）
    document.querySelectorAll("[aria-selected='true'], [aria-pressed='true'], [aria-current]").forEach(x => { x._mWasOn = true; });
  }
  const mo = new MutationObserver(list => {
    if (document.documentElement.dataset.motion === "off") return;
    for (const m of list) {
      // 自分（Motion）の部品の変化は数えない
      const t = m.target;
      if (m.type === "characterData") noteText(t.data, t.parentElement);
      else if (m.type === "childList") for (const n of m.addedNodes) if (n.nodeType === 3 || (isEl(n) && !/(^|\s)m-/.test(n.className || ""))) noteText(n.textContent, isEl(n) ? n : t);
      if (isEl(t) && typeof t.className === "string" && /(^|\s)m-(ripple|toast|burst|confetti|count|copied|tabbar|ptr|dots|wave)/.test(t.className)) continue;
      if (m.type === "attributes" && m.attributeName === "style" && !(m.oldValue || "").includes("display") && !(m.oldValue || "").includes("visibility")) continue;
      queue.push(m);
    }
    if (!scheduled && queue.length) { scheduled = true; requestAnimationFrame(flush); }
  });

  function start() {
    if (start.done) return; start.done = true;
    mo.observe(document.documentElement, { subtree: true, childList: true, characterData: true, characterDataOldValue: true, attributes: true, attributeOldValue: true,
      attributeFilter: ["class", "hidden", "style", "open", "aria-invalid", "aria-selected", "aria-pressed", "aria-current", "disabled", "data-theme"] });
    new MutationObserver(themeAnim).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-color-scheme"] });
    document.querySelectorAll("img").forEach(watchImg);
    document.querySelectorAll("[aria-selected='true'], [aria-pressed='true'], [aria-current]").forEach(x => { x._mWasOn = true; });
    findHeaders(); setTimeout(findHeaders, 1500);
    document.querySelectorAll("p, span, div, small, li").forEach((x, i) => { if (i < 400 && !x.children.length) markLoading(x); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();

  window.Motion = { version: 2, toast, busy, shake, pop, skeleton, rise, enter, bump, roll, countUp, badges, burst, confetti, check, thinking, typewriter, copied, wave, dropzone, ring, longPress, swipeRow, pullToRefresh, wait, get reduce() { return off(); } };
})();

/* ═════════ もっと：動画の一覧にあった動き（アプリから呼ぶ部品） ═════════ */
(() => {
  const M = window.Motion; if (!M || M.more) return;
  const off = () => M.reduce;
  const OUT = "cubic-bezier(.22,1,.36,1)", SPRING = "cubic-bezier(.34,1.56,.64,1)";
  const anim = (el, kf, o) => { try { return el.animate(kf, { easing: OUT, ...o }); } catch { return null; } };
  const cs = el => getComputedStyle(el);
  const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const sleep = ms => new Promise(r => setTimeout(r, off() ? 0 : ms));

  // ── アイコンの動き（Tiny Motions）：Motion.icon("menu") で svg を作り、ボタンに .on を付け外しする ──
  const I = {
    menu: '<g class="t"><path d="M4 7h16"/></g><g class="m"><path d="M4 12h16"/></g><g class="b"><path d="M4 17h16"/></g>',
    play: '<g class="a"><path d="M8 5.5v13l10.5-6.5z" class="f"/></g><g class="b"><path d="M8 5.5v13M16 5.5v13"/></g>',
    bell: '<g class="sw"><path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/></g><circle class="dot" cx="18" cy="5.5" r="3"/>',
    trash: '<g class="lid"><path d="M4 7h16M9.5 7V4.5h5V7"/></g><path d="M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5"/>',
    lock: '<g class="sh"><path d="M8 11V8a4 4 0 0 1 8 0v3"/></g><rect x="5.5" y="11" width="13" height="9.5" rx="2"/><circle cx="12" cy="15.7" r="1.2" class="f"/>',
    save: '<path class="bk" d="M7 3.5h10v17l-5-4-5 4z"/>',
    download: '<g class="ar"><path d="M12 4v11M7.5 10.5L12 15l4.5-4.5"/></g><path class="ck" d="M7 13.5l3.2 3.2L17.5 9.5"/><path d="M5 20h14"/>',
    refresh: '<g class="rt"><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.5 4v4h-4"/></g>',
    theme: '<g class="sun"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></g><g class="moon"><path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z" class="f"/></g>',
    pin: '<ellipse class="sh" cx="12" cy="21" rx="3.5" ry="1"/><g class="p"><path d="M12 20s-6-5.6-6-10.5a6 6 0 0 1 12 0C18 14.4 12 20 12 20z" class="f"/><circle cx="12" cy="9.5" r="2.2" fill="#fff" stroke="none"/></g>',
    volume: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><g class="wv"><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></g><g class="x"><path d="M16 9.5l5 5M21 9.5l-5 5"/></g>',
    send: '<g class="pl"><path d="M21 3.5L10.5 14M21 3.5l-6.5 17-4-6.5-6.5-4z"/></g>',
    wifi: '<path class="w3" d="M2.5 9a14 14 0 0 1 19 0"/><path class="w2" d="M5.5 12.5a9.5 9.5 0 0 1 13 0"/><path class="w1" d="M8.7 15.8a5 5 0 0 1 6.6 0"/><circle cx="12" cy="19" r="1.3" class="f"/>',
    battery: '<rect x="3" y="7" width="16" height="10" rx="2.2"/><path d="M21.5 10.5v3"/><rect class="lv" x="5" y="9" width="12" height="6" rx="1" stroke="none"/><path class="bt" d="M12 8.5l-2.5 4h3l-1.5 3" stroke="#fff"/>',
    shutter: '<circle cx="12" cy="12" r="9.5"/><circle class="in" cx="12" cy="12" r="6.5" stroke="none"/>',
    cart: '<g class="c"><path d="M3 4h2.5l2 11h10.5l2-7.5H7"/><circle cx="9" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/></g>',
    chevron: '<g class="cv"><path d="M6.5 9.5L12 15l5.5-5.5"/></g>',
    heart: '<path class="ht" d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20z"/>',
    star: '<path class="st" d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/><path class="sl" d="M4 20L20 4"/>',
    copy: '<g class="cp"><rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/></g><path class="ck" d="M6 12.5l4 4 8-8.5"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    plus: '<g class="pz"><path d="M12 5v14M5 12h14"/></g>',
  };
  function icon(name, { size = 24, label } = {}) {
    return `<svg class="m-i m-i-${name}" viewBox="0 0 24 24" width="${size}" height="${size}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${I[name] || ""}</svg>`;
  }
  // 一度だけ動かす（.go を付けて外す）
  function kick(el, cls = "go", ms = 900) { if (!el || off()) return; el.classList.remove(cls); void el.getBoundingClientRect(); el.classList.add(cls); clearTimeout(el._mk); el._mk = setTimeout(() => el.classList.remove(cls), ms); }

  // ── パスワードの強さ ──
  function passwordStrength(input, box) {
    if (!input || !box) return;
    box.classList.add("m-pw"); box.innerHTML = '<div class="m-pw-bars"><i></i><i></i><i></i><i></i></div><span></span>';
    const L = ["", "弱い", "まあまあ", "よい", "強い"];
    const upd = () => {
      const v = input.value; let s = 0;
      if (v.length >= 8) s++; if (v.length >= 12) s++; if (/[A-Z]/.test(v) && /[a-z]/.test(v)) s++; if (/\d/.test(v) && /[^\w]/.test(v)) s++;
      if (v && !s) s = 1;
      box.dataset.s = v ? s : 0; box.lastChild.textContent = v ? L[s] : "";
    };
    input.addEventListener("input", upd); upd();
  }
  // ── パスワード表示切替（目のアイコン） ──
  function passwordToggle(input) {
    if (!input || input._mEye) return; input._mEye = 1;
    const wrap = h("span", "m-pw-wrap"); input.parentNode.insertBefore(wrap, input); wrap.appendChild(input);
    const b = h("button", "m-eye", icon("eye")); b.type = "button"; b.setAttribute("aria-label", "パスワードを表示");
    wrap.appendChild(b);
    b.onclick = () => { const show = input.type === "password"; input.type = show ? "text" : "password"; b.classList.toggle("on", show); b.setAttribute("aria-label", show ? "パスワードを隠す" : "パスワードを表示"); };
    b.classList.add("on"); // 隠している間は斜線
  }
  // ── 検索欄が伸びる（虫眼鏡を押すと横に広がる） ──
  function searchExpand(wrap, { onInput, placeholder = "検索" } = {}) {
    if (!wrap) return;
    wrap.classList.add("m-sx");
    wrap.innerHTML = `<input type="search" placeholder="${placeholder}" aria-label="${placeholder}"><button type="button" aria-label="${placeholder}">${icon("search")}</button>`;
    const inp = wrap.firstChild, btn = wrap.lastChild;
    btn.onclick = () => { const open = !wrap.classList.contains("open"); wrap.classList.toggle("open", open); if (open) setTimeout(() => inp.focus(), 120); else { inp.value = ""; onInput?.(""); } };
    inp.oninput = () => onInput?.(inp.value);
    return inp;
  }
  // ── スワイプで確定（誤操作を防ぐ） ──
  function slideConfirm(el, onDone, { label = "スライドで確定" } = {}) {
    if (!el) return;
    el.classList.add("m-slide"); el.innerHTML = `<span class="m-slide-t">${label}</span><span class="m-slide-k">${icon("chevron")}</span>`;
    const k = el.lastChild; let x0 = null, x = 0, max = 0, done = false;
    const set = (v, a) => { k.style.transition = a ? "transform 320ms " + SPRING : "none"; k.style.transform = `translateX(${v}px)`; el.style.setProperty("--p", max ? v / max : 0); };
    k.addEventListener("pointerdown", e => { if (done) return; x0 = e.clientX - x; max = el.clientWidth - k.offsetWidth - 8; k.setPointerCapture(e.pointerId); });
    k.addEventListener("pointermove", e => { if (x0 == null) return; x = Math.max(0, Math.min(max, e.clientX - x0)); set(x); });
    const up = () => { if (x0 == null) return; x0 = null; if (x >= max * .9) { done = true; set(max, true); el.classList.add("done"); M.pop(el); onDone?.(); } else { x = 0; set(0, true); } };
    k.addEventListener("pointerup", up); k.addEventListener("pointercancel", up);
    return { reset() { done = false; x = 0; el.classList.remove("done"); set(0, true); } };
  }
  // ── 送信アニメ（紙飛行機が飛んでいく） ──
  async function sendFly(btn) {
    if (!btn || off()) return;
    const r = btn.getBoundingClientRect(), p = h("div", "m-fly", icon("send", { size: 22 }));
    p.style.left = r.left + r.width / 2 - 11 + "px"; p.style.top = r.top + r.height / 2 - 11 + "px"; p.style.color = cs(btn).color;
    document.body.appendChild(p);
    const a = anim(p, [{ transform: "translate(0,0) rotate(0) scale(1)", opacity: 1 }, { transform: "translate(-8px,6px) rotate(-8deg) scale(.95)", opacity: 1, offset: .2 }, { transform: `translate(${innerWidth}px,-${r.top + 60}px) rotate(18deg) scale(.6)`, opacity: 0 }], { duration: 760, easing: "cubic-bezier(.5,0,.75,0)" });
    await (a ? a.finished.catch(() => {}) : sleep(0)); p.remove();
  }
  // ── 完了した項目に順にチェック ──
  async function checkList(items, { step = 220 } = {}) {
    for (const it of items) { it.classList.add("m-done-item"); await sleep(step); }
  }
  // ── ボタンが丸く縮んでくるくる（ローディングボタン） ──
  function shrinkBusy(btn) {
    if (!btn) return { done: async () => {}, fail: async () => {} };
    const w = btn.offsetWidth, hgt = btn.offsetHeight, old = btn.style.cssText;
    try { btn.style.setProperty("--m-c", cs(btn).color); } catch {}
    btn.style.width = w + "px"; btn.disabled = true; void btn.offsetWidth;
    btn.classList.add("m-shrink"); btn.style.width = hgt + "px"; btn.style.borderRadius = hgt + "px";
    const end = async ok => { btn.classList.remove("m-shrink"); btn.classList.add(ok ? "m-done" : "m-fail"); btn.insertAdjacentHTML("beforeend", `<svg class="m-btn-icon" viewBox="0 0 24 24"><path d="${ok ? "M5 12.5l4.5 4.5L19 7.5" : "M7 7l10 10M17 7L7 17"}"/></svg>`);
      await sleep(700); btn.style.width = w + "px"; await sleep(260); btn.querySelector(".m-btn-icon")?.remove(); btn.classList.remove("m-done", "m-fail"); btn.style.cssText = old; btn.disabled = false; if (!ok) M.shake(btn); };
    return { done: () => end(true), fail: () => end(false) };
  }
  // ── 「Pay」→「✓ 完了」に変わるボタン ──
  async function doneButton(btn, label = "完了") {
    if (!btn) return; const old = btn.innerHTML, w = btn.offsetWidth;
    btn.style.minWidth = w + "px"; btn.classList.add("m-paid");
    btn.innerHTML = `<span class="m-paid-in"></span>`;
    btn.querySelector(".m-paid-in").innerHTML = `<svg class="m-i m-i-ok" viewBox="0 0 24 24" width="18" height="18"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>${label}`;
    M.pop(btn); await sleep(1600); btn.classList.remove("m-paid"); btn.innerHTML = old; btn.style.minWidth = "";
  }
  // ── 星の評価（順にぽんと点く） ──
  function rating(el, { value = 0, max = 5, onChange } = {}) {
    if (!el) return; el.classList.add("m-rate"); el.innerHTML = Array.from({ length: max }, (_, i) => `<button type="button" aria-label="${i + 1}">${icon("star")}</button>`).join("");
    const set = (v, anim2) => { [...el.children].forEach((b, i) => { const on = i < v; if (on && !b.classList.contains("on") && anim2 && !off()) setTimeout(() => anim(b, [{ scale: .6 }, { scale: 1.3 }, { scale: 1 }], { duration: 380, easing: SPRING }), i * 60); b.classList.toggle("on", on); }); };
    [...el.children].forEach((b, i) => b.onclick = () => { value = i + 1; set(value, true); onChange?.(value); });
    set(value, false);
  }
  // ── つまみの上に値の吹き出し ──
  function rangeBubble(input) {
    if (!input || input._mBub) return; input._mBub = 1;
    const wrap = h("span", "m-range"); input.parentNode.insertBefore(wrap, input); wrap.appendChild(input);
    const b = h("span", "m-range-b"); wrap.appendChild(b);
    const upd = () => { const mn = +input.min || 0, mx = +input.max || 100, p = (input.value - mn) / (mx - mn); b.textContent = input.value; b.style.left = `calc(${p * 100}% + ${(0.5 - p) * 22}px)`; };
    input.addEventListener("input", upd); input.addEventListener("pointerdown", () => wrap.classList.add("on")); ["pointerup", "blur", "change"].forEach(e => input.addEventListener(e, () => setTimeout(() => wrap.classList.remove("on"), 600)));
    upd();
  }
  // ── 値をなめらかに動かす（初期値に戻す、など） ──
  function tween(input, to, ms = 500) {
    if (!input) return; const from = +input.value; if (off()) { input.value = to; input.dispatchEvent(new Event("input", { bubbles: true })); return; }
    const t0 = performance.now(); const step = t => { const p = Math.min((t - t0) / ms, 1), e = 1 - Math.pow(1 - p, 3); input.value = from + (to - from) * e; input.dispatchEvent(new Event("input", { bubbles: true })); if (p < 1) requestAnimationFrame(step); }; requestAnimationFrame(step);
  }
  // ── ワンタイムコード（1マスずつ） ──
  function otp(el, { n = 6, onComplete } = {}) {
    if (!el) return; el.classList.add("m-otp");
    el.innerHTML = Array.from({ length: n }, (_, i) => `<input inputmode="numeric" maxlength="1" aria-label="${i + 1}けた目" autocomplete="${i ? "off" : "one-time-code"}">`).join("");
    const ins = [...el.children];
    ins.forEach((inp, i) => {
      inp.addEventListener("input", () => {
        const v = inp.value.replace(/\D/g, "");
        if (v.length > 1) { v.split("").slice(0, n - i).forEach((c, j) => { ins[i + j].value = c; ins[i + j].classList.add("on"); }); ins[Math.min(n - 1, i + v.length)].focus(); }
        else { inp.value = v; inp.classList.toggle("on", !!v); if (v) { anim(inp, [{ scale: .85 }, { scale: 1.08 }, { scale: 1 }], { duration: 260, easing: SPRING }); ins[i + 1]?.focus(); } }
        const code = ins.map(x => x.value).join(""); if (code.length === n) onComplete?.(code);
      });
      inp.addEventListener("keydown", e => { if (e.key === "Backspace" && !inp.value) ins[i - 1]?.focus(); });
    });
    return { clear() { ins.forEach(x => { x.value = ""; x.classList.remove("on"); }); ins[0].focus(); }, wrong() { M.shake(el); el.classList.add("ng"); setTimeout(() => el.classList.remove("ng"), 700); } };
  }
  // ── 顔認証のスキャン（線が上下に走る） ──
  function scan(el, ms = 1800) {
    if (!el) return Promise.resolve(); if (cs(el).position === "static") el.style.position = "relative";
    const s = h("div", "m-scan", "<i></i>"); el.appendChild(s);
    return sleep(ms).then(() => s.remove());
  }
  // ── 起動のロゴ（ふわっと拡大して消える） ──
  function splash({ icon: ic = "", name = "", bg, color, ms = 900 } = {}) {
    if (off() || sessionStorage.getItem("m-splash")) return Promise.resolve();
    sessionStorage.setItem("m-splash", "1");
    const s = h("div", "m-splash", `<div class="m-splash-in">${ic ? `<div class="m-splash-ic">${ic}</div>` : ""}${name ? `<b>${name}</b>` : ""}</div>`);
    if (bg) s.style.background = bg; if (color) s.style.color = color;
    document.body.appendChild(s);
    return sleep(ms).then(() => { s.classList.add("out"); return sleep(520); }).then(() => s.remove());
  }
  // ── カルーセル（ウォークスルー・お客様の声）＋伸び縮みする点 ──
  function carousel(el, { auto = 0 } = {}) {
    if (!el) return; el.classList.add("m-car");
    const track = h("div", "m-car-t"); while (el.firstChild) track.appendChild(el.firstChild); el.appendChild(track);
    const slides = [...track.children]; const dots = h("div", "m-dots-ind", slides.map(() => "<i></i>").join("")); el.appendChild(dots);
    const upd = () => { const p = track.scrollLeft / Math.max(1, track.clientWidth); [...dots.children].forEach((d, i) => { const k = Math.max(0, 1 - Math.abs(p - i)); d.style.width = 7 + k * 15 + "px"; d.style.opacity = .35 + k * .65; }); };
    track.addEventListener("scroll", () => requestAnimationFrame(upd), { passive: true }); upd();
    const go = i => track.scrollTo({ left: i * track.clientWidth, behavior: off() ? "auto" : "smooth" });
    [...dots.children].forEach((d, i) => d.onclick = () => go(i));
    if (auto) setInterval(() => { if (document.hidden) return; const i = Math.round(track.scrollLeft / track.clientWidth); go((i + 1) % slides.length); }, auto);
    return { go, next: () => go(Math.min(slides.length - 1, Math.round(track.scrollLeft / track.clientWidth) + 1)) };
  }
  // ── コーチマーク（初回だけスポットライトで指す） ──
  function coach(target, text, { key, onClose } = {}) {
    if (!target) return; if (key && localStorage.getItem("m-coach-" + key)) return; if (key) localStorage.setItem("m-coach-" + key, "1");
    target.scrollIntoView({ block: "center", behavior: off() ? "auto" : "smooth" });
    setTimeout(() => {
      const r = target.getBoundingClientRect(), pad = 8;
      const o = h("div", "m-coach"); o.style.setProperty("--x", r.left + r.width / 2 + "px"); o.style.setProperty("--y", r.top + r.height / 2 + "px"); o.style.setProperty("--r", Math.max(r.width, r.height) / 2 + pad + "px");
      const tip = h("div", "m-coach-tip"); tip.textContent = text; const ok = h("button", "", "わかった"); ok.type = "button"; tip.appendChild(ok);
      tip.style.top = (r.bottom + 18 < innerHeight - 120 ? r.bottom + 18 : Math.max(12, r.top - 110)) + "px";
      o.appendChild(tip); document.body.appendChild(o);
      const close = () => { o.classList.add("out"); setTimeout(() => o.remove(), 280); onClose?.(); };
      o.onclick = close;
    }, 350);
  }
  // ── お知らせの帯（画面の上に出る帯） ──
  function notice(text, { tone = "info", ms = 0, action, onAction } = {}) {
    const b = h("div", `m-notice ${tone}`); b.innerHTML = `<span></span>${action ? `<button type="button"></button>` : ""}<button type="button" class="x" aria-label="閉じる">×</button>`;
    b.firstChild.textContent = text; if (action) b.children[1].textContent = action;
    document.body.appendChild(b); requestAnimationFrame(() => requestAnimationFrame(() => b.classList.add("in")));
    const close = () => { b.classList.remove("in"); setTimeout(() => b.remove(), 320); };
    b.querySelector(".x").onclick = close; if (action) b.children[1].onclick = () => { onAction?.(); close(); };
    if (ms) setTimeout(close, ms); return close;
  }
  // ── 重なった通知のまとめ（押すと開く） ──
  function stack(el) { if (!el) return; el.classList.add("m-stack"); el.onclick = () => el.classList.toggle("open"); }
  // ── まとめて既読（点が順に消える） ──
  async function readAll(list) { for (const d of list.querySelectorAll(".m-unread")) { d.classList.add("read"); await sleep(70); } }
  // ── その場所へ飛んで光らせる ──
  function highlight(el, { scroll = true } = {}) {
    if (!el) return; if (scroll) el.scrollIntoView({ block: "center", behavior: off() ? "auto" : "smooth" });
    setTimeout(() => { el.classList.remove("m-flash"); void el.offsetWidth; el.classList.add("m-flash"); setTimeout(() => el.classList.remove("m-flash"), 1700); }, scroll ? 380 : 0);
  }
  // ── 動く配達状況（進み具合の上を印が進む） ──
  function track(el, pct, { icon: ic = "🚗", label } = {}) {
    if (!el) return; if (!el.classList.contains("m-track")) { el.classList.add("m-track"); el.innerHTML = '<div class="m-track-l"><i></i></div><span class="m-track-k"></span><small></small>'; }
    el.querySelector(".m-track-k").textContent = ic; el.style.setProperty("--p", Math.max(0, Math.min(100, pct)) / 100); el.querySelector("small").textContent = label || "";
  }
  // ── 一覧をしぼる（合わないものが縮んで消える） ──
  function filter(list, test) {
    if (!list) return 0; let n = 0;
    [...list.children].forEach(c => { const show = test(c); if (show) n++; const was = !c.classList.contains("m-out"); if (show === was) return;
      if (show) { c.classList.remove("m-out"); c.style.display = ""; anim(c, [{ opacity: 0, scale: .97 }, { opacity: 1, scale: 1 }], { duration: 220 }); }
      else { c.classList.add("m-out"); const a = anim(c, [{ opacity: 1 }, { opacity: 0, scale: .97 }], { duration: 160 }); const fin = () => { if (c.classList.contains("m-out")) c.style.display = "none"; }; if (a) a.onfinish = fin; else fin(); } });
    return n;
  }
  // ── 並べ替え・入れ替えをなめらかに（FLIP） ──
  function flip(container, mutate, except) {
    if (!container) { mutate?.(); return; }
    const kids = [...container.children], first = new Map(kids.map(k => [k, k.getBoundingClientRect()]));
    mutate?.();
    if (off()) return;
    [...container.children].forEach(k => { if (k === except) return; const a = first.get(k); if (!a) return anim(k, [{ opacity: 0, scale: .96 }, { opacity: 1, scale: 1 }], { duration: 260 }); const b = k.getBoundingClientRect(); const dx = a.left - b.left, dy = a.top - b.top; if (dx || dy) anim(k, [{ translate: `${dx}px ${dy}px` }, { translate: "0 0" }], { duration: 380, easing: "cubic-bezier(.2,.8,.2,1)" }); });
  }
  // ── つかんで順番を入れ替える（ハンドル：.m-handle） ──
  function sortable(list, { onSort } = {}) {
    if (!list || list._mSort) return; list._mSort = 1; list.classList.add("m-sortable");
    list.addEventListener("pointerdown", e => {
      const hd = e.target.closest(".m-handle"); if (!hd || !list.contains(hd)) return;
      const item = [...list.children].find(c => c.contains(hd)); if (!item) return;
      e.preventDefault(); item.classList.add("m-grab"); try { hd.setPointerCapture(e.pointerId); } catch {}
      let y0 = e.clientY;
      const move = ev => {
        const off0 = ev.clientY - y0; item.style.translate = `0 ${off0}px`;
        const r = item.getBoundingClientRect(), mid = r.top + r.height / 2, nat = r.top - off0;
        for (const s of list.children) {
          if (s === item) continue; const q = s.getBoundingClientRect();
          if (mid > q.top && mid < q.bottom) {
            const below = q.top > nat;
            flip(list, () => list.insertBefore(item, below ? s.nextSibling : s), item);
            const nat2 = item.getBoundingClientRect().top - off0; y0 += nat2 - nat; item.style.translate = `0 ${ev.clientY - y0}px`;
            break;
          }
        }
      };
      const up = () => { hd.removeEventListener("pointermove", move); item.classList.remove("m-grab"); const t = item.style.translate || "0 0"; item.style.translate = ""; anim(item, [{ translate: t }, { translate: "0 0" }], { duration: 220 }); onSort?.([...list.children]); };
      hd.addEventListener("pointermove", move); hd.addEventListener("pointerup", up, { once: true }); hd.addEventListener("pointercancel", up, { once: true });
    });
  }
  // ── 消えるときに縮んで消す（札・行を外す） ──
  function remove(el) {
    if (!el) return Promise.resolve(); if (off()) { el.remove(); return Promise.resolve(); }
    const r = el.getBoundingClientRect(), s = cs(el); el.style.overflow = "hidden";
    const a = anim(el, [{ opacity: 1, scale: 1, height: r.height + "px", marginTop: s.marginTop, marginBottom: s.marginBottom, paddingTop: s.paddingTop, paddingBottom: s.paddingBottom },
      { opacity: 0, scale: .9, height: (s.display.includes("inline") || s.display === "flex" && el.parentElement && cs(el.parentElement).flexDirection === "row") ? r.height + "px" : "0px", marginTop: "0px", marginBottom: "0px", paddingTop: "0px", paddingBottom: "0px" }], { duration: 260 });
    return new Promise(res => { const f = () => { el.remove(); res(); }; if (a) a.onfinish = f; else f(); });
  }
  // ── 合ったことばに印（ハイライトが走る） ──
  function mark(el, q) {
    if (!el || !q) return; const t = el.textContent, i = t.toLowerCase().indexOf(q.toLowerCase()); if (i < 0) return;
    el.innerHTML = ""; el.append(t.slice(0, i)); const m = h("mark", "m-mark"); m.textContent = t.slice(i, i + q.length); el.append(m, t.slice(i + q.length));
  }
  // ── 小さな部品から全画面へ広がる（全画面の検索など） ──
  function expandFrom(src, panel) {
    if (!src || !panel) return; const a = src.getBoundingClientRect(); panel.classList.remove("hidden"); panel.hidden = false; const b = panel.getBoundingClientRect();
    if (off()) return; anim(panel, [{ clipPath: `inset(${a.top - b.top}px ${b.right - a.right}px ${b.bottom - a.bottom}px ${a.left - b.left}px round 12px)` }, { clipPath: "inset(0 0 0 0 round 0)" }], { duration: 420, easing: "cubic-bezier(.2,.8,.2,1)" });
  }
  // ── ある箱から別の箱へ形を変えてつなぐ（モーフ） ──
  function morph(from, to) {
    if (!from || !to || off()) return; const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
    anim(to, [{ translate: `${a.left - b.left}px ${a.top - b.top}px`, scale: `${a.width / b.width} ${a.height / b.height}`, transformOrigin: "0 0", opacity: .6, borderRadius: cs(from).borderRadius }, { translate: "0 0", scale: "1 1", transformOrigin: "0 0", opacity: 1 }], { duration: 480, easing: "cubic-bezier(.2,.8,.2,1)" });
  }
  // ── 商品などが飛んでカートに入る ──
  function flyTo(from, to, { content } = {}) {
    if (!from || !to || off()) return Promise.resolve();
    const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), f = h("div", "m-flyto", content || "");
    if (!content) f.style.background = "var(--m-accent)";
    f.style.left = a.left + a.width / 2 - 14 + "px"; f.style.top = a.top + a.height / 2 - 14 + "px"; document.body.appendChild(f);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    const k = anim(f, [{ translate: "0 0", scale: 1, opacity: 1 }, { translate: `${dx * .5}px ${dy * .5 - 80}px`, scale: .8, opacity: 1, offset: .5 }, { translate: `${dx}px ${dy}px`, scale: .3, opacity: .4 }], { duration: 700, easing: "cubic-bezier(.4,0,.6,1)" });
    return new Promise(res => { const fin = () => { f.remove(); anim(to, [{ scale: 1 }, { scale: 1.25 }, { scale: 1 }], { duration: 360, easing: SPRING }); res(); }; if (k) k.onfinish = fin; else fin(); });
  }
  // ── 自動保存の表示 ──
  function autosave(el) {
    if (!el) return { saving() {}, saved() {} }; el.classList.add("m-autosave");
    return { saving() { el.className = "m-autosave saving"; el.textContent = "保存中…"; }, saved(t = "保存しました") { el.className = "m-autosave saved"; el.innerHTML = `<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`; el.append(t); clearTimeout(el._t); el._t = setTimeout(() => el.classList.add("fade"), 2200); } };
  }
  // ── スクロールで現れる（フェードアップ・左右から・見出し先行） ──
  let io;
  function reveal(root = document) {
    const els = root.querySelectorAll(".m-reveal, .m-from-left, .m-from-right, .m-marker, .m-grow, .m-draw-line, .m-zoom, .m-arrow");
    if (off() || !("IntersectionObserver" in window)) { els.forEach(e => e.classList.add("m-in")); return; }
    io = io || new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { (e.target._mKids || [e.target]).forEach(k => k.classList.add("m-in")); e.target._mKids = null; io.unobserve(e.target); } }), { threshold: .2 });
    els.forEach(e => {
      if (e.classList.contains("m-in")) return;
      // 切り抜いて隠すもの（左右から出す）は見えている面積がないので、親が見えたかで判断する
      const host = /\bm-from-(left|right)\b/.test(e.className) && e.parentElement ? e.parentElement : null;
      if (host) { (host._mKids = host._mKids || []).push(e); io.observe(host); } else io.observe(e);
    });
  }
  // ── パララックス（data-m-parallax="0.3"：背景だけ遅れる） ──
  const pars = new Set();
  function parallax(el, k = .3) { if (!el || off()) return; el.dataset.mParallax = k; pars.add(el); parTick(); }
  let pt = false; function parTick() { if (pt) return; pt = true; requestAnimationFrame(() => { pt = false; pars.forEach(el => { if (!el.isConnected) return pars.delete(el); const r = el.parentElement.getBoundingClientRect(); el.style.translate = `0 ${(r.top + r.height / 2 - innerHeight / 2) * -(+el.dataset.mParallax)}px`; }); }); }
  addEventListener("scroll", parTick, { passive: true });
  // ── 見出しを1字ずつ下から ──
  function split(el, { step = 40 } = {}) {
    if (!el) return; const t = el.textContent; el.setAttribute("aria-label", t); el.innerHTML = [...t].map((c, i) => `<span class="m-ch" aria-hidden="true" style="animation-delay:${i * step}ms">${c === " " ? "&nbsp;" : c.replace(/[<&]/g, x => x === "<" ? "&lt;" : "&amp;")}</span>`).join("");
  }
  // ── 読んだ割合のバー（画面の一番上） ──
  function readBar() {
    const b = h("div", "m-readbar"); document.body.appendChild(b);
    const upd = () => { const max = document.documentElement.scrollHeight - innerHeight; b.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`; };
    addEventListener("scroll", () => requestAnimationFrame(upd), { passive: true }); upd(); return b;
  }
  // ── 色の帯で画面をつなぐ（ページ遷移） ──
  function wipe(between, { color } = {}) {
    if (off()) { between?.(); return Promise.resolve(); }
    const w = h("div", "m-wipe"); if (color) w.style.background = color; document.body.appendChild(w);
    const a = anim(w, [{ transform: "translateX(-100%)" }, { transform: "translateX(0)" }], { duration: 340, easing: "cubic-bezier(.7,0,.3,1)", fill: "forwards" });
    return new Promise(res => { const mid = async () => { await between?.(); const b = anim(w, [{ transform: "translateX(0)" }, { transform: "translateX(100%)" }], { duration: 380, easing: "cubic-bezier(.7,0,.3,1)", fill: "forwards" }); const fin = () => { w.remove(); res(); }; if (b) b.onfinish = fin; else fin(); }; if (a) a.onfinish = mid; else mid(); });
  }
  // ── 話している箱以外を薄くする（スポットライト） ──
  function spotlight(el) { const p = el?.parentElement; if (!p) return; p.classList.add("m-spot"); [...p.children].forEach(c => c.classList.toggle("m-spot-on", c === el)); }
  // ── ズームして寄る ──
  function zoom(el, { scale = 1.6, ms = 700 } = {}) { if (!el || off()) return; anim(el, [{ scale: 1 }, { scale }, { scale }, { scale: 1 }], { duration: ms * 3, easing: "cubic-bezier(.4,0,.2,1)" }); }
  // ── 画面が一瞬光る（シャッター） ──
  function flash() { if (off()) return; const f = h("div", "m-flashscreen"); document.body.appendChild(f); setTimeout(() => f.remove(), 400); }
  // ── ズームインのグラフなど：棒グラフを下から順に伸ばす ──
  function bars(el, values, { max } = {}) {
    if (!el) return; const mx = max || Math.max(...values, 1); el.classList.add("m-bars");
    el.innerHTML = values.map((v, i) => `<i style="--h:${(v / mx) * 100}%;animation-delay:${i * 90}ms"></i>`).join("");
  }

  Object.assign(M, { more: 1, icon, icons: Object.keys(I), kick, passwordStrength, passwordToggle, searchExpand, slideConfirm, sendFly, checkList, shrinkBusy, doneButton, rating, rangeBubble, tween, otp, scan, splash, carousel, coach, notice, stack, readAll, highlight, track, filter, flip, sortable, remove, mark, expandFrom, morph, flyTo, autosave, reveal, parallax, split, readBar, wipe, spotlight, zoom, flash, bars });
  const go = () => { reveal(); document.querySelectorAll("[data-m-parallax]").forEach(e => parallax(e, +e.dataset.mParallax)); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
})();
