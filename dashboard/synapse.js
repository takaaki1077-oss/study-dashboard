/* 欄どうしのつながり（ニューロン・シナプス）
   掲示板の 6つの欄を「ニューロン」、欄と欄をつなぐ線を「シナプス」に見立てた動きです。
   ・線は欄のすき間を通ります（文字の上には線を引きません）
   ・光が線を流れ、着いた欄がふわっと光ります。流れる順番：
       テスト記録 → 最近の点数 → 分析・ネック → 復習でやること → 次の予習のポイント → テスト記録 …
     その合間に、真ん中の TAKA-LAB MAP から各欄へも光が流れます
   ・欄にマウスを乗せる（スマホは欄の見出しをタップ）と、その欄とつながる線と欄だけが光ります
   ・新しいテスト記録・新しい点数が入った時は、開いた時に一度だけ強く光り、NEW が付きます
   ・スマホ（縦1列の時）は線を出さず、動きを減らす設定の端末では光は流れません */
(function () {
  const PANELS = { score: "a-score", map: "a-map", review: "a-review", neck: "a-neck", log: "a-log", next: "a-next" };
  // [から, へ, 通る点（下の nodes の名前）, 太い線か]
  const LINKS = [
    ["log", "score", ["C", "J1", "A"], true],
    ["score", "neck", ["A", "J1", "E"], true],
    ["neck", "review", ["E", "J1", "J2", "G"], true],
    ["review", "next", ["B", "J2", "D"], true],
    ["next", "log", ["G", "J2", "D"], false],
    ["map", "score", ["F", "J1", "A"], false],
    ["map", "neck", ["F", "J1", "E"], false],
    ["map", "log", ["A", "J1", "C"], false],
    ["map", "review", ["F", "J2", "B"], false],
    ["map", "next", ["F", "J2", "D"], false],
  ];
  const CHAIN = LINKS.filter((l) => l[0] !== "map");
  const SPOKES = LINKS.filter((l) => l[0] === "map");
  const NS = "http://www.w3.org/2000/svg";
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const store = {
    get(k) { try { return localStorage.getItem("taka-lab:" + k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem("taka-lab:" + k, v); } catch (e) {} },
  };
  let board, svg, pan = {}, paths = [], nodeEls = {}, pts = {}, wide = false, focusKey = null, step = 0;

  const mk = (tag, attrs, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    parent.appendChild(n);
    return n;
  };

  function layout() {
    wide = getComputedStyle(svg).display !== "none" && pan.map.getBoundingClientRect().top - pan.neck.getBoundingClientRect().top < 0;
    svg.innerHTML = ""; paths = []; nodeEls = {}; pts = {};
    if (!wide) return;
    const b = board.getBoundingClientRect();
    const r = {};
    for (const k in pan) {
      const x = pan[k].getBoundingClientRect();
      r[k] = { l: x.left - b.left, r: x.right - b.left, t: x.top - b.top, b: x.bottom - b.top };
    }
    const x1 = (r.score.r + r.map.l) / 2, x2 = (r.map.r + r.review.l) / 2, y1 = (r.score.b + r.neck.t) / 2;
    const top = (r.score.t + r.score.b) / 2, bot = (r.neck.t + r.neck.b) / 2;
    const c1 = (r.score.l + r.score.r) / 2, c2 = (r.map.l + r.map.r) / 2, c3 = (r.review.l + r.review.r) / 2;
    pts = { A: [x1, top], B: [x2, top], C: [x1, bot], D: [x2, bot], E: [c1, y1], F: [c2, y1], G: [c3, y1], J1: [x1, y1], J2: [x2, y1] };
    svg.setAttribute("viewBox", `0 0 ${b.width} ${b.height}`);
    const g = mk("g", {}, svg);
    LINKS.forEach((l) => {
      const p = l[2].map((n) => pts[n]);
      const d = "M" + p.map((q) => q.join(",")).join(" L");
      paths.push({ link: l, pts: p, el: mk("path", { d, class: "ln" + (l[3] ? " main" : "") }, g) });
    });
    for (const n in pts) {
      const junction = n[0] === "J";
      nodeEls[n] = mk("circle", { cx: pts[n][0], cy: pts[n][1], r: junction ? 2.5 : 3.6, class: "node" }, svg);
    }
    paint();
  }

  // 欄にマウスを乗せた時：つながる線と欄だけを光らせる
  function paint() {
    const near = new Set();
    paths.forEach((p) => {
      const hit = focusKey && (p.link[0] === focusKey || p.link[1] === focusKey);
      p.el.classList.toggle("on", !!hit);
      p.el.classList.toggle("off", !!focusKey && !hit);
      if (hit) { near.add(p.link[0]); near.add(p.link[1]); }
    });
    // 線を出していない時（スマホ）も、つながる欄は分かるようにする
    if (focusKey && !paths.length) LINKS.forEach((l) => { if (l[0] === focusKey || l[1] === focusKey) { near.add(l[0]); near.add(l[1]); } });
    board.classList.toggle("focus", !!focusKey);
    for (const k in pan) {
      pan[k].classList.toggle("lit", near.has(k));
      pan[k].classList.toggle("dim", !!focusKey && !near.has(k));
    }
  }
  function setFocus(k) { focusKey = k; paint(); }

  function fire(k, strong) {
    const el = pan[k];
    if (!el) return;
    el.classList.remove("fire"); void el.offsetWidth; el.classList.add("fire");
    setTimeout(() => el.classList.remove("fire"), strong ? 1400 : 800);
  }
  function flashNode(n) {
    const c = nodeEls[n];
    if (!c) return;
    c.classList.add("on");
    setTimeout(() => c.classList.remove("on"), 500);
  }

  // 光の粒を線に沿って流す
  function pulse(link) {
    const p = paths.find((x) => x.link === link);
    if (!p) return;
    const seg = [];
    let total = 0;
    for (let i = 1; i < p.pts.length; i++) {
      const [ax, ay] = p.pts[i - 1], [bx, by] = p.pts[i];
      const len = Math.hypot(bx - ax, by - ay);
      seg.push({ ax, ay, bx, by, len }); total += len;
    }
    if (!total) return;
    const dot = mk("circle", { r: link[3] ? 3 : 2.4, class: "pulse" }, svg);
    const glow = mk("circle", { r: 7, class: "pulse", opacity: 0.25 }, svg);
    const dur = Math.max(700, Math.min(1800, total * 2.4));
    const t0 = performance.now();
    flashNode(link[2][0]);
    (function frame(now) {
      if (!dot.isConnected) return;
      const u = Math.min(1, (now - t0) / dur);
      let d = u * total;
      let x = seg[0].ax, y = seg[0].ay;
      for (const s of seg) {
        if (d <= s.len) { x = s.ax + (s.bx - s.ax) * (d / s.len); y = s.ay + (s.by - s.ay) * (d / s.len); break; }
        d -= s.len; x = s.bx; y = s.by;
      }
      for (const c of [dot, glow]) { c.setAttribute("cx", x); c.setAttribute("cy", y); }
      if (u < 1) requestAnimationFrame(frame);
      else { dot.remove(); glow.remove(); flashNode(link[2][link[2].length - 1]); fire(link[1]); }
    })(t0);
  }

  function beat() {
    if (document.hidden || !wide || reduce) return;
    pulse(CHAIN[step % CHAIN.length]);
    if (step % 2 === 1) setTimeout(() => pulse(SPOKES[Math.floor(Math.random() * SPOKES.length)]), 700);
    step++;
  }

  // 新しく入ったもの（テスト記録・点数）を、開いた時に一度だけ強く光らせる
  function markFresh() {
    const B = window.TAKA_BOARD || {};
    const rec = (B.records || [])[0];
    if (rec) {
      const key = rec.date + "|" + rec.name;
      if (store.get("seen-record") !== key) {
        pan.log.classList.add("fresh");
        const nm = document.querySelector("#records details.rec summary .nm");
        if (nm) nm.insertAdjacentHTML("beforeend", '<span class="newtag">NEW</span>');
        store.set("seen-record", key);
        setTimeout(() => pan.log.classList.remove("fresh"), 4200);
      }
    }
    const ex = (B.exams || [])[(B.exams || []).length - 1];
    if (ex) {
      const key = ex.key + "|" + ((B.totals || {})[ex.key] ?? "");
      if (store.get("seen-exam") !== key) {
        pan.score.classList.add("fresh");
        store.set("seen-exam", key);
        setTimeout(() => pan.score.classList.remove("fresh"), 4200);
      }
    }
  }

  function start() {
    board = document.querySelector(".board");
    if (!board) return;
    for (const k in PANELS) pan[k] = board.querySelector("." + PANELS[k]);
    if (Object.values(pan).some((x) => !x)) return;
    svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "syn"); svg.setAttribute("aria-hidden", "true");
    board.appendChild(svg);
    for (const k in pan) {
      pan[k].addEventListener("mouseenter", () => setFocus(k));
      pan[k].addEventListener("mouseleave", () => setFocus(null));
      const ph = pan[k].querySelector(".ph");
      if (ph) ph.addEventListener("click", (e) => { if (e.target.closest("button, a")) return; setFocus(focusKey === k ? null : k); });
    }
    layout();
    markFresh();
    let rt;
    window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(layout, 150); });
    if (!reduce) setInterval(beat, 1900);
  }

  window.TAKA_SYNAPSE = { start, layout };
})();
