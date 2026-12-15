/* taka-lab 部品マップ（動く図）
   掲示板（index.html）の真ん中に出す図です。lab.html と同じ中身。
   ・真ん中の T ＝ taka-lab
   ・3つの枝 ＝ study（勉強）／ claude-code（Claude Code を使いこなす）／ jarvis（自分専用アシスタント）
   ・枝の先の丸 ＝ 部品（Anthropic が公開している部品 19 個）、まわりの点 ＝ 部品の中のファイル 1つ
   ・線の上を流れる光 ＝ 飾りの動き（動きを減らす設定の時は止まります）
   中身は 2026-11-28 時点。部品を増やしたら PARTS に1行足します。 */
(function () {
const $ = (id) => document.getElementById(id);
const SVGNS = "http://www.w3.org/2000/svg";
const el = (tag, attrs = {}, parent) => {
  const n = document.createElementNS(SVGNS, tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(n);
  return n;
};
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
let tip = null;
function showTip(e, html) {
  if (!tip) { tip = document.createElement("div"); tip.className = "tip"; document.body.appendChild(tip); }
  tip.innerHTML = html; tip.style.display = "block";
  const x = Math.min(e.clientX + 14, window.innerWidth - tip.offsetWidth - 8);
  const y = Math.min(e.clientY + 14, window.innerHeight - tip.offsetHeight - 8);
  tip.style.left = x + "px"; tip.style.top = y + "px";
}
const hideTip = () => { if (tip) tip.style.display = "none"; };

const GROUPS = {
  study:  { label: "study",       color: "var(--g-study)",  hex: "#338ced", desc: "一級建築士の勉強に使える部品" },
  cc:     { label: "claude-code", color: "var(--g-cc)",     hex: "#e76624", desc: "Claude Code を使いこなす部品" },
  jarvis: { label: "jarvis",      color: "var(--g-jarvis)", hex: "#00a888", desc: "自分専用アシスタントを作る部品" },
};
const PARTS = [
  { g: "study",  name: "learning-output-style",    short: "learning-style", files: 5,  kb: 48,   desc: "学習モード。要所で手を止めて考えさせる" },
  { g: "study",  name: "explanatory-output-style", short: "explanatory-style", files: 5,  kb: 44,   desc: "解説モード。なぜそうなるかを補足" },
  { g: "study",  name: "playground",               files: 10, kb: 80,   desc: "1ファイルで動く図解ページを作る" },
  { g: "study",  name: "pdf-skill",                files: 12, kb: 96,   desc: "PDF の作成・結合・分割・文字抽出" },
  { g: "cc",     name: "skill-creator",            files: 21, kb: 304,  desc: "自分用スキルを作って効き目を測る" },
  { g: "cc",     name: "claude-md-management",     files: 10, kb: 1136, desc: "CLAUDE.md の点検と追記" },
  { g: "cc",     name: "claude-code-setup",        files: 10, kb: 636,  desc: "入れると便利なものを提案" },
  { g: "cc",     name: "hookify",                  files: 25, kb: 176,  desc: "会話から自動ルール（フック）を作る" },
  { g: "cc",     name: "example-plugin",           files: 7,  kb: 60,   desc: "全部入りの見本プラグイン" },
  { g: "cc",     name: "commit-commands",          files: 6,  kb: 48,   desc: "コミット・PR 作成を1コマンドに" },
  { g: "jarvis", name: "agent-sdk-cookbook",       files: 36, kb: 1204, desc: "参謀エージェントの教材（JARVIS の土台）" },
  { g: "jarvis", name: "memory",                   files: 12, kb: 152,  desc: "会話をまたいで覚える仕組み" },
  { g: "jarvis", name: "agent-sdk-python-examples", short: "sdk-python-examples", files: 24, kb: 200,  desc: "Python 版 Agent SDK の短い見本集" },
  { g: "jarvis", name: "minimal-agent-loop",       files: 19, kb: 156,  desc: "API だけの最小エージェント" },
  { g: "jarvis", name: "mcp-builder",              files: 11, kb: 196,  desc: "JARVIS に道具を足す作り方" },
  { g: "jarvis", name: "agent-sdk-dev",            files: 6,  kb: 64,   desc: "Agent SDK アプリの雛形と点検" },
  { g: "jarvis", name: "channels/telegram",        files: 11, kb: 140,  desc: "スマホの Telegram から話しかける" },
  { g: "jarvis", name: "channels/discord",         files: 11, kb: 144,  desc: "スマホの Discord から話しかける" },
  { g: "jarvis", name: "channels/fakechat",        files: 8,  kb: 72,   desc: "ブラウザで試せるチャット画面" },
];
const partTip = (p) => `<b>${esc(p.name)}</b>${esc(p.desc)}<div class="m">${GROUPS[p.g].label} ・ ${p.files} ファイル ・ ${p.kb >= 1000 ? (p.kb / 1024).toFixed(1) + "MB" : p.kb + "KB"}</div>`;

let mapNodes = {};
function drawMap() {
  const wrap = $("map"), svg = $("mapsvg");
  if (!wrap || !svg) return;
  const W = wrap.clientWidth, H = wrap.clientHeight - 16;
  if (W < 50 || H < 50) return;
  svg.innerHTML = ""; svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  mapNodes = {};
  const rand = rng(28);
  const cx = W / 2, cy = H / 2;
  const rx = Math.max(120, W / 2 - 175), ry = H / 2 - 40;

  // うっすら格子
  const grid = el("g", {}, svg);
  for (let x = 0; x < W; x += 40) el("line", { x1: x, y1: 0, x2: x, y2: H, stroke: "#171a20", "stroke-width": 1 }, grid);
  for (let y = 0; y < H; y += 40) el("line", { x1: 0, y1: y, x2: W, y2: y, stroke: "#171a20", "stroke-width": 1 }, grid);

  const edges = el("g", {}, svg), dots = el("g", {}, svg), nodes = el("g", {}, svg), labels = el("g", {}, svg);
  const signals = [];
  let fileCount = 0;

  // 部品を中心のまわりの楕円に並べる（study を上、jarvis を右〜下、claude-code を左）
  const order = ["study", "jarvis", "cc"];
  const slots = PARTS.length + order.length;            // グループの間に1つずつ空きを入れる
  const step = (Math.PI * 2) / slots;
  const nStudy = PARTS.filter((p) => p.g === "study").length;
  let slot = 0;
  const a0 = -Math.PI / 2 - ((nStudy - 1) / 2) * step;

  order.forEach((gk) => {
    const g = GROUPS[gk];
    const parts = PARTS.filter((p) => p.g === gk);
    const angles = parts.map((_, i) => a0 + (slot + i) * step);
    slot += parts.length + 1;
    const am = angles.reduce((a, b) => a + b, 0) / angles.length;
    const hx = cx + Math.cos(am) * rx * 0.42, hy = cy + Math.sin(am) * ry * 0.42;
    el("line", { x1: cx, y1: cy, x2: hx, y2: hy, stroke: g.hex, "stroke-opacity": 0.55, "stroke-width": 1.5 }, edges);
    signals.push({ x1: cx, y1: cy, x2: hx, y2: hy, color: g.hex });

    parts.forEach((p, i) => {
      const a = angles[i];
      const side = Math.abs(Math.cos(a)) > 0.6;         // 左右の端にある部品
      const f = side ? 1 : (i % 2 === 0 ? 1 : 0.8);      // 上下は1つおきに内側へずらしてラベルの重なりを防ぐ
      const px = cx + Math.cos(a) * rx * f, py = cy + Math.sin(a) * ry * f;
      el("line", { x1: hx, y1: hy, x2: px, y2: py, stroke: g.hex, "stroke-opacity": 0.35, "stroke-width": 1 }, edges);
      signals.push({ x1: hx, y1: hy, x2: px, y2: py, color: g.hex });
      // ファイルの点
      const cloud = el("g", { "data-name": p.name }, dots);
      const spread = 8 + Math.sqrt(p.files) * 4.2;
      for (let k = 0; k < p.files; k++) {
        const ra = rand() * Math.PI * 2, rr = 7 + Math.sqrt(rand()) * spread;
        const dx = px + Math.cos(ra) * rr, dy = py + Math.sin(ra) * rr * 0.75;
        el("line", { x1: px, y1: py, x2: dx, y2: dy, stroke: g.hex, "stroke-opacity": 0.14, "stroke-width": 1 }, cloud);
        el("circle", { cx: dx, cy: dy, r: 1.5 + rand() * 2.2, fill: g.hex, "fill-opacity": 0.5 + rand() * 0.45 }, cloud);
        fileCount++;
      }
      const size = 5 + Math.sqrt(p.files) * 1.2;
      const node = el("circle", { cx: px, cy: py, r: size, fill: "#12151a", stroke: g.hex, "stroke-width": 2 }, nodes);
      el("circle", { cx: px, cy: py, r: size * 0.45, fill: g.hex, "pointer-events": "none" }, nodes);
      const hit = el("circle", { cx: px, cy: py, r: size + 12, fill: "transparent" }, nodes);
      hit.addEventListener("mousemove", (e) => { showTip(e, partTip(p)); highlight(p.name); });
      hit.addEventListener("mouseleave", () => { hideTip(); highlight(null); });
      // ラベルは外側（上半分なら上、下半分なら下）に置き、枠からはみ出さないようにする
      const name = p.short || p.name.replace("channels/", "");
      const tw = name.length * 6.7;
      let lab;
      if (side) {
        // 左右の端は横に出す（右側は右へ、左側は左へ）
        const right = Math.cos(a) > 0;
        const lx = right ? Math.min(W - tw - 4, px + spread * 0.8 + 6) : Math.max(tw + 4, px - spread * 0.8 - 6);
        lab = el("text", { x: lx, y: py + 4, "text-anchor": right ? "start" : "end", class: "lbl" }, labels);
      } else {
        const lx = Math.max(tw / 2 + 4, Math.min(W - tw / 2 - 4, px));
        const ly = py < cy ? py - spread * 0.75 - 6 : py + spread * 0.75 + 14;
        lab = el("text", { x: lx, y: Math.max(12, Math.min(H - 4, ly)), "text-anchor": "middle", class: "lbl" }, labels);
      }
      lab.textContent = name;
      mapNodes[p.name] = { cloud, node, lab };
    });
    // グループの節
    el("circle", { cx: hx, cy: hy, r: 12, fill: g.hex, stroke: "#12151a", "stroke-width": 3 }, nodes);
    const tw = (g.label.length + 1) * 6.6 + 14;
    const ty = hy < cy ? hy - 34 : hy + 17;
    el("rect", { x: hx - tw / 2, y: ty, width: tw, height: 17, rx: 3, fill: "#12151a", stroke: g.hex, "stroke-width": 1 }, labels);
    const t = el("text", { x: hx, y: ty + 12, "text-anchor": "middle", class: "tag" }, labels);
    t.textContent = g.label + "/";
  });
  // 中心
  el("circle", { cx, cy, r: 30, fill: "none", stroke: "#e76624", "stroke-opacity": 0.25, "stroke-width": 8 }, nodes);
  el("circle", { cx, cy, r: 20, fill: "#e76624" }, nodes);
  const ct = el("text", { x: cx, y: cy + 5, "text-anchor": "middle", style: "font: 700 14px var(--mono); fill: #1a0d05" }, labels);
  ct.textContent = "T";
  const cl = el("text", { x: cx, y: cy + 44, "text-anchor": "middle", class: "lbl", style: "font-weight:700" }, labels);
  cl.textContent = "TAKA-LAB";

  if ($("map-meta")) $("map-meta").textContent = `部品 ${PARTS.length} ・ 点 ${fileCount}`;

  // 流れる信号（動きを減らす設定のときは出さない）
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const sig = el("g", {}, svg);
    signals.forEach((s, i) => {
      const c = el("circle", { r: 2.4, fill: s.color }, sig);
      const dur = 2.5 + (i % 5) * 0.7;
      el("animate", { attributeName: "cx", from: s.x1, to: s.x2, dur: dur + "s", repeatCount: "indefinite", begin: (i * 0.37) % 3 + "s" }, c);
      el("animate", { attributeName: "cy", from: s.y1, to: s.y2, dur: dur + "s", repeatCount: "indefinite", begin: (i * 0.37) % 3 + "s" }, c);
      el("animate", { attributeName: "opacity", values: "0;1;1;0", dur: dur + "s", repeatCount: "indefinite", begin: (i * 0.37) % 3 + "s" }, c);
    });
  }
}
function highlight(name) {
  for (const k in mapNodes) {
    const on = !name || k === name;
    mapNodes[k].cloud.setAttribute("opacity", on ? 1 : 0.15);
    mapNodes[k].lab.setAttribute("opacity", on ? 1 : 0.3);
  }
}

window.TAKA_MAP = { GROUPS, PARTS, draw: drawMap };
let rt; window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(drawMap, 150); });
})();
