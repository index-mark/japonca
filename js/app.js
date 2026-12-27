const K = {};
"a i u e o|ka ki ku ke ko|sa shi su se so|ta chi tsu te to|na ni nu ne no|ha hi fu he ho|ma mi mu me mo|ya yu yo|ra ri ru re ro|wa o2 n|ga gi gu ge go|za ji zu ze zo|da ji zu de do|ba bi bu be bo|pa pi pu pe po"
  .split("|")
  .join(" ")
  .split(" ")
  .forEach(
    (r, i) =>
      (K[
        "あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをんがぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽ"[
          i
        ]
      ] = r),
  );
K["ゔ"] = "vu";
const hira = (s) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96));
const SM = { ゃ: "a", ゅ: "u", ょ: "o" },
  SV = { ぁ: "a", ぃ: "i", ぅ: "u", ぇ: "e", ぉ: "o" },
  MA = { a: "ā", i: "ī", u: "ū", e: "ē", o: "ō" };
const PU = { "。": ".", "、": ",", "！": "!", "？": "?", "＿": "__", "〜": "~", "・": " " };
// tek bir kana parçasını romajiye çevirir
function rom(src) {
  const s = hira(src);
  let o = "",
    dbl = 0,
    cap = 0,
    brk = 0;
  for (let i = 0; i < s.length; i++) {
    let c = s[i],
      n = s[i + 1],
      r;
    if (c == "^") {
      cap = 1;
      continue;
    }
    if (c == "~") {
      brk = 1;
      continue;
    }
    if (c == "-") {
      o += "-";
      brk = 1;
      continue;
    }
    if (c == "!" && n == "は") {
      o += "wa";
      i++;
      continue;
    }
    if (c == "っ") {
      dbl = 1;
      continue;
    }
    if (c == "ー") {
      o = o.replace(/[aiueo]$/, (v) => MA[v]);
      continue;
    }
    if (PU[c]) {
      o += PU[c];
      brk = 1;
      continue;
    }
    r = K[c];
    if (!r) {
      o += c;
      continue;
    }
    if (r == "o2") r = "o";
    if (SM[n]) {
      const b = r.slice(0, -1);
      r = (/^(sh|ch|j)$/.test(b) ? b : b + "y") + SM[n];
      i++;
    } else if (SV[n]) {
      r = ({ fu: "f", te: "t", de: "d", u: "w", vu: "v", chi: "ch", shi: "sh", ji: "j", i: "y" }[r] || r.slice(0, -1)) + SV[n];
      i++;
    }
    if (dbl) {
      r = (r.startsWith("ch") ? "t" : r[0]) + r;
      dbl = 0;
    }
    if (cap) {
      r = r[0].toUpperCase() + r.slice(1);
      cap = 0;
    }
    const l = o.slice(-1).toLowerCase();
    if (!brk && /^[aiueo]/.test(r) && l == "n" && /ん$/.test(s.slice(0, i).replace(/[\^~]/g, ""))) o += "'" + r;
    else if (!brk && /^y/.test(r) && l == "n" && /ん[やゆよ]$/.test(s.slice(0, i + 1))) o += "'" + r;
    else if (!brk && ((r == l && /[aueo]/.test(r)) || (r == "u" && l == "o")))
      o = o.slice(0, -1) + (o.slice(-1) == l ? MA[l] : MA[l].toUpperCase());
    else o += r;
    brk = 0;
  }
  return o;
}
// 0–99.999.999 arası sayı → kana
function numK(n) {
  if (!n) return "ゼロ";
  const d = ["", "いち", "に", "さん", "よん", "ご", "ろく", "なな", "はち", "きゅう"];
  const q = (n) => {
    const a = (n / 1000) | 0,
      b = ((n / 100) | 0) % 10,
      c = ((n / 10) | 0) % 10;
    return (
      (a ? { 1: "せん", 3: "さんぜん", 8: "はっせん" }[a] || d[a] + "せん" : "") +
      (b ? { 1: "ひゃく", 3: "さんびゃく", 6: "ろっぴゃく", 8: "はっぴゃく" }[b] || d[b] + "ひゃく" : "") +
      (c ? (c > 1 ? d[c] : "") + "じゅう" : "") +
      d[n % 10]
    );
  };
  const m = (n / 10000) | 0,
    r = n % 10000;
  return m ? (r || m ? q(m) + "まん" : "") + (r ? "~" + (r >= 1000 && r < 2000 ? "いっ".slice(0, 0) : "") + q(r) : "") : q(n);
}
function timeK(h, m) {
  const H = ["れい", "いち", "に", "さん", "よ", "ご", "ろく", "しち", "はち", "く", "じゅう", "じゅういち", "じゅうに"],
    h12 = h == 12 ? 12 : h % 12,
    o = ["", "いっぷん", "にふん", "さんぷん", "よんぷん", "ごふん", "ろっぷん", "ななふん", "はっぷん", "きゅうふん"],
    t = (m / 10) | 0,
    u = m % 10;
  let M = "";
  if (m == 30) M = "はん";
  else if (m) M = u ? (t ? (t > 1 ? numK(t) : "") + "じゅう" : "") + o[u] : (t > 1 ? numK(t) : "") + "じゅっぷん";
  return (h < 12 ? "ごぜん" : "ごご") + " " + H[h12] + "じ" + (M ? (M == "はん" ? "" : " ") + M : "");
}
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const clean = (s) =>
  s
    .replace(/[\^~\-!]/g, "")
    .replace(/_/g, "")
    .replace(/＿/g, "＿");
// bağlama göre yazımı değişenler; tek kanjilik sözcük kanayla gönderilir (okunuşu şaşmasın)
const saFix = (s, m) =>
  /^[一-鿿]$/.test(s) && !/[はへ]/.test(m)
    ? clean(m).replace(/ /g, "")
    : s
        .replace(/まっすぐいって/g, "まっすぐ行って")
        .replace(/一度いって/g, "一度言って")
        .replace(/^いって(きます|来ます)/, "行ってきます")
        .replace(/^中さん/, "なかさん");
// tek harf: は ve へ ek sanılıp “wa”, “e” okunmasın diye katakanayla söylenir
const kSay = (k) => ({ ヲ: "オ", ヂ: "ジ", ヅ: "ズ" })[(k = k.replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 96)))] || k;
// Japonca işaretleme → {html, ro, say}
function jp(m) {
  let html = [],
    ro = [],
    say = "";
  for (const t of m.split(" ")) {
    let h = "",
      r = "",
      s = "",
      unm = false;
    for (const p of t.match(/\{[^}]*\}|_|[^{}_]+/g) || []) {
      if (p[0] == "{") {
        const c = p.slice(1, -1);
        h += `<b class="p">${c}</b>`;
        r += (r && !/\s$/.test(r) ? " " : "") + '<b class="p">' + ({ は: "wa", へ: "e", を: "o" }[c] || rom(c)) + "</b>";
        s += c;
      } else if (p == "_") {
        r += " ";
      } else {
        const c = clean(p);
        h += c;
        const q = rom(p);
        r += (/<\/b>$/.test(r) && /^[\wāīūēō]/i.test(q) ? " " : "") + q;
        const pu = c.match(/[。、！？]*$/)[0],
          w = pu ? c.slice(0, -pu.length) : c,
          k = SPK[w];
        s += (k || w) + pu;
        unm = !k && /^[ぁ-ん]+$/.test(w);
      }
    }
    html.push(h);
    ro.push(r);
    say += s;
  }
  let R = ro.join(" ").replace(/(^|[.!?]\s+)(<b class="p">)?([a-zāīūēō])/g, (x, a, b = "", c) => a + b + c.toUpperCase());
  if (!/[。！？]/.test(m)) R = ro.join(" ");
  return { html: html.join("<i> </i>"), ro: R, say: saFix(say.replace(/[〜＿]/g, ""), m) };
}
const J = (m, cls = "") => {
  const x = jp(m);
  return `<span class="j ${cls}" lang="ja">${x.html}</span> <span class="ro">${x.ro}</span>`;
};

// 8 ile biten dakikalar はっぷん okunsun diye kanayla yazılır
const minT = (m) =>
  m % 10 == 8 ? ["", "じゅう", "にじゅう", "さんじゅう", "よんじゅう", "ごじゅう"][(m / 10) | 0] + "はっぷん" : m + "分";
const r1 = (n) => Array.from({ length: n }, (_, i) => i + 1).join(", ");
// Çizim denetimi: yol → nokta, hizalama, çizgi çizgi karşılaştırma
const GN = 20,
  hyp = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
function pathPts(d) {
  const t = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g);
  let i = 0,
    c = "",
    x = 0,
    y = 0,
    px,
    py,
    o = [];
  const n = () => +t[i++];
  while (i < t.length) {
    if (/[a-zA-Z]/.test(t[i])) c = t[i++];
    const r = c == c.toLowerCase(),
      X = r ? x : 0,
      Y = r ? y : 0,
      C = c.toUpperCase();
    if (C == "M") {
      x = X + n();
      y = Y + n();
      o.push([x, y]);
      px = x;
      py = y;
      continue;
    }
    let a, b, e, f, g, h;
    if (C == "C") {
      a = X + n();
      b = Y + n();
    } else {
      a = 2 * x - px;
      b = 2 * y - py;
    }
    e = X + n();
    f = Y + n();
    g = X + n();
    h = Y + n();
    for (let k = 1; k <= 12; k++) {
      const s = k / 12,
        u = 1 - s;
      o.push([
        u * u * u * x + 3 * u * u * s * a + 3 * u * s * s * e + s * s * s * g,
        u * u * u * y + 3 * u * u * s * b + 3 * u * s * s * f + s * s * s * h,
      ]);
    }
    px = e;
    py = f;
    x = g;
    y = h;
  }
  return o;
}
const plen = (p) => {
  let l = 0;
  for (let i = 1; i < p.length; i++) l += hyp(p[i], p[i - 1]);
  return l;
};
function resamp(p, n = GN) {
  const L = plen(p);
  if (L < 0.01) return Array.from({ length: n }, () => p[0].slice());
  const st = L / (n - 1),
    o = [p[0].slice()];
  let acc = 0,
    a = p[0];
  for (let i = 1; i < p.length;) {
    const d = hyp(a, p[i]);
    if (acc + d >= st && d > 0) {
      const k = (st - acc) / d;
      a = [a[0] + k * (p[i][0] - a[0]), a[1] + k * (p[i][1] - a[1])];
      o.push(a);
      acc = 0;
    } else {
      acc += d;
      a = p[i++];
    }
  }
  while (o.length < n) o.push(p[p.length - 1].slice());
  return o.slice(0, n);
}
const GR = {};
// bir ya da iki karakterin model çizgileri (ikincisi 109 birim sağda)
const refs = (k) => GR[k] || (GR[k] = [...k].flatMap((c, i) => S[c].map((d) => resamp(pathPts(d).map(([x, y]) => [x + 109 * i, y])))));
const stat = (a) => {
  const p = a.flat(),
    n = p.length,
    x = p.reduce((s, q) => s + q[0], 0) / n,
    y = p.reduce((s, q) => s + q[1], 0) / n;
  return { x, y, r: Math.sqrt(p.reduce((s, q) => s + (q[0] - x) ** 2 + (q[1] - y) ** 2, 0) / n) || 1 };
};
// kalemi nereye ve ne büyüklükte yazdığın önemsiz: konum ve ölçek eşitlenir
function fit(u, r) {
  const a = stat(u),
    b = stat(r),
    k = Math.min(2.5, Math.max(0.5, b.r / a.r));
  return { k: b.r / a.r, s: u.map((p) => p.map(([x, y]) => [(x - a.x) * k + b.x, (y - a.y) * k + b.y])) };
}
const dist = (a, b) => {
  let s = 0;
  for (let i = 0; i < GN; i++) s += hyp(a[i], b[i]);
  return s / GN;
};
const rev = (a) => a.slice().reverse();
function pair(a, b) {
  const L = plen(b),
    f = dist(a, b),
    r = dist(rev(a), b),
    shut = hyp(b[0], b[GN - 1]) < L * 0.25;
  if (L < 15 || (shut && L < 45)) {
    const c = [a, b].map((p) => stat([p]));
    return { d: Math.min(f, r, Math.hypot(c[0].x - c[1].x, c[0].y - c[1].y) + Math.abs(c[0].r - c[1].r)), rv: false };
  }
  return { d: Math.min(f, r), rv: r < f * 0.62 && f > 7 };
}
function match(u, r) {
  const n = u.length,
    m = r.length,
    M = u.map((a) => r.map((b) => pair(a, b)));
  let as = u.map((_, i) => (i < m ? i : -1));
  const cost = (i, j) => (j < 0 ? 45 : M[i][j].d);
  let best = as.reduce((s, j, i) => s + cost(i, j), 0);
  const inorder = n == m && as.every((j, i) => M[i][j].d < 11);
  if (!inorder) {
    const q = [];
    M.forEach((w, i) => w.forEach((v, j) => q.push([v.d, i, j])));
    q.sort((a, b) => a[0] - b[0]);
    const A = Array(n).fill(-1),
      T = {};
    for (const [, i, j] of q)
      if (A[i] < 0 && !T[j]) {
        A[i] = j;
        T[j] = 1;
      }
    for (let z = 0, ch = 1; ch && z < 9; z++) {
      ch = 0;
      for (let i = 0; i < n; i++)
        for (let k = i + 1; k < n; k++)
          if (cost(i, A[k]) + cost(k, A[i]) < cost(i, A[i]) + cost(k, A[k]) - 0.01) {
            [A[i], A[k]] = [A[k], A[i]];
            ch = 1;
          }
    }
    const c = A.reduce((s, j, i) => s + cost(i, j), 0);
    if (c < best - (n == m ? 6 : 0.1)) {
      as = A;
    }
  }
  return as.map((j, i) => ({ j, d: cost(i, j), rv: j >= 0 && M[i][j].rv }));
}
const sc = (d) => Math.max(0, Math.min(100, 100 - (d - 4.5) * 6.5));
function score(u, k) {
  const r = refs(k),
    f = fit(u, r),
    m = match(f.s, r),
    g = m.filter((x) => x.j >= 0);
  const shape = g.length ? g.reduce((s, x) => s + sc(x.d), 0) / g.length : 0,
    worst = Math.max(...g.map((x) => x.d), 0);
  let last = -1,
    ord = 0;
  g.forEach((x) => {
    if (x.j < last) ord = 1;
    last = Math.max(last, x.j);
  });
  const diff = Math.abs(u.length - r.length),
    rv = m.filter((x) => x.rv).length;
  let v = shape - diff * 22 - ord * 15 - rv * (r.length < 3 ? 22 : 13) - (worst > 19 ? 12 : 0);
  return { v: Math.max(0, Math.round(v)), shape, m, ord, rv, n: r.length, k: f.k, fit: f.s };
}
// raw: çizgiler [[x,y]...], k: istenen işaret, pool: karıştırılabilecek işaretler
function grade(raw, k, pool = []) {
  const u = raw.filter((p) => p.length && (plen(p) > 1.5 || raw.length <= refs(k).length)).map((p) => resamp(p));
  if (!u.length) return null;
  const R = score(u, k);
  let alt = null;
  if (R.v < 96)
    for (const c of pool) {
      if (c == k || refs(c).length != u.length || c.length != k.length) continue;
      const q = score(u, c).v;
      if (q >= 70 && q > R.v + 8 && (!alt || q > alt[1])) alt = [c, q];
    }
  const ok = R.v >= 70 && !alt && u.length == R.n,
    miss = [];
  for (let j = 0; j < R.n; j++) if (!R.m.some((x) => x.j == j)) miss.push(j);
  const bad = R.m.map((x) => x.j < 0 || x.d > 12.5 || x.rv);
  const T = [];
  const N = (j) => j + 1 + ". çizgi";
  if (alt) T.push({ alt: alt[0] });
  if (u.length < R.n)
    T.push(`${R.n} çizgi gerekiyor, ${u.length} çizdin.` + (miss.length ? ` Eksik görünen: ${miss.map(N).join(", ")}.` : ""));
  if (u.length > R.n) T.push(`${R.n} çizgi yeterli, ${u.length} çizdin. Kalemi gereksiz yere kaldırmış olabilirsin.`);
  if (R.ord) {
    const s = R.m.filter((x) => x.j >= 0).map((x) => x.j + 1);
    T.push(`Sıra farklı: doğrusu ${r1(R.n)}; sen ${s.join(", ")} diye çizdin.`);
  }
  const rr = R.m.filter((x) => x.rv).map((x) => N(x.j));
  if (rr.length) T.push(`${rr.join(", ")} ters yönde. Öbür uçtan başla.`);
  const sh = R.m.filter((x) => x.j >= 0 && !x.rv && x.d > 12.5).map((x) => N(x.j));
  if (sh.length && !alt) T.push(`${sh.join(", ")}: yeri, boyu ya da eğimi modelden uzak.`);
  return { v: alt ? Math.min(R.v, 55) : R.v, ok, alt, bad, T, ord: R.ord, rv: R.rv };
}

{
  const $ = (s, r = document) => r.querySelector(s),
    $$ = (s, r = document) => [...r.querySelectorAll(s)],
    shuf = (a) => {
      for (let i = a.length; i > 1;) {
        const j = (Math.random() * i--) | 0;
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    };
  const KEY = "ilkdurak1";
  let st = {
    done: {},
    chk: {},
    known: {},
    wr: {},
    act: {},
    err: {},
    lk: {},
    ws: {},
    tr: {},
    qz: {},
    rp: {},
    he: {},
    hb: {},
    hl: {},
    dy: {},
    sp: {},
    ro: true,
  };
  const WK = Object.fromEntries(W.map((w) => [w[5], w]));
  // yazma puanı: [düzey, son puan, toplam, deneme sayısı]; eski kayıtlarda puan ayrıştırılamadığı için sıfırlanır
  const normW = (w) => (!Array.isArray(w) ? null : Array.isArray(w[2]) || w.length < 4 ? [w[0] || 0, 0, 0, 0] : w);
  try {
    Object.assign(st, JSON.parse(localStorage.getItem(KEY) || "{}"));
  } catch (e) {}
  {
    const ob = (x) => x && typeof x == "object" && !Array.isArray(x),
      fin = (...a) => a.every(Number.isFinite);
    for (const k of ["done", "chk", "known", "wr", "act", "err", "lk", "ws", "tr", "qz", "rp", "he", "hb", "hl", "dy", "sp"])
      if (!ob(st[k])) st[k] = {};
    for (const k of ["yz", "me", "hx", "rc", "sv", "rvd"]) if (k in st && !ob(st[k])) delete st[k];
    if (st.me && (typeof st.me.n != "string" || typeof st.me.k != "string")) delete st.me;
    const keep = (o, ok) => {
      for (const k in o) if (!ok(o[k])) delete o[k];
    };
    keep(st.err, (e) => ob(e) && typeof e.a == "string" && "q" in e && fin(e.n, e.s, e.d));
    for (const k in st.err) {
      const e = st.err[k];
      if (typeof e.u != "string") e.u = "";
      if (!fin(e.t)) e.t = 0;
    }
    keep(st.he, (e) => Array.isArray(e) && fin(e[0]));
    keep(st.hl, (x) => ob(x) && fin(x.o, x.n) && ob(x.c) && ob(x.w));
    keep(st.dy, ob);
    if (st.yz) keep(st.yz, (x) => ob(x) && fin(x.b, x.d));
  }
  if (st.me && (st.me.n == "Elif" || (st.me.n == "Sakura" && st.me.k == "さくら"))) delete st.me;
  delete st.slow;
  delete st.vs;
  if (st.rv > 1) st.rv = 0;
  for (const k in st.wr) {
    const w = normW(st.wr[k]);
    if (w) st.wr[k] = w;
    else delete st.wr[k];
  }
  let ref = null,
    nosave = 0,
    tm;
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(st));
    } catch (e) {
      if (!nosave && !window.claude)
        setTimeout(() => toast("Tarayıcı ilerlemeni kaydedemiyor: depolama kapalı ya da dolu. Sayfayı kapatmadan “Yedek indir”e bas."), 0);
      nosave = 1;
    }
    if (ref) {
      clearTimeout(tm);
      tm = setTimeout(() => ref.set(JSON.parse(JSON.stringify(st))).catch(() => {}), 800);
    }
  };
  const paint = () => {
    stamps();
    daily();
    document.body.classList.toggle("noro", !st.ro);
    $("#tro").setAttribute("aria-pressed", !!st.ro);
    document.body.classList.toggle("ng", !!st.ng);
    document.body.classList.toggle("qton", !!st.qt);
    $$(".dqt").forEach((b) => b.setAttribute("aria-pressed", !!st.qt));
    $$(".ngt").forEach((b) => b.setAttribute("aria-pressed", !st.ng));
    let n = 0;
    $$(".map li").forEach((l) => {
      const d = !!st.done[l.dataset.u];
      l.classList.toggle("done", d);
      n += d;
    });
    $("#dn").textContent = n;
    $$(".pr").forEach((z) => {
      let k = 0;
      $$(".act", z).forEach((b) => {
        const d = !!st.act[z.dataset.u + "." + b.dataset.a];
        b.classList.toggle("dn2", d);
        k += d;
      });
      const a = $(".ad", z);
      if (a) a.textContent = k;
    });
    $$(".mp").forEach((m) => {
      const L = ACTS[m.dataset.p],
        k = L.filter((x) => st.act[m.dataset.p + "." + x[0]]).length;
      $$("i", m).forEach((x, i) => x.classList.toggle("f", i < k));
      m.setAttribute("aria-label", k + " / " + L.length + " etkinlik tamam");
    });
    const nx = ST.find((s) => !st.done[s[0]]);
    $("#go").href = "#hiragana";
    $("#go").textContent = "Hiragana ile başla";
    if (n && nx) {
      $("#go").href = "#" + nx[0];
      $("#go").textContent = "Devam et: " + nx[1];
    }
    $$("[data-c]").forEach((c) => (c.checked = !!st.chk[c.dataset.c]));
  };
  const done = (u) => {
    if (!st.done[u]) {
      st.done[u] = 1;
      save();
      paint();
    }
  };
  let tt;
  const toast = (m) => {
    const t = $("#toast");
    t.textContent = m;
    t.hidden = false;
    clearTimeout(tt);
    tt = setTimeout(() => (t.hidden = true), 6000);
  };

  // ---------- Ses: cihazın Japonca sesi. Kyoko varsa hep o kullanılır ----------
  const syn = window.speechSynthesis;
  let voice = null,
    run = 0,
    noV = 0;
  const jaV = () => {
    try {
      return syn ? syn.getVoices().filter((v) => /^ja/i.test(v.lang)) : [];
    } catch (e) {
      return [];
    }
  };
  const rank = (v) =>
    (/kyoko/i.test(v.name) ? 100 : /eddy|flo\b|grandma|grandpa|reed|rocko|sandy|shelley|junior|ralph/i.test(v.name) ? -5 : 1) +
    (/premium|enhanced|geliş|yüksek/i.test(v.name) ? 2 : 0);
  const pick = () => {
    voice = jaV().sort((a, b) => rank(b) - rank(a))[0] || null;
    const n = $("#vname");
    if (n)
      n.textContent = voice
        ? "Ses: " + voice.name.replace(/\s*\(.*/, "") + " (cihazının Japonca sesi)."
        : syn && syn.getVoices().length
          ? "Bu cihazda Japonca ses yok; sesler çalmaz. Cihazının ses ayarlarından Japonca ses indirebilirsin."
          : "";
    return voice;
  };
  const say1 = (t) =>
    new Promise((res) => {
      const u = new SpeechSynthesisUtterance(t);
      u.voice = voice;
      u.lang = "ja-JP";
      u.rate = 0.9;
      let ok = 1;
      const k = setTimeout(() => f(), 4000 + t.length * 450),
        f = () => {
          clearTimeout(k);
          res(ok);
        };
      u.onend = f;
      u.onerror = (e) => {
        ok = /interrupt|cancel/.test(e.error || "") ? 1 : 0;
        f();
      };
      window._u = u;
      syn.speak(u);
    });
  async function one(t) {
    if (!pick()) {
      if (!noV) toast("Bu cihazda Japonca ses bulunamadı. Cihazının ses ayarlarından Japonca ses (örneğin Kyoko) indirip sayfayı yenile.");
      noV = 1;
      return 0;
    }
    return say1(t);
  }
  const hush = () => {
    run++;
    if (syn && (syn.speaking || syn.pending)) syn.cancel();
    $$(".on").forEach((x) => x.classList.remove("on"));
  };
  async function speak(list) {
    const busy = syn && (syn.speaking || syn.pending);
    hush();
    const me = run;
    if (busy) await new Promise((r) => setTimeout(r, 90));
    for (const [t, el, w] of list) {
      if (me != run) return;
      el && el.classList.add("on");
      const ok = t == null ? await new Promise((r) => setTimeout(() => r(1), w)) : await one(t);
      if (me == run) el && el.classList.remove("on");
      if (!ok) return;
    }
  }
  // kullanıcı sayfaya dokunmadan tarayıcı ses çalmaz
  const canPlay = () => {
    const a = navigator.userActivation;
    return !a || a.hasBeenActive;
  };
  try {
    pick();
    syn && syn.addEventListener && syn.addEventListener("voiceschanged", pick);
  } catch (e) {}

  // görünüm
  const views = $$(".view");
  function route(first) {
    let h = location.hash.slice(1),
      id = h == "line" ? "hat" : h == "harf" ? "yazma" : h,
      dn = /^diyalog-(\d+)$/.exec(h);
    if (dn) id = "diyalog";
    if (!views.some((v) => v.dataset.view == id)) id = "hat";
    hush();
    if (id == "tekrar") rvOpen();
    views.forEach((v) => (v.hidden = v.dataset.view != id));
    $$(".top nav a").forEach((a) =>
      a.getAttribute("href") == "#" + id ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"),
    );
    if (id == "diyalog") dn && DLG[dn[1] - 1] ? dlgOpen(dn[1] - 1) : dlgList();
    const pk = dn || h == "harf" ? h : id;
    initPr(id);
    if (id == "yazma" && !Y.pad && !Y.q.length && !Y.over) ydeck();
    if (["hiragana", "katakana", "kanji"].includes(id) && !$("#p-" + id).innerHTML)
      show(id, { hiragana: "あ", katakana: "ア", kanji: "山" }[id]);
    // Harf oyunları Yazma sayfasının alt bölümü
    if (id == "yazma") yArea = h == "harf" ? "h" : "y";
    if (h == "line" || h == "harf") $("#" + h).scrollIntoView();
    else if (!first) {
      if (clicked) {
        scrollTo(0, 0);
        const v = views.find((v) => v.dataset.view == id);
        v.tabIndex = -1;
        v.focus({ preventScroll: true });
      } else scrollTo(0, pos[pk] || 0);
    }
    cur = id;
    ck = pk;
    clicked = 0;
    if (id == "kelimeler") wsay();
    if (id == "damga") book();
    else mstop();
    const tt = dn && DLG[dn[1] - 1] ? DLG[dn[1] - 1].t : TT[h == "harf" ? h : id];
    document.title = (tt ? tt + " · " : "") + "İlk Durak Japonca";
  }
  const pos = {},
    TT = {
      yazma: "Yazma atölyesi",
      tekrar: "Günün tekrarı",
      ekler: "Ekler",
      kelimeler: "Sözcükler",
      harf: "Harf oyunları",
      diyalog: "Diyaloglar",
      damga: "Damga defteri",
      ...Object.fromEntries(ST.map((s) => [s[0], s[1]])),
    };
  // Yazma sayfasında klavye hangi bölümün: y çizim, h harf oyunları (son dokunulan bölüm)
  let yArea = "y",
    hOn = () => false;
  ["pointerdown", "focusin"].forEach((t) =>
    addEventListener(
      t,
      (e) => {
        if (cur == "yazma" && e.target.closest && e.target.closest("main")) yArea = e.target.closest("#harf") ? "h" : "y";
      },
      true,
    ),
  );
  let cur = "hat",
    ck = "hat",
    clicked = 0;
  try {
    history.scrollRestoration = "manual";
  } catch (e) {}
  addEventListener(
    "click",
    (e) => {
      if (e.target.closest('a[href^="#"]')) clicked = 1;
    },
    true,
  );
  let ly = 0;
  addEventListener(
    "scroll",
    () => {
      const y = scrollY;
      pos[ck] = y;
      if (Math.abs(y - ly) > 6) {
        $(".up").hidden = y < 1400 || y > ly;
        ly = y;
      }
    },
    { passive: true },
  );
  $(".up").onclick = () => {
    scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
  };
  $(".skip").onclick = () => {
    const v = $(".view:not([hidden])");
    v.tabIndex = -1;
    v.focus();
  };
  addEventListener("hashchange", () => route());

  // çizim paneli
  function show(v, k, how, watch) {
    const i = I[k],
      p = $("#p-" + v),
      cs = [...k];
    let d = 0;
    $$('[data-view="' + v + '"] .kb').forEach((b) => b.setAttribute("aria-pressed", b.dataset.k == k));
    const svg = cs
      .map((c) => {
        const ps = S[c];
        return (
          '<svg viewBox="0 0 109 109" aria-hidden="true">' +
          ps.map((x) => `<path class="gs" d="${x}"/>`).join("") +
          ps.map((x) => `<path class="st" pathLength="1" style="animation-delay:${(d += 0.75) - 0.5}s" d="${x}"/>`).join("") +
          ps
            .map((x, n) => {
              const m = x.match(/M\s*([\d.]+)[ ,]+([\d.]+)/);
              return `<text class="sn" x="${Math.max(1, m[1] - 8)}" y="${Math.max(8, m[2] - 3)}">${n + 1}</text>`;
            })
            .join("") +
          "</svg>"
        );
      })
      .join("");
    const sn = i.k ? i.e[2] : kSay(k);
    p.innerHTML = `<div class="ph"><p class="r ${i.k ? "m" : ""}">${i.r}</p><button class="say c" aria-label="Sesi dinle">${$(".say .ic").outerHTML}</button><button class="tg ngt" aria-pressed="${!st.ng}">Kılavuz çizgileri</button></div><div class="pad ${cs.length > 1 ? "w" : ""}">${svg}</div><div class="pb"><button class="btn ghost a">İzle</button><button class="btn ghost b">Kendin çiz</button><button class="btn ghost dn" disabled>Denetle</button><span class="nks"><button class="btn ghost pk nk" aria-label="Önceki işaret" title="Önceki işaret (←)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><button class="btn ghost nk nx1" aria-label="Sonraki işaret" title="Sonraki işaret (→)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></span></div><div class="pf2" aria-live="polite"></div><div class="pi">${i.k ? `<p>Okunuşları: <span class="j">${i.k}</span></p>` : ""}<p>${cs.reduce((a, c) => a + S[c].length, 0)} çizgi${i.t ? ". " + i.t : ""}</p>${!i.k && tipOf(k) ? `<p class="mtip"><b>Hatırlatma</b> ${tipOf(k)}</p>` : ""}${i.e ? `<div class="e"><button class="say" aria-label="Örneği dinle">${$(".say .ic").outerHTML}</button><div>${i.e[0]}<span class="t">${i.e[1]}</span></div></div>` : ""}</div>`;
    if (i.e) {
      const b = $(".e .say", p);
      b.onclick = () => speak([[i.e[2], b]]);
    }
    const c = $(".ph .c", p);
    c.onclick = () => speak([[sn, c]]);
    if (how) speak([[sn, c]]);
    const mv = (d) => {
      const L = $$('[data-view="' + v + '"] .kb').map((b) => b.dataset.k);
      show(v, L[(L.indexOf(k) + d + L.length) % L.length], 1);
    };
    $(".nx1", p).onclick = () => mv(1);
    $(".pk", p).onclick = () => mv(-1);
    $(".pb .a", p).onclick = () => show(v, k, 0, 1);
    $(".pb .b", p).onclick = () => trace(p);
    if (st.ng && !watch) trace(p);
  }
  const css = (n) =>
    getComputedStyle(document.body).getPropertyValue(n) &&
    (() => {
      const e = document.createElement("i");
      e.style.color = "var(" + n + ")";
      document.body.append(e);
      const c = getComputedStyle(e).color;
      e.remove();
      return c;
    })();
  // çizim tuvali: çizgileri toplar, yeterli sayıda çizgi olunca kendiliğinden denetler
  // own: yan yana yazmada kutu kendi kendine denetlemez, sözcüğe haber verir
  function ink(pad, k, pool, cb, own) {
    const old = $("canvas", pad);
    if (old) old.remove();
    const c = document.createElement("canvas");
    c.setAttribute("aria-label", "Çizim alanı");
    c.tabIndex = -1;
    pad.append(c);
    const q = devicePixelRatio || 1,
      W = 109 * [...k].length,
      g = c.getContext("2d");
    let L = [],
      bad = null,
      on = 0,
      tm = 0,
      res = null;
    const size = () => {
      const r = c.getBoundingClientRect();
      c.width = r.width * q;
      c.height = r.height * q;
      draw();
    };
    const draw = () => {
      const z = c.width / W;
      g.setTransform(z, 0, 0, z, 0, 0);
      g.clearRect(0, 0, W, 120);
      g.lineWidth = 5.5;
      g.lineCap = g.lineJoin = "round";
      const A = css("--ink"),
        B = css("--ok"),
        C = css("--line");
      L.forEach((p, i) => {
        g.strokeStyle = bad ? (bad[i] ? C : B) : A;
        g.beginPath();
        g.moveTo(...p[0]);
        if (p.length < 2) g.lineTo(p[0][0] + 0.1, p[0][1]);
        p.forEach((x) => g.lineTo(...x));
        g.stroke();
      });
    };
    const xy = (e) => {
      const r = c.getBoundingClientRect();
      return [((e.clientX - r.left) * W) / r.width, ((e.clientY - r.top) * W) / r.width];
    };
    const check = () => {
      clearTimeout(tm);
      if (res || !L.length) return;
      res = grade(L, k, pool);
      if (!res) return;
      bad = res.alt ? L.map(() => 1) : res.bad;
      draw();
      cb(res);
    };
    c.onpointerdown = (e) => {
      if (e.button) return;
      // preventDefault odağı da engeller; klavye kısayolları için odak elle alınır
      if (document.activeElement != c)
        try {
          c.focus({ preventScroll: true });
        } catch (_) {}
      if (on || (res && (!own || res.ok))) return;
      if (res) {
        L = [];
        bad = res = null;
      }
      if (own) own(1);
      e.preventDefault();
      clearTimeout(tm);
      on = 1;
      try {
        c.setPointerCapture(e.pointerId);
      } catch (_) {}
      L.push([xy(e)]);
      draw();
    };
    c.onpointermove = (e) => {
      if (!on) return;
      const ev = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
      (ev.length ? ev : [e]).forEach((x) => L[L.length - 1].push(xy(x)));
      draw();
    };
    c.onpointerup = c.onpointercancel = () => {
      if (!on) return;
      on = 0;
      if (own) own(0);
      else if (L.length >= refs(k).length) tm = setTimeout(check, 900);
    };
    size();
    return (c._pad = {
      check,
      undo() {
        if (res || on) return;
        clearTimeout(tm);
        L.pop();
        draw();
      },
      clear() {
        clearTimeout(tm);
        L = [];
        bad = res = null;
        draw();
      },
      size,
      stop() {
        clearTimeout(tm);
      },
      get n() {
        return L.length;
      },
    });
  }
  const same = (k) => (/[ぁ-ゖ]/.test(k) ? H1 : /[ァ-ヶ]/.test(k) ? H2 : H3),
    H1 = Object.keys(S).filter((c) => /[ぁ-ん]/.test(c) && !/[ゃゅょっぁぃぅぇぉ]/.test(c)),
    H2 = Object.keys(S).filter((c) => /[ァ-ン]/.test(c) && !/[ャュョッァィゥェォ]/.test(c)),
    H3 = Object.keys(S).filter((c) => /[一-鿿]/.test(c));
  const fb = (R, k) => {
    const tip = R.alt && ["hira", "kata"].flatMap((x) => PAIRS[x]).find((p) => p.includes(k) && p.includes(R.alt));
    const t = R.T.map((x) =>
      x.alt ? `Bu daha çok <span class="j">${x.alt}</span> (${I[x.alt] ? I[x.alt].r : ""}) gibi görünüyor.${tip ? " " + tip[2] : ""}` : x,
    );
    return `<div class="fb"><p class="v ${R.ok ? "yes" : "no"}">${R.v}<small>${R.ok ? (R.T.length ? "Geçti, ama düzelt:" : R.v >= 92 ? "Çok iyi" : "Doğru") : "Yeniden dene"}</small></p>${t.length ? `<ul>${t.map((x) => `<li>${x}</li>`).join("")}</ul>` : R.ok ? "<p>Sıra, yön ve biçim doğru.</p>" : "<p>Biçim modelden genel olarak uzak. Üstünden birkaç kez çiz.</p>"}</div>`;
  };
  // seviye: 0 üstünden, 1 başlangıç noktaları, 2 ezberden
  const avg = (w) => (w[3] ? Math.round(w[2] / w[3]) : -1);
  // yalnızca Noktalardan (1) ve Ezberden (2) yazılanlar ortalamaya girer; bütün denemeler sayılır
  const mark = (k, R, lv) => {
    if ([...k].length > 1 || !R) return;
    const a = st.wr[k] || [0, 0, 0, 0],
      v = R.ok ? R.v : Math.min(R.v, 69),
      c = lv > 0 ? 1 : 0;
    st.wr[k] = [R.ok ? Math.max(a[0], lv == 2 ? 2 : 1) : a[0], v, a[2] + c * v, a[3] + c];
    save();
    ymap();
  };
  const ymap = () => {
    let n = 0,
      s = 0,
      c = 0;
    $$("[data-y]").forEach((b) => {
      const w = st.wr[b.dataset.y],
        v = w ? avg(w) : -1;
      b.classList.toggle("g3", v >= 85);
      b.classList.toggle("g2", v >= 70 && v < 85);
      b.classList.toggle("g1", v >= 0 && v < 70);
      b.classList.toggle("ez", !!w && w[0] == 2);
      $("small", b).textContent = v >= 0 ? v : "";
      b.setAttribute(
        "aria-label",
        b.dataset.y +
          (v >= 0
            ? ", ortalama " +
              v +
              ", " +
              (v >= 85 ? "iyi" : v >= 70 ? "orta" : "zayıf") +
              ", " +
              w[3] +
              " deneme" +
              (w[0] == 2 ? ", ezberden yazıldı" : "")
            : ", puan yok"),
      );
      n += !!w && w[0] == 2;
      if (v >= 0) {
        s += v;
        c++;
      }
    });
    $("#yn").textContent = n;
    $("#ya").textContent = c ? `Puanı olan ${c} işaretin genel ortalaması: ${Math.round(s / c)}.` : "";
  };
  function trace(p) {
    const pad = $(".pad", p),
      v = p.closest(".view").dataset.view,
      k = $('[data-view="' + v + '"] .kb[aria-pressed=true]').dataset.k,
      f = $(".pf2", p),
      d = $(".dn", p);
    pad.classList.add("trace");
    $(".b", p).textContent = "Temizle";
    d.disabled = false;
    f.innerHTML = "<p>Kutuya çiz; bitince kendiliğinden denetlenir.</p>";
    const P = ink(pad, k, same(k), (R) => {
      d.disabled = true;
      $(".b", p).textContent = "Yeniden çiz";
      f.innerHTML = fb(R, k);
      mark(k, R, st.ng ? 2 : 0);
      const q = f.getBoundingClientRect();
      if (q.bottom > innerHeight - navH()) f.scrollIntoView({ block: "nearest" });
    });
    d.onclick = () => P.check();
  }

  // yazma atölyesi
  const Y = { m: "p", q: [], i: 0, lv: 0, pad: null };
  const glyph = (k, lv, play) =>
    [...k]
      .map((c, ci) => {
        const ps = S[c];
        let d = 0;
        return (
          '<svg viewBox="0 0 109 109" aria-hidden="true">' +
          (play || lv == 0 ? ps.map((x) => `<path class="gs" d="${x}"/>`).join("") : "") +
          (play
            ? ps
                .map(
                  (x) => `<path class="st" pathLength="1" style="animation-delay:${(d += 0.75) - 0.5 + ci * ps.length * 0.4}s" d="${x}"/>`,
                )
                .join("")
            : "") +
          (lv < 2 || play
            ? ps
                .map((x, n) => {
                  const m = x.match(/M\s*([\d.]+)[ ,]+([\d.]+)/),
                    a = +m[1],
                    b = +m[2];
                  return `<circle class="sd" cx="${a}" cy="${b}" r="2.600"/><text class="sl" x="${Math.max(1, a - 9)}" y="${Math.max(8, b - 3)}">${n + 1}</text>`;
                })
                .join("")
            : "") +
          "</svg>"
        );
      })
      .join("");
  const split = (s) => (/ /.test(s) ? s.split(" ") : [...s]);
  // aşama: -1 üçü sırayla, 0 üstünden, 1 noktalardan, 2 ezberden
  const stg = () => (st.ng ? 2 : Y.fix === undefined ? (Y.m == "a" ? -1 : 2) : Y.fix),
    lv0 = () => Math.max(0, stg());
  const ymode = (m) => {
    Y.m = m;
    $$("#ym button").forEach((x) => x.setAttribute("aria-pressed", x.dataset.m == m));
  };
  // ---------- Akıllı çalışma: günü gelen harfler + az sayıda yeni harf ----------
  // Yeni harf: üstünden, noktalardan, araya başka harf girince ezberden, en sonda bir daha ezberden.
  // Ezberden doğru yazılan harfin arası açılır: 1, 3, 7, 14, 30 gün. Yazılamayan harf hemen noktalı,
  // birkaç harf sonra yeniden ezberden gelir.
  const YGAP = [1, 1, 3, 7, 14, 30],
    yOrd = () => {
      const g = $$("#ys optgroup")[{ hira: 0, kata: 1, kanji: 2 }[$("#y3").value]];
      return $$("option", g)
        .flatMap((o) => split(o.value))
        .filter((k) => [...k].length == 1 && S[k]);
    };
  function ySeed() {
    if (!st.yz) st.yz = {};
    // eski ilerleme: ezberden yazılmış harfler yeni sayılmaz
    for (const [k, w] of Object.entries(st.wr)) if (!st.yz[k] && w[0] >= 2 && S[k]) st.yz[k] = { b: avg(w) >= 85 ? 2 : 1, d: day0() };
  }
  function yDue() {
    ySeed();
    return Object.values(st.yz).filter((x) => x.d <= day0()).length;
  }
  function yPlan(more) {
    ySeed();
    const D = Object.entries(st.yz)
        .filter(([k, x]) => x.d <= day0() && S[k])
        .sort((a, b) => a[1].b - b[1].b || a[1].d - b[1].d)
        .slice(0, 8)
        .map(([k]) => ({ k, lv: 2, why: "tekrar" })),
      N = yOrd()
        .filter((k) => !st.yz[k])
        .slice(0, more || D.length < 6 ? 3 : 2),
      Q = [];
    shuf(D);
    N.forEach((k, i) => {
      Q.push({ k, lv: 0, why: "yeni" }, { k, lv: 1, why: "yeni" });
      if (D.length) Q.push(D.shift());
      if (i) Q.push({ k: N[i - 1], lv: 2, why: "yeni" });
    });
    Q.push(...D);
    if (N.length) Q.push({ k: N[N.length - 1], lv: 2, why: "yeni" });
    if (N.length > 1) {
      let F = shuf(N.slice());
      if (F[0] == N[N.length - 1]) F.reverse();
      Q.push(...F.map((k) => ({ k, lv: 2, why: "yeni", fin: 1 })));
    } else if (N.length) Q[Q.length - 1].fin = 1;
    Y.res = { ok: new Set(), no: new Set(), nw: N };
    Y.tr = {};
    return Q;
  }
  function yRes(e, R) {
    if (e.did) return;
    e.did = 1;
    const k = e.k;
    if (e.lv == 2 && !e.re && (e.why == "tekrar" || e.fin)) {
      const o = st.yz[k] || { b: 0 },
        b = R.ok ? Math.min(5, o.b + 1) : Math.max(0, o.b - 2);
      st.yz[k] = { b, d: day0() + (R.ok ? YGAP[b] : 1) };
      Y.res[R.ok ? "ok" : "no"].add(k);
      save();
    }
    if (R.ok) return;
    const t = (Y.tr[k] = (Y.tr[k] || 0) + 1);
    if (t > 4) return;
    if (e.lv < 2) Y.q.splice(Y.i + 1, 0, { k, lv: e.lv, why: e.why, re: 1 });
    else {
      Y.q.splice(Y.i + 1, 0, { k, lv: 1, why: "düzelt", re: 1 });
      Y.q.splice(Math.min(Y.q.length, Y.i + 5), 0, { k, lv: 2, why: "düzelt", re: 1 });
    }
  }
  function yEnd() {
    const r = Y.res,
      n = Y.q.length,
      nx = yOrd().filter((k) => !st.yz[k]).length,
      dl = yDue(),
      j = (L) => [...L].map((k) => `<span class="j">${k}</span>`).join(" ");
    if (Y.pad) Y.pad.stop();
    Y.pad = null;
    $("#yp").innerHTML = "";
    $("#yq").innerHTML = n
      ? `<p class="ask m">Tur bitti</p>${r.ok.size ? `<p>Ezberden yazdıkların: ${j(r.ok)}</p>` : ""}${r.no.size ? `<p>Yarın yeniden gelecekler: ${j(r.no)}</p>` : ""}<p class="note">Doğru yazdığın harf bir daha 1, 3, 7, 14, 30 gün sonra sorulur.</p>`
      : `<p class="ask m">Bugünlük tamam</p><p>Günü gelen harfin yok${nx ? "; istersen yeni harflere geç." : " ve bu takımdaki bütün işaretleri öğrendin."}</p>`;
    $("#yr").innerHTML =
      `<p class="cta">${dl ? `<button class="btn a">Devam: ${dl} harf daha bekliyor</button>` : ""}${nx ? `<button class="btn ${dl ? "ghost" : ""} b">Yeni harf öğren (${nx} kaldı)</button>` : ""}<button class="btn ghost c">Karışık yaz</button></p>`;
    const on = (s, f) => $(s, $("#yr")) && ($(s, $("#yr")).onclick = f);
    on(".a", () => ydeck());
    on(".b", () => {
      Y.more = 1;
      ydeck();
    });
    on(".c", () => {
      ymode("e");
      ydeck();
    });
    Y.q = [];
    Y.i = 0;
    Y.over = 1;
  }
  const yWeak = () =>
    shuf(Object.entries(st.wr).filter(([k, v]) => S[k] && I[k] && (v[0] < 2 || avg(v) < 85))).sort((a, b) => avg(a[1]) - avg(b[1]));
  // Zayıflarım ve Karıştırılanlar: liste görünümü
  function yList() {
    const z = $("#yl"),
      sy = (k) =>
        `<button class="say" data-say="${esc(I[k].k ? I[k].e[2] : kSay(k))}" aria-label="Dinle">${$(".say .ic").outerHTML}</button>`,
      no = (k) => (st.wr[k] && avg(st.wr[k]) >= 0 ? "ortalama " + avg(st.wr[k]) : "henüz puan yok");
    if (Y.m == "z") {
      const L = yWeak();
      z.innerHTML = L.length
        ? `<p><strong>${L.length} işaret</strong> ortalaması 85’in altında ya da henüz ezberden yazılmadı. Birine dokun, onu yaz.</p><ul class="yls">${L.map(([k, w]) => `<li>${sy(k)}<button data-k="${k}"><span class="j" lang="ja">${k}</span><span><strong>${I[k].r}</strong> ${no(k)}${w[0] < 2 ? ", ezberden yazılmadı" : ""}${tipOf(k) ? `<small>${tipOf(k)}</small>` : ""}</span></button></li>`).join("")}</ul><p class="cta"><button class="btn" data-all="1">En zayıf ${Math.min(10, L.length)} işareti yaz</button></p>`
        : "<p>Zayıf işaretin yok. Ortalaması 85’in altında kalan ya da henüz ezberden yazmadığın işaretler burada toplanır.</p>";
    } else {
      const L = PAIRS[$("#y2").value];
      z.innerHTML = `<p><strong>${L.length} ikili.</strong> Bir ikiliye dokun, ikisini art arda yaz.</p><ul class="yls">${L.map(
        ([a, b, t], i) =>
          `<li><button data-i="${i}"><span class="j" lang="ja">${a} ${b}</span><span><strong>${I[a].r} / ${I[b].r}</strong> ${no(a)} / ${no(b)}<small>${t}</small></span></button></li>`,
      ).join("")}</ul><p class="cta"><button class="btn" data-all="1">Hepsini karışık yaz</button></p>`;
    }
    z.onclick = (ev) => {
      const b = ev.target.closest("button");
      if (!b || b.classList.contains("say")) return;
      if (b.dataset.k) Y.only = [{ k: b.dataset.k }];
      else if (b.dataset.i) {
        const p = PAIRS[$("#y2").value][b.dataset.i];
        Y.only = [p[0], p[1], p[0], p[1]].map((k) => ({ k, tip: p[2] }));
      }
      Y.back = !b.dataset.all;
      Y.list = 0;
      ydeck();
      $("#ym").scrollIntoView({ block: "start" });
    };
  }
  function ydeck(at) {
    const m = Y.m;
    Y.i = 0;
    Y.lv = lv0();
    $("#ysl").hidden = m == "z";
    $("#ys").hidden = m == "s" || m == "k" || m == "p";
    $("#y3").hidden = m != "p";
    $("#ysl span").textContent = m == "p" ? "Yeni harfler" : "Çalışılacak takım";
    $("#yhow").hidden = m != "p";
    Y.over = 0;
    const lst = m == "z" || m == "k";
    $("#yv").hidden = !lst;
    $("#yw2").hidden = m != "s";
    $$("#yw2 button").forEach((b) => b.setAttribute("aria-pressed", (b.dataset.w == "1") == !!st.w1));
    $$("#yv button").forEach((b) => b.setAttribute("aria-pressed", (b.dataset.v == "l") == !!Y.list));
    $("#yl").hidden = !(lst && Y.list);
    $(".yw").hidden = lst && !!Y.list;
    if (lst && Y.list && !Y.only) {
      if (Y.pad) Y.pad.stop();
      Y.pad = null;
      Y.q = [];
      Y.over = 1;
      return yList();
    }
    if (m == "p") {
      Y.q = yPlan(Y.more);
      Y.more = 0;
      return Y.q.length ? ystep() : yEnd();
    }
    $("#y2").hidden = !(m == "s" || m == "k");
    if (m == "a" || m == "e") {
      let L = split($("#ys").value);
      if (m == "e") {
        L = shuf(L);
        if (at) L = [at, ...L.filter((x) => x != at)];
      } else if (at) Y.i = Math.max(0, L.indexOf(at));
      Y.q = L.map((k) => ({ k }));
    } else if (Y.only) {
      Y.q = Y.only;
      Y.only = null;
    } else if (m == "k")
      Y.q = shuf(PAIRS[$("#y2").value].slice()).flatMap((p) => [
        { k: p[0], tip: p[2] },
        { k: p[1], tip: p[2] },
      ]);
    else if (m == "s") {
      const re = $("#y2").value == "hira" ? /^[ぁ-ん]{2,5}$/ : /^[ァ-ヴー]{2,5}$/;
      Y.q = shuf(W.filter((w) => re.test(w[5]) && [...w[5]].every((c) => S[c])))
        .slice(0, 6)
        .flatMap((w) => (st.w1 ? [...w[5]].map((k, n) => ({ k, w, n })) : [{ k: w[5], w, ww: 1 }]));
    } else
      Y.q = yWeak()
        .slice(0, 10)
        .map(([k]) => ({ k }));
    ystep();
  }
  // takım bitince durmaz: sıradaki takıma (ya da yeni sözcüklere) geçer
  function ynext() {
    // listeden tek bir işaret ya da ikili yazıldıysa listeye dönülür
    if (Y.back) {
      Y.back = 0;
      Y.list = 1;
      return ydeck();
    }
    if (Y.m == "a" || Y.m == "e") {
      const s = $("#ys");
      s.selectedIndex = (s.selectedIndex + 1) % s.options.length;
      toast("Sıradaki takım: " + s.options[s.selectedIndex].textContent);
    }
    ydeck();
  }
  // önceki / sonraki işaret; takımın başında “önceki”, Sırayla kipinde bir önceki takımın son harfine gider
  function ygo(d) {
    if (d > 0) {
      Y.i++;
      Y.lv = lv0();
      ystep();
      return;
    }
    if (Y.i > 0) {
      Y.i--;
      Y.lv = lv0();
      ystep();
      return;
    }
    const s = $("#ys");
    if (Y.m == "a" && s.selectedIndex > 0) {
      s.selectedIndex--;
      const L = split(s.value);
      toast("Önceki takım: " + s.options[s.selectedIndex].textContent);
      ydeck(L[L.length - 1]);
    }
  }
  function ystep(retry, quiet) {
    // her işarette soru, çizim alanı ve düğmeler ekrana sığsın
    setTimeout(yfit, 0);
    setTimeout(yseen, 0);
    if (Y.pad) Y.pad.stop();
    const pn = $("#yp"),
      qn = $("#yq"),
      rn = $("#yr");
    rn.innerHTML = "";
    $(".yw").classList.toggle("ww", !!(Y.q[Y.i] && Y.q[Y.i].ww));
    if (!Y.q[Y.i]) {
      if (Y.m == "p") return yEnd();
      if (Y.q.length) return ynext();
      pn.innerHTML = "";
      Y.pad = null;
      qn.innerHTML =
        '<p class="ask m">Zayıf işaretin yok</p><p>Ortalaması 85’in altında kalan ya da henüz ezberden yazmadığın işaretler burada toplanır.</p>';
      rn.innerHTML = '<p class="cta"><button class="btn">Sırayla çalış</button></p>';
      $(".btn", rn).onclick = () => {
        ymode("a");
        ydeck();
      };
      return;
    }
    if (Y.q[Y.i].ww) return ywrd(Y.q[Y.i], retry, quiet);
    const e = Y.q[Y.i],
      k = e.k,
      P1 = Y.m == "p",
      s = P1 ? (st.ng ? 2 : e.lv) : stg(),
      lv = s >= 0 ? s : retry ? Math.max(0, Math.min(Y.lv, retry - 1)) : Y.lv,
      i = I[k] || { r: rom(k) },
      sc = /[ぁ-ゖ]/.test(k) ? "hiragana" : /[ァ-ヶー]/.test(k) ? "katakana" : "kanji",
      small = /^[ゃゅょっャュョッ]$/.test(k);
    pn.innerHTML = `<div class="pad ${[...k].length > 1 ? "w" : ""}">${glyph(k, lv)}</div><div class="pb"><button class="btn ghost u" title="Son çizgiyi geri al (Backspace ya da Ctrl+Z)">Geri al <kbd class="khint">⌫</kbd></button><button class="btn ghost c" title="Baştan yaz (↓, R ya da Esc)">Temizle <kbd class="khint">↓</kbd></button><button class="btn ghost k" title="Denetle (Enter ya da Boşluk)">Denetle <kbd class="khint">Enter</kbd></button></div>`;
    let h;
    if (e.w) {
      const cs = [...e.w[5]];
      h = `<p>${e.w[2]}</p><p class="ask m">${e.w[1]}</p><div class="cells">${cs.map((c, n) => `<span class="j ${n == e.n ? "now" : ""}" lang="ja">${n < e.n ? c : ""}</span>`).join("")}</div><p class="note">${e.n + 1}. işareti yaz (${sc})${k == "ー" ? ": uzatma çizgisi" : small ? ": küçük yazılan işaret" : ""}.</p>`;
    } else
      h = `<p>${sc == "kanji" ? "Bu anlamın kanjisini yaz" : "Bu sesi " + sc + " ile yaz"}</p><p class="ask ${sc == "kanji" ? "m" : ""}">${i.r}${k == "を" || k == "ヲ" ? ' <small class="note">(nesne eki)</small>' : k == "ぢ" || k == "ヂ" ? ' <small class="note">(ち + iki nokta)</small>' : k == "じ" || k == "ジ" ? ' <small class="note">(し + iki nokta)</small>' : k == "づ" || k == "ヅ" ? ' <small class="note">(つ + iki nokta)</small>' : k == "ず" || k == "ズ" ? ' <small class="note">(す + iki nokta)</small>' : ""}</p>${i.k ? `<p>Okunuşları: <span class="j">${i.k}</span></p>` : ""}${sc != "kanji" && tipOf(k) ? `<details class="ytip"><summary>İpucu</summary>${tipOf(k)}</details>` : ""}`;
    if (P1)
      h += `<p class="yst"><b>${{ yeni: "Yeni harf", tekrar: "Tekrar", düzelt: "Düzeltme" }[e.why]}</b> ${["Üstünden çiz", "Noktalardan yaz", "Ezberden yaz"][lv]}</p>`;
    else
      h += `<p class="stp" role="group" aria-label="Aşama">${[
        [-1, "Üçü sırayla"],
        [0, "Üstünden"],
        [1, "Noktalardan"],
        [2, "Ezberden"],
      ]
        .map(([n, t]) => `<button data-lv="${n}" aria-pressed="${n == s}" class="${s < 0 && n == lv ? "cur" : ""}">${t}</button>`)
        .join("")}</p>`;
    const first = Y.i == 0 && !(Y.m == "a" && $("#ys").selectedIndex > 0);
    qn.innerHTML =
      h +
      `<p class="cta ynav"><button class="btn ghost pv" ${first ? "disabled" : ""} aria-label="Önceki ${sc == "kanji" || e.w ? "işaret" : "harf"}">←<span class="lb"> Önceki</span></button><button class="btn ghost s">${$(".say .ic").outerHTML} Dinle</button><button class="btn ghost g">Göster</button><button class="btn ghost sk" aria-label="Sonraki ${sc == "kanji" || e.w ? "işaret" : "harf"}"><span class="lb">Sonraki </span>→</button></p><p class="note">${e.w ? "Sözcük " + new Set(Y.q.slice(0, Y.i + 1).map((x) => x.w)).size + " / " + new Set(Y.q.map((x) => x.w)).size : Y.i + 1 + " / " + Y.q.length}, ${refs(k).length} çizgi</p>`;
    const snd = () => {
      const b = $(".s", qn);
      if (b) speak([[e.w ? e.w[3] : i.k ? i.e[2] : kSay(k), b]]);
    };
    $(".s", qn).onclick = snd;
    $$(".stp button", qn).forEach(
      (x) =>
        (x.onclick = () => {
          Y.fix = +x.dataset.lv;
          if (Y.fix != 2 && st.ng) {
            st.ng = false;
            save();
            paint();
          }
          Y.lv = lv0();
          ystep(0, 1);
          $(".stp [aria-pressed=true]", qn).focus({ preventScroll: true });
        }),
    );
    if (!retry && !quiet && !e.heard && !(e.w && e.n)) {
      e.heard = 1;
      if (canPlay()) snd();
      else
        addEventListener(
          "pointerdown",
          (ev) => {
            if (Y.q[Y.i] == e && !ev.target.closest("button,a,select")) snd();
          },
          { once: true },
        );
    }
    const reveal = () => {
      if (Y.pad) Y.pad.stop();
      $(".pad", pn).innerHTML = glyph(k, 0, 1);
      $(".pad", pn).classList.add("rv");
      Y.pad = null;
      $(".pb", pn).hidden = true;
      rn.innerHTML = '<p class="cta"><button class="btn r">Şimdi ben yazayım <kbd class="khint">↓</kbd></button></p>';
      $(".btn", rn).onclick = () => ystep(1);
    };
    $(".g", qn).onclick = reveal;
    $(".sk", qn).onclick = () => ygo(1);
    $(".pv", qn).onclick = () => ygo(-1);
    const pool = small || k == "ー" ? [] : same(k);
    Y.pad = ink($(".pad", pn), k, pool, (R) => {
      $(".pb", pn).hidden = true;
      if (!small && k != "ー") {
        mark(k, R, lv);
        // yalnızca ezberden yazma hataları deftere girer; ezberden doğru yazmak defterdeki kaydı da ilerletir
        if (lv == 2) {
          const z = st.err[eKey("yaz", "", k)];
          if (!R.ok) miss("yaz", "", k);
          else if (z && z.s < DONE && z.d <= day0()) hit(eKey("yaz", "", k));
        }
        if (P1) yRes(e, R);
        if (R.ok) tick("h");
      }
      rn.innerHTML =
        fb(R, k) +
        (lv == 0 ? '<p class="note">Üstünden yazdıkların puana girmez.</p>' : "") +
        (e.tip && !R.alt ? `<p class="note">${e.tip}</p>` : "") +
        `<p class="cta">${P1 && !R.ok ? `<button class="btn nx">Devam${lv == 2 ? ": noktalı yaz" : ""}</button><button class="btn ghost r">Yeniden yaz <kbd class="khint">↓</kbd></button><button class="btn ghost h">Doğrusunu izle</button>` : R.ok ? `<button class="btn nx">${P1 ? "Sonraki" : lv < Y.lv ? "Şimdi ipuçsuz yaz" : stg() < 0 && Y.lv < 2 ? "Sonraki aşama" : "Sonraki işaret"}</button>` + '<button class="btn ghost r">Bir daha yaz <kbd class="khint">↓</kbd></button>' : '<button class="btn r">Yeniden yaz <kbd class="khint">↓</kbd></button><button class="btn ghost h">Doğrusunu izle</button><button class="btn ghost nx">Geç</button>'}</p>`;
      $(".nx", rn).onclick = () => {
        if (P1) {
          Y.i++;
          return ystep();
        }
        if (R.ok && lv < Y.lv) {
          ystep();
          return;
        }
        if (stg() < 0 && Y.lv < 2 && R.ok) Y.lv++;
        else {
          Y.i++;
          Y.lv = lv0();
        }
        ystep();
      };
      $(".cta button", rn).focus({ preventScroll: true });
      if ($(".r", rn)) $(".r", rn).onclick = () => ystep(R.ok ? lv + 1 : lv == 2 ? 2 : 1);
      const z = $(".h", rn);
      if (z) z.onclick = reveal;
      const bx = rn.getBoundingClientRect();
      if (bx.bottom > innerHeight - navH())
        rn.scrollIntoView({ block: "end", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
    });
    $(".u", pn).onclick = () => Y.pad.undo();
    $(".c", pn).onclick = () => Y.pad.clear();
    $(".k", pn).onclick = () => Y.pad.check();
  }
  // ---------- Sözcük yaz: bütün harfler yan yana ----------
  // Her harfin kendi kutusu var; istenen sırayla yazılır. Kutuların hepsi dolunca sözcük birlikte denetlenir.
  // Yanlış kutunun üstüne yeniden çizmek o harfi baştan başlatır.
  function ywrd(e, retry, quiet) {
    const w = e.w,
      cs = [...w[5]],
      pn = $("#yp"),
      qn = $("#yq"),
      rn = $("#yr"),
      s = stg(),
      lv = s >= 0 ? s : Y.lv,
      small = (k) => /^[ゃゅょっャュョッー]$/.test(k),
      kata = /[ァ-ヶー]/.test(cs[0]),
      last = [],
      R = cs.map(() => null);
    let tm = 0,
      shown = 0;
    pn.innerHTML = `<div class="ycs n${cs.length}">${cs
      .map(
        (k, n) =>
          `<div class="ycl"><div class="pad" role="group" aria-label="${n + 1}. harf">${glyph(k, lv)}</div><p class="ycn"><span>${n + 1}${small(k) && k != "ー" ? ", küçük" : k == "ー" ? ", uzatma" : ""}</span><button class="ycx" aria-label="${n + 1}. harfi sil" hidden>Sil</button></p></div>`,
      )
      .join(
        "",
      )}</div><div class="pb"><button class="btn ghost u" title="Son çizgiyi geri al (Backspace ya da Ctrl+Z)">Geri al <kbd class="khint">⌫</kbd></button><button class="btn ghost c" title="Bütün sözcüğü baştan yaz (↓, R ya da Esc)">Temizle <kbd class="khint">↓</kbd></button><button class="btn ghost k" title="Denetle (Enter ya da Boşluk)">Denetle <kbd class="khint">Enter</kbd></button></div>`;
    qn.innerHTML = `<p>${w[2]}</p><p class="ask m">${w[1]}</p><p class="stp" role="group" aria-label="Aşama">${[
      [-1, "Üçü sırayla"],
      [0, "Üstünden"],
      [1, "Noktalardan"],
      [2, "Ezberden"],
    ]
      .map(([n, t]) => `<button data-lv="${n}" aria-pressed="${n == s}" class="${s < 0 && n == lv ? "cur" : ""}">${t}</button>`)
      .join(
        "",
      )}</p><p class="cta ynav"><button class="btn ghost pv" ${Y.i ? "" : "disabled"} aria-label="Önceki sözcük">←<span class="lb"> Önceki</span></button><button class="btn ghost s">${$(".say .ic").outerHTML} Dinle</button><button class="btn ghost g">Göster</button><button class="btn ghost sk" aria-label="Sonraki sözcük"><span class="lb">Sonraki </span>→</button></p><p class="note">Sözcük ${Y.i + 1} / ${Y.q.length}, ${cs.length} harf (${kata ? "katakana" : "hiragana"})</p>`;
    const cells = $$(".ycl", pn),
      snd = () => speak([[w[3], $(".s", qn)]]),
      need = (n) => refs(cs[n]).length,
      mk1 = (n) => {
        $(".ycx", cells[n]).hidden = !P[n].n;
        cells[n].classList.toggle("ok", !!R[n] && R[n].ok);
        cells[n].classList.toggle("no", !!R[n] && !R[n].ok);
      },
      wipe = (n) => {
        P[n].clear();
        R[n] = null;
        mk1(n);
      },
      fresh = () => {
        clearTimeout(tm);
        if (!shown) return;
        shown = 0;
        rn.innerHTML = "";
        $(".pb", pn).hidden = false;
      },
      // sonuç: her harfin puanı, yanlışların açıklaması
      show = () => {
        shown = 1;
        const bad = R.map((r, n) => (r && !r.ok ? n : -1)).filter((n) => n >= 0),
          ok = !bad.length,
          v = Math.round(R.reduce((a, r) => a + r.v, 0) / R.length);
        $(".pb", pn).hidden = true;
        rn.innerHTML = `<div class="fb"><p class="v ${ok ? "yes" : "no"}">${v}<small>${ok ? (lv == 0 ? "Sözcük tamam" : "Sözcük doğru") : `${bad.length} harf yeniden`}</small></p><p class="wmd"><span class="j" lang="ja">${w[5]}</span> <span class="ro">${w[1]}</span></p></div>${ok ? "" : `<div class="wfb">${bad.map((n) => `<div><span class="j" lang="ja">${cs[n]}</span>${fb(R[n], cs[n])}</div>`).join("")}</div>`}${lv == 0 ? '<p class="note">Üstünden yazdıkların puana girmez.</p>' : ""}<p class="cta">${
          ok
            ? `<button class="btn nx">${s < 0 && lv < 2 ? ["Şimdi noktalardan", "Şimdi ezberden"][lv] : "Sonraki sözcük"}</button><button class="btn ghost r">Bir daha yaz <kbd class="khint">↓</kbd></button>`
            : `<button class="btn r">Yanlışları yeniden yaz <kbd class="khint">↓</kbd></button><button class="btn ghost h">Doğrusunu izle</button><button class="btn ghost nx">Geç</button>`
        }</p>`;
        $(".nx", rn).onclick = () => {
          if (ok && s < 0 && Y.lv < 2) Y.lv++;
          else {
            Y.i++;
            Y.lv = lv0();
          }
          ystep();
        };
        $(".r", rn).onclick = () => {
          if (ok) return ystep(1);
          bad.forEach(wipe);
          fresh();
          yfit();
        };
        if ($(".h", rn)) $(".h", rn).onclick = reveal;
        $(".cta button", rn).focus({ preventScroll: true });
        if (rn.getBoundingClientRect().bottom > innerHeight - navH())
          rn.scrollIntoView({ block: "end", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
      },
      all = () => {
        clearTimeout(tm);
        P.forEach((p, n) => !R[n] && p.n && p.check());
        const miss1 = R.map((r, n) => (r ? 0 : n + 1)).filter(Boolean);
        if (!miss1.length) show();
        else toast(miss1.length == cs.length ? "Önce harfleri kutulara yaz." : `Boş kalan harf: ${miss1.join(", ")}`);
      },
      P = cs.map((k, n) =>
        ink(
          $(".pad", cells[n]),
          k,
          small(k) ? [] : same(k),
          (r) => {
            R[n] = r;
            if (!small(k)) {
              mark(k, r, lv);
              if (lv == 2) {
                const z = st.err[eKey("yaz", "", k)];
                if (!r.ok) miss("yaz", "", k);
                else if (z && z.s < DONE && z.d <= day0()) hit(eKey("yaz", "", k));
              }
              if (r.ok) tick("h");
            }
            mk1(n);
          },
          (down) => {
            if (down) {
              fresh();
              R[n] = null;
              last.push(n);
              return;
            }
            mk1(n);
            // bütün kutular dolunca kendiliğinden denetle
            if (P.every((p, i) => R[i] || p.n >= need(i))) tm = setTimeout(all, 1100);
          },
        ),
      ),
      reveal = () => {
        clearTimeout(tm);
        let d = 0;
        $$(".pad", pn).forEach((p, n) => {
          p.innerHTML = glyph(cs[n], 0, 1);
          p.classList.add("rv");
          cells[n].classList.remove("ok", "no");
          $$(".st", p).forEach((x) => (x.style.animationDelay = (d += 0.6) - 0.5 + "s"));
          $(".ycx", cells[n]).hidden = true;
        });
        Y.pad = null;
        $(".pb", pn).hidden = true;
        rn.innerHTML = '<p class="cta"><button class="btn r">Şimdi ben yazayım <kbd class="khint">↓</kbd></button></p>';
        $(".btn", rn).onclick = () => ystep(1);
      };
    cells.forEach(
      (c, n) =>
        ($(".ycx", c).onclick = () => {
          fresh();
          wipe(n);
        }),
    );
    Y.pad = {
      check: all,
      undo() {
        if (shown) return;
        clearTimeout(tm);
        while (last.length) {
          const n = last.pop();
          if (R[n] || !P[n].n) continue;
          P[n].undo();
          mk1(n);
          break;
        }
      },
      clear() {
        fresh();
        cs.forEach((_, n) => wipe(n));
      },
      size: () => P.forEach((p) => p.size()),
      stop() {
        clearTimeout(tm);
        P.forEach((p) => p.stop());
      },
      get n() {
        return P.reduce((a, p) => a + p.n, 0);
      },
    };
    $(".u", pn).onclick = () => Y.pad.undo();
    $(".c", pn).onclick = () => Y.pad.clear();
    $(".k", pn).onclick = all;
    $(".s", qn).onclick = snd;
    $(".g", qn).onclick = reveal;
    $(".sk", qn).onclick = () => ygo(1);
    $(".pv", qn).onclick = () => ygo(-1);
    $$(".stp button", qn).forEach(
      (x) =>
        (x.onclick = () => {
          Y.fix = +x.dataset.lv;
          if (Y.fix != 2 && st.ng) {
            st.ng = false;
            save();
            paint();
          }
          Y.lv = lv0();
          ystep(0, 1);
        }),
    );
    if (!retry && !quiet && !e.heard) {
      e.heard = 1;
      if (canPlay()) snd();
    }
  }
  $("#yw2").onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    st.w1 = b.dataset.w == "1" ? 1 : 0;
    save();
    ydeck();
  };
  $("#ym").onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    ymode(b.dataset.m);
    Y.back = 0;
    ydeck();
  };
  $("#yv").onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    Y.list = b.dataset.v == "l" ? 1 : 0;
    Y.back = 0;
    ydeck();
  };
  $("#ys").onchange = $("#y2").onchange = $("#y3").onchange = () => ydeck();
  // haritada bir işarete dokununca o işaretten başlayıp sırayla sürer
  // harf sayfalarında ← → önceki/sonraki işaret (panel açıkken)
  addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || !/^Arrow(Left|Right)$/.test(e.key)) return;
    const A = document.activeElement,
      T = A && A.tagName;
    if (T == "INPUT" || T == "SELECT" || T == "TEXTAREA") return;
    const p = $("#p-" + cur);
    if (!p || !p.firstChild) return;
    const x = $(e.key == "ArrowLeft" ? ".pk" : ".nx1", p);
    if (x) {
      e.preventDefault();
      x.click();
    }
  });
  // sınavlar: 1-9 ekrandaki ilk cevaplanmamış sorunun şıkkını seçer (cümle kur sorusunda sözcüğü); sonra sıradaki soruya kayar
  addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || !/^[1-9]$/.test(e.key)) return;
    const A = document.activeElement,
      T = A && A.tagName;
    if (T == "INPUT" || T == "SELECT" || T == "TEXTAREA") return;
    if (cur == "tekrar") {
      const x = $("#rvx");
      if (!x) return;
      const b = $$(".os button, .pool button, .oj", x).filter((y) => !y.closest(".line"))[+e.key - 1];
      if (b && !b.disabled) {
        e.preventDefault();
        b.click();
      }
      return;
    }
    if (cur == "yazma" || cur == "kelimeler") return;
    const v = $('[data-view="' + cur + '"]');
    if (!v) return;
    const vis = (el) => {
        const r = el.getBoundingClientRect();
        return r.bottom > 70 && r.top < innerHeight - 30;
      },
      C = [...$$(".quiz .q", v).filter((q) => !q.dataset.r), ...$$(".kbox", v).filter((k) => $(".os button:not(:disabled)", k))]
        .filter(vis)
        .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top),
      q = C[0];
    if (!q) return;
    const L = q.classList.contains("ord") ? $$(".pool button", q) : $$(".os button", q),
      b = L[+e.key - 1];
    if (!b || b.disabled) return;
    e.preventDefault();
    b.click();
    if (q.classList.contains("q") && q.dataset.r) {
      const z = q.closest(".quiz"),
        n = $$(".q", z).find((x) => !x.dataset.r && x.compareDocumentPosition(q) & Node.DOCUMENT_POSITION_PRECEDING);
      if (n) setTimeout(() => n.scrollIntoView({ block: "center", behavior: "smooth" }), 900);
    }
  });
  // günün tekrarı: Boşluk/Enter sonraki soru ya da başlat, D dinle (rakamlar yukarıda)
  addEventListener("keydown", (e) => {
    if (cur != "tekrar" || e.altKey || e.ctrlKey || e.metaKey) return;
    const A = document.activeElement,
      T = A && A.tagName;
    if (T == "INPUT" || T == "SELECT" || T == "TEXTAREA") return;
    const z = $("#rvz"),
      key = e.key.length == 1 ? e.key.toLocaleLowerCase("tr") : e.key;
    if (key == " " || key == "Enter") {
      if (T == "BUTTON" || T == "A") return;
      const x = $(".go2", z) || ($(".pad", z) && $("#rvx .k", z)) || $("#rvz>.cta .btn, #rvz .cta .btn.a", z);
      if (x) {
        e.preventDefault();
        if (!e.repeat) x.click();
      }
      return;
    }
    if (key == "d") {
      const s = $("#rvx .say", z) || $("#rvx [data-say]", z);
      if (s) {
        e.preventDefault();
        s.click();
      }
    }
  });
  // fareyle ya da dokunarak basılan düğme odakta kalmasın: Boşluk/Enter sonra o düğmeyi değil, sayfanın ana işini yapsın
  addEventListener(
    "click",
    (e) => {
      if (!e.detail || !(cur == "yazma" || cur == "kelimeler" || cur == "tekrar" || $("#p-" + cur))) return;
      requestAnimationFrame(() => {
        const A = document.activeElement;
        if (A && A.tagName == "BUTTON" && A.closest("main")) A.blur();
      });
    },
    true,
  );
  // klavye (Yazma): ← → önceki/sonraki işaret, Boşluk ya da Enter ilerletir
  // (çizim varsa denetler, sonuç varsa sonraki adıma geçer, boşsa sesi çalar), ↓ bir daha yaz, ⌫ geri al, Esc temizle, D dinle, G göster
  addEventListener("keydown", (e) => {
    if (cur != "yazma" || yArea == "h" || e.altKey) return;
    const A = document.activeElement,
      T = A && A.tagName;
    if (T == "INPUT" || T == "SELECT" || T == "TEXTAREA") return;
    if (e.ctrlKey || e.metaKey) {
      // Ctrl+Z / Cmd+Z: son çizgiyi geri al
      if (e.key.toLowerCase() == "z" && Y.pad) {
        e.preventDefault();
        Y.pad.undo();
      }
      return;
    }
    const q = $("#yq"),
      rn = $("#yr"),
      key = e.key.length == 1 ? e.key.toLocaleLowerCase("tr") : e.key,
      hit = (x) => {
        if (x && !x.disabled && !x.closest("[hidden]")) {
          e.preventDefault();
          x.click();
          return 1;
        }
      },
      own = !A || A == document.body || !!A.closest("#yp,#yr,#yq .ynav");
    if (key == " " || key == "Enter") {
      if (!own) return;
      e.preventDefault();
      if (e.repeat) return;
      if (hit($(".cta button", rn))) return;
      if (Y.pad && Y.pad.n) {
        Y.pad.check();
        return;
      }
      hit($(".s", q));
      return;
    }
    // 1 2 3: üstünden, noktalardan, ezberden; 0: üçü sırayla
    if (/^[0-3]$/.test(key)) {
      if (!e.repeat) hit($(`.stp [data-lv="${+key - 1}"]`, q));
      return;
    }
    const f = { ArrowLeft: ".pv", ArrowRight: ".sk", d: ".s", g: ".g" }[key];
    if (f) {
      if (!e.repeat || key.startsWith("Arrow")) hit($(f, q));
      return;
    }
    if (key == "ArrowDown" || key == "r") {
      // yeniden yaz: sonuç ya da model ekrandaysa aynı işaret baştan; çizim sürüyorsa alan temizlenir
      if (key == "ArrowDown" && own) e.preventDefault();
      if (e.repeat || hit($(".r", rn))) return;
      if (Y.pad && Y.pad.n) {
        e.preventDefault();
        Y.pad.clear();
      }
      return;
    }
    if (key == "Backspace" && Y.pad) {
      e.preventDefault();
      Y.pad.undo();
      return;
    }
    if ((key == "Escape" || key == "Delete") && Y.pad) {
      e.preventDefault();
      Y.pad.clear();
    }
  });
  $(".ymap").onclick = (e) => {
    const b = e.target.closest("[data-y]");
    if (!b) return;
    const k = b.dataset.y,
      s = $("#ys"),
      n = [...s.options].findIndex((o) => split(o.value).includes(k));
    if (n < 0) return;
    s.selectedIndex = n;
    if (Y.m != "a" && Y.m != "e") ymode("a");
    ydeck(k);
    scrollTo(0, 0);
  };
  let rz;
  addEventListener("resize", () => {
    clearTimeout(rz);
    rz = setTimeout(() => Y.pad && Y.pad.size(), 150);
  });

  // alıştırmalar
  const start = (z) => {
    $$(".q", z).forEach((q) => {
      q.classList.remove("x");
      delete q.dataset.r;
      delete q.dataset.said;
      $(".why", q).hidden = true;
      if (q.classList.contains("ord")) {
        const p = $(".pool", q);
        p.append(...shuf($$("[data-t]", q)));
        $$("button", p).forEach((b) => {
          b.disabled = false;
          b.className = "";
        });
      } else {
        const o = $(".os", q);
        o.append(...shuf($$("button", o)));
        $$("button", o).forEach((b, i) => {
          b.disabled = false;
          b.className = "";
          b.dataset.n = i + 1;
        });
      }
    });
    tally(z);
    const w = $("#weak");
    if (z.dataset.u == "test") w.innerHTML = "";
  };
  function tally(z) {
    const q = $$(".q", z),
      a = q.filter((x) => x.dataset.r),
      g = a.filter((x) => x.dataset.r == "1").length,
      m = $(".msg", z);
    $(".sc", z).textContent = g + " / " + q.length;
    if (a.length < q.length) {
      m.textContent = a.length ? q.length - a.length + " soru kaldı." : "Bir seçeneğe dokun, yanıt hemen görünür.";
      return;
    }
    const ok = g / q.length >= 0.7;
    if (ok) done(z.dataset.u);
    m.textContent = ok ? "Durak tamamlandı." : "Yüzde 70 için biraz daha. Yanlışlarına bakıp baştan çöz.";
    if (z.dataset.u == "test") {
      const c = {};
      q.forEach((x) => {
        if (x.dataset.r == "0") c[x.dataset.tag] = (c[x.dataset.tag] || 0) + 1;
      });
      const M = {
        Kana: "hiragana",
        Tanışma: "tanisma",
        Sayılar: "sayilar",
        Yerler: "yerler",
        Fiiller: "fiiller",
        Davet: "randevu",
        Sıfatlar: "sifatlar",
        Alışveriş: "alisveris",
        Kanji: "kanji",
      };
      const k = Object.entries(c).sort((a, b) => b[1] - a[1]);
      $("#weak").innerHTML = k.length
        ? "<p><strong>Dönmen gereken duraklar:</strong> " +
          k.map(([t, n]) => `<a href="#${M[t]}">${t}</a> (${n} yanlış)`).join(", ") +
          "</p>"
        : "<p><strong>Hepsi doğru.</strong> Sıradaki adım: A2 ve gerçek konuşma.</p>";
    }
  }
  // Sınav: Japonca cümle içeren soru ekrana gelince bir kez kendiliğinden okunur
  const qSay = (q, k) => {
    const x = q.dataset[k];
    if (!x || !canPlay()) return;
    q.dataset.said = "1";
    speak([[x, $(".qs span:last-child", q) || null]]);
  };
  let qV = new Set(),
    qT;
  const qDrain = () => {
    const s = window.speechSynthesis;
    if (!canPlay() || (s && (s.speaking || s.pending))) return;
    const q = [...qV]
      .filter((x) => x.dataset.qs && !x.dataset.said && x.offsetParent)
      .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)[0];
    if (q) qSay(q, "qs");
  };
  const qLater = () => {
    clearTimeout(qT);
    qT = setTimeout(qDrain, 600);
  };
  if (window.IntersectionObserver) {
    const io = new IntersectionObserver(
      (es) => {
        es.forEach((e) => (e.isIntersecting ? qV.add(e.target) : qV.delete(e.target)));
        qLater();
      },
      { threshold: 0.6 },
    );
    $$(".quiz .q").forEach((q) => io.observe(q));
  }
  addEventListener("scroll", qLater, { passive: true });
  $$(".quiz").forEach((z) => {
    start(z);
    z.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b || b.classList.contains("say")) return;
      if (b.classList.contains("again")) {
        start(z);
        z.scrollIntoView({ block: "start" });
        return;
      }
      const q = b.closest(".q");
      if (!q || q.dataset.r) return;
      seen1("qz", z.dataset.u);
      if (b.dataset.ok != null) {
        $$(".os button", q).forEach((x) => {
          x.disabled = true;
          if (x.dataset.ok == "1") x.className = "good";
        });
        if (b.dataset.ok == "0") b.className = "bad";
        q.dataset.r = b.dataset.ok;
        $(".why", q).hidden = false;
        if (b.dataset.ok == "0") miss("quiz", "", { u: z.dataset.u, i: $$(".q", z).indexOf(q) });
        tally(z);
        qSay(q, "as") || qLater();
        return;
      }
      const l = $(".line", q),
        p = $(".pool", q);
      (b.parentNode == p ? l : p).append(b);
      if (!p.children.length) {
        const s = $$("button", l)
            .map((x) => x.dataset.t)
            .join(""),
          ok = q.dataset.ans.split("|").includes(s);
        q.dataset.r = ok ? 1 : 0;
        if (!ok) miss("quiz", "", { u: z.dataset.u, i: $$(".q", z).indexOf(q) });
        $$("button", l).forEach((x) => {
          x.disabled = true;
          x.className = ok ? "good" : "bad";
        });
        $(".why", q).hidden = false;
        tally(z);
        qSay(q, "as");
      }
    });
  });

  // kana sınavı
  $$(".kq").forEach((z) => {
    const v = z.dataset.u,
      box = $(".kbox", z);
    let set = 0,
      rev = 0,
      n,
      g,
      list;
    const pool = () => $$('[data-view="' + v + '"] .kb[data-g="' + set + '"]').map((b) => b.dataset.k);
    const go = () => {
      n = g = 0;
      list = shuf(pool()).slice(0, 10);
      ask();
    };
    const ask = () => {
      if (n == list.length) {
        const ok = g >= 8;
        if (ok && !set) done(v);
        box.innerHTML = `<p class="ask">${g} / ${list.length}</p><p>${ok ? (set ? "Çok iyi." : "Durak tamamlandı.") : "8 doğruya ulaşınca bu tabloyu geçmiş sayılırsın."}</p><p class="cta" style="justify-content:center"><button class="btn">Yeni tur</button></p>`;
        $("button", box).onclick = go;
        return;
      }
      const k = list[n],
        r = I[k].r,
        o = shuf([
          k,
          ...shuf(pool().filter((x) => I[x].r != r))
            .filter((x, i, a) => a.findIndex((y) => I[y].r == I[x].r) == i)
            .slice(0, 3),
        ]);
      box.innerHTML = `<p>${n + 1}. soru, ${g} doğru</p><p class="ask ${rev ? "" : "j"}" ${rev ? "" : 'lang="ja"'}>${rev ? r : k}</p><div class="os">${o.map((x, i) => `<button data-k="${x}" data-n="${i + 1}" class="">${rev ? `<span class="j" lang="ja">${x}</span>` : I[x].r}</button>`).join("")}</div><p class="why"></p>`;
      $$(".os button", box).forEach(
        (b) =>
          (b.onclick = () => {
            const ok = b.dataset.k == k;
            g += ok;
            n++;
            seen1("lk", k);
            $$(".os button", box).forEach((x) => {
              x.disabled = true;
              if (x.dataset.k == k) x.className = "good";
            });
            if (!ok) {
              miss("kana", "", k);
              b.className = "bad";
              $(".why", box).innerHTML = `<span class="j">${k}</span> = ${r}`;
            }
            setTimeout(ask, ok ? 500 : 1700);
          }),
      );
    };
    $$("[data-set]", z).forEach(
      (b) =>
        (b.onclick = () => {
          set = +b.dataset.set;
          $$("[data-set]", z).forEach((x) => x.setAttribute("aria-pressed", x == b));
          go();
        }),
    );
    $(".dir", z).onclick = (e) => {
      rev = !rev;
      e.currentTarget.setAttribute("aria-pressed", rev);
      go();
    };
    go();
  });

  // sayı ve saat
  const put = (el, k, sy) => {
    const s = k.replace(/~/g, " ");
    el.innerHTML = `<button class="say" data-say="${sy}" aria-label="Dinle">${$(".say .ic").outerHTML}</button><div><span class="j" lang="ja">${s}</span><span class="ro">${rom(s.replace(/ /g, "§")).replace(/§/g, " ")}</span></div>`;
  };
  const num = () => {
      const v = $("#num").value,
        n = Math.floor(+v);
      if (v === "" || !(n >= 0 && n <= 99999)) {
        $("#numo").textContent = "0 ile 99.999 arasında bir sayı yaz.";
        return;
      }
      let k = numK(n);
      if ($("#yen").checked) k = k.replace(/よん$/, "よ") + "えん";
      put($("#numo"), k, n + ($("#yen").checked ? "円" : ""));
    },
    clk = () => {
      const [h, m] = $("#clk").value.split(":").map(Number);
      if (h >= 0)
        put(
          $("#clko"),
          timeK(h, m),
          (h < 12 ? "午前" : "午後") +
            (h % 12
              ? (h % 12) + "時" + (m == 30 ? "半" : m ? minT(m) : "")
              : h
                ? "12時" + (m == 30 ? "半" : m ? minT(m) : "")
                : "れいじ" + (m == 30 ? "はん" : m ? minT(m) : "")),
        );
    };
  $("#num").oninput = $("#yen").onchange = num;
  $("#clk").oninput = clk;
  num();
  clk();
  $("#vch").onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    $$("#vch button").forEach((x) => x.setAttribute("aria-pressed", x == b));
    $$("#vout ul").forEach((u, i) => (u.hidden = i != b.dataset.v));
  };

  // sözcükler: her kart üç yerden birinde durur: sıradakiler, tekrar edeceklerim (st.rp), bildiklerim (st.known)
  let deck = [],
    di = 0,
    open = 0,
    src = "d",
    stat = "n",
    said = null;
  const fillU = () => {
    $("#wul").textContent = src == "d" ? "Durak" : "Liste";
    $("#wu").closest("label").hidden = src == "t";
    $("#wu").innerHTML =
      '<option value="">Hepsi</option>' +
      (src == "d"
        ? ST.filter((x) => W.some((w) => w[4] == x[2])).map((x) => `<option value="${x[2]}">${x[2]} ${x[1]}</option>`)
        : LISTS.filter((l) => l[1] == src).map((l) => `<option value="${l[0]}">${l[2]} (${l[3].length})</option>`)
      ).join("");
    $("#wlist").classList.toggle("wide", src == "i" || src == "t");
  };
  const base = () => {
    const v = $("#wu").value;
    return src == "t"
      ? W
      : src == "d"
        ? W.filter((w) => w[4] != "L" && (!v || w[4] == v))
        : [...new Set(LISTS.filter((l) => l[1] == src && (!v || l[0] == v)).flatMap((l) => l[3]))].map((k) => WK[k]);
  };
  const wst = (w) => (st.known[w[5]] ? "b" : st.rp[w[5]] ? "r" : "n"),
    wf = () => base().filter((w) => wst(w) == stat);
  // Japonca yüz ilk kez göründüğünde ses kendiliğinden çalar; yinelemek için Dinle
  const wsay = () => {
    const w = deck[di];
    if (!w || cur != "kelimeler" || $("#card").hidden || st.rv || open || said == di + w[5] || !canPlay()) return;
    said = di + w[5];
    speak([[w[3], $("#card .s")]]);
  };
  const wgo = (i) => {
    di = Math.max(0, Math.min(i, deck.length));
    open = 0;
    said = null;
    card();
    const f = $("#card .fc");
    if (f && document.activeElement == document.body) f.focus({ preventScroll: true });
  };
  const cnt = () => {
    const B = base(),
      n = { n: 0, r: 0, b: 0 };
    B.forEach((w) => n[wst(w)]++);
    $$("#wst button").forEach((x) => {
      x.querySelector("b").textContent = n[x.dataset.t];
      x.setAttribute("aria-pressed", x.dataset.t == stat);
    });
    return n;
  };
  const card = () => {
    const n = cnt(),
      w = deck[di],
      c = $("#card");
    if (!w) {
      const done = deck.length > 0,
        go = (s) => {
          stat = s;
          mk();
        };
      c.innerHTML = `<div class="fc"><p class="t">${done ? `Yığını bitirdin: ${deck.length} kart.` : stat == "n" ? (n.r + n.b ? "Bu listede sıradaki kart kalmadı." : "Bu listede kart yok.") : stat == "r" ? "Tekrar edeceğin kart yok. “Tekrar sor” dediklerin burada toplanır." : "Henüz “Biliyorum” dediğin kart yok."}</p><p>Bu listede ${n.b} biliyorum, ${n.r} tekrar edilecek, ${n.n} sıradaki.</p><div class="cta" style="justify-content:center">${done ? '<button class="btn ghost b">← Son karta dön</button>' : ""}${n.r && !(stat == "r" && !done) ? `<button class="btn r">Tekrar edeceklerim (${n.r})</button>` : ""}${done ? '<button class="btn ghost a">Baştan, karıştırarak</button>' : ""}${stat != "n" && n.n ? '<button class="btn ghost q">Sıradakilere dön</button>' : ""}${!done && stat == "n" && n.r + n.b ? '<button class="btn ghost z">Bu listeyi sıfırla</button>' : ""}</div></div>`;
      const on = (s, f) => {
        const x = $(s, c);
        if (x) x.onclick = f;
      };
      on(".b", () => wgo(deck.length - 1));
      on(".r", () => go("r"));
      on(".a", mk);
      on(".q", () => go("n"));
      on(".z", () => {
        base().forEach((w) => {
          delete st.known[w[5]];
          delete st.rp[w[5]];
        });
        save();
        mk();
      });
      return;
    }
    const k = w[5],
      s = wst(w),
      ja = `<span class="j ${k.length > 8 ? "lg" : ""}" lang="ja">${w[0]}</span><span class="ro">${w[1]}</span>`,
      tr = `<span class="t ${st.rv ? "f" : ""}">${w[2]}</span>`;
    c.innerHTML = `<button class="fc" aria-label="Kartı çevir">${s == "n" ? "" : `<span class="tag ${s}">${s == "b" ? "biliyorum" : "tekrar"}</span>`}${st.rv ? tr + (open ? ja : "") : ja + (open ? tr : "")}</button>
 <div class="wnav"><button class="btn ghost pv" ${di ? "" : "disabled"} aria-label="Önceki kart">← Önceki</button><span class="pos" aria-live="polite">${di + 1} / ${deck.length}</span><button class="btn ghost sx" aria-label="Sonraki kart">Sonraki →</button></div>
 <div class="cta"><button class="btn ghost s" ${st.rv && !open ? "disabled" : ""}>${$(".say .ic").outerHTML} Dinle</button><button class="btn ghost n">Tekrar sor <kbd class="khint">↓</kbd></button><button class="btn y">Biliyorum <kbd class="khint">↑</kbd></button></div>
 <p class="note">Karta dokununca ${st.rv ? "Japoncası" : "Türkçesi"} açılır. “Tekrar sor” ve “Biliyorum” kartı o listeye koyup sıradakine geçer; oklar durumunu değiştirmeden gezdirir.<span class="thint"> Kartı sağa kaydırmak “Biliyorum”, sola kaydırmak “Tekrar sor” demektir.</span><span class="khint"> Klavye: Boşluk çevirir, ← → önceki/sonraki, ↑ Biliyorum, ↓ Tekrar sor, D dinle.</span></p>`;
    $(".fc", c).onclick = () => {
      open = !open;
      seen1("ws", k);
      card();
      $(".fc", c).focus({ preventScroll: true });
      // Japonca yüze her dönüşte ses: ters yönde açılınca, düz yönde kapanınca
      if (canPlay() && (st.rv ? open : !open)) {
        said = di + k;
        speak([[w[3], $("#card .s")]]);
      }
    };
    $(".s", c).onclick = (e) => speak([[w[3], e.currentTarget]]);
    $(".pv", c).onclick = () => wgo(di - 1);
    $(".sx", c).onclick = () => {
      seen1("ws", k);
      wgo(di + 1);
    };
    // Tekrar sor: kart “Tekrar edeceklerim”e gider. Biliyorum: “Bildiklerim”e gider. İkisi de ilerler; geri dönüp değiştirebilirsin.
    const nx = (to) => {
      const was = wst(w);
      seen1("ws", k);
      delete st.known[k];
      delete st.rp[k];
      if (to == "b") {
        st.known[k] = 1;
        // öğrenme isteğiyle girmişse defterden de çıkar
        const z = st.err[eKey("w", "", k)];
        if (z && z.lrn) delete st.err[eKey("w", "", k)];
      } else {
        st.rp[k] = 1;
        if (was != "r") {
          mLrn = 1;
          miss("w", "", k);
          mLrn = 0;
        }
      }
      save();
      tick("h");
      stamps();
      wl();
      wgo(di + 1);
    };
    $(".n", c).onclick = () => nx("r");
    $(".y", c).onclick = () => nx("b");
    wsay();
  };
  // klavye (Sözcükler, kart görünümü)
  addEventListener("keydown", (e) => {
    if (cur != "kelimeler" || $("#card").hidden || e.altKey || e.ctrlKey || e.metaKey) return;
    const A = document.activeElement,
      T = A && A.tagName;
    if (T == "INPUT" || T == "SELECT" || T == "TEXTAREA") return;
    const c = $("#card"),
      key = e.key.length == 1 ? e.key.toLocaleLowerCase("tr") : e.key,
      own = !A || A == document.body || c.contains(A),
      hit = (s) => {
        const x = $(s, c);
        if (x && !x.disabled) {
          e.preventDefault();
          if (!e.repeat || /Left|Right/.test(key)) x.click();
          return 1;
        }
      };
    if (key == " " || key == "Enter") {
      if (!own) return;
      e.preventDefault();
      if (e.repeat) return;
      const f = $("button.fc", c);
      if (f) f.click();
      else {
        const x = $(".cta .btn", c);
        if (x) x.click();
      }
      return;
    }
    const f = { ArrowLeft: ".pv", ArrowRight: ".sx", ArrowUp: ".y", k: ".y", ArrowDown: ".n", t: ".n", d: ".s" }[key];
    if (f) hit(f);
  });
  const mk = () => {
    deck = shuf(wf());
    di = 0;
    open = 0;
    said = null;
    card();
    wl();
  };
  const wl = () => {
    const q = $("#ws").value.trim().toLocaleLowerCase("tr"),
      f = (s) =>
        s
          .toLocaleLowerCase("tr")
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/ı/g, "i"),
      ok = (w) => (stat == "n" || wst(w) == stat) && (!q || f(w[2]).includes(f(q)) || f(w[1]).includes(f(q)) || w[5].includes(q)),
      li = (w) => {
        const s = wst(w);
        return `<li><button data-say="${w[3]}"><span class="j" lang="ja">${w[0]}</span><span class="ro">${w[1]}</span><span class="t">${w[2]}</span>${s == "n" ? "" : `<span class="tag ${s}">${s == "b" ? "biliyorum" : "tekrar"}</span>`}</button></li>`;
      };
    const h =
      (src == "i" || src == "g") && !$("#wu").value
        ? LISTS.filter((l) => l[1] == src)
            .map((l) => {
              const x = l[3].map((k) => WK[k]).filter(ok);
              return x.length ? `<li class="gh">${l[2]}</li>` + x.map(li).join("") : "";
            })
            .join("")
        : base().filter(ok).map(li).join("");
    $("#wln").textContent =
      stat == "n"
        ? "Bütün kartlar görünür; durumu olanlar etiketlidir."
        : stat == "r"
          ? "Yalnızca “Tekrar sor” dediklerin."
          : "Yalnızca “Biliyorum” dediklerin.";
    $("#wlist").innerHTML =
      h || `<li>${q ? "Eşleşen sözcük yok." : stat == "r" ? "Tekrar edeceğin kart yok." : "Henüz bildiğin kart yok."}</li>`;
  };
  $("#wsrc").onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    src = b.dataset.s;
    $$("#wsrc button").forEach((x) => x.setAttribute("aria-pressed", x == b));
    fillU();
    mk();
  };
  fillU();
  $("#wst").onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    stat = b.dataset.t;
    mk();
  };
  $("#wdir").onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    st.rv = +b.dataset.d;
    save();
    open = 0;
    said = null;
    dirP();
    card();
  };
  const dirP = () => $$("#wdir button").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.d == (st.rv || 0)));
  dirP();
  $("#ws").oninput = wl;
  // liste seçilince odak menüde kalmasın; yoksa ↑ ↓ kart yerine menüyü oynatır
  $("#wu").onchange = () => {
    $("#wu").blur();
    mk();
  };
  $("#wm").onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    $$("#wm button").forEach((x) => x.setAttribute("aria-pressed", x == b));
    $("#card").hidden = $("#wdir").hidden = b.dataset.m == "l";
    $("#wl").hidden = b.dataset.m != "l";
    wsay();
  };
  addEventListener(
    "pointerdown",
    (e) => {
      if (!e.target.closest("button,a,select,input")) setTimeout(wsay, 0);
    },
    { once: true },
  );

  // ---------- Pratik etkinlikleri ----------
  const R = (n) => (Math.random() * n) | 0,
    one1 = (a) => a[R(a.length)],
    strip = (s) => s.replace(/[{}]/g, ""),
    jpt = (m) => m.replace(/\{ME\}/g, st.me && st.me.k ? "^" + st.me.k : "^さくら"),
    JJ = (m) => J(jpt(m)),
    sayOf = (m) => jp(jpt(m)).say,
    isJ = (s) => /[぀-ヿ一-鿿]/.test(s);
  const sayBtn = (m) => `<button class="say" data-say="${esc(sayOf(m))}" aria-label="Dinle">${IC}</button>`,
    IC = $(".say .ic").outerHTML;
  const trOf = (s) => esc(s).replace(/\{([^}]*)\}/g, '<b class="p">$1</b>');
  const plain = (w) => w[5],
    uw = (u) => {
      const c = ST.find((s) => s[0] == u)[2];
      return W.filter((w) => w[4] == c && !/〜/.test(w[5]));
    };
  const actDone = (u, a) => {
    tick("g");
    const k = u + "." + a;
    if (!st.act[k]) {
      st.act[k] = 1;
      save();
      paint();
    }
  };
  const bar = (i, n, g) =>
    `<div class="pbar" role="img" aria-label="${i} / ${n}"><i style="width:${(100 * i) / n}%"></i></div><p class="note">${Math.min(i + 1, n)} / ${n}${g != null ? `, ${g} doğru` : ""}</p>`;
  // ortak tur: gen() soruları verir, draw(kutu, soru, bitir) çizer
  // bir soruyu çizer, yanıtı ve "Sonraki" düğmesini yönetir
  // hata defteri için: son dokunulan şık ve açıklama, düz yazı olarak
  let lastB = null,
    lastM = null;
  const plainT = (x) => x.replace(/[<>&]/g, "").replace(/\s+/g, " ").trim().slice(0, 300),
    btx = (b) => {
      const g = (s) => ($(s, b) ? $(s, b).textContent.trim() : ""),
        j = g(".j") || (b.classList.contains("j") ? b.textContent.trim() : ""),
        r = g(".ro") || (I[j] ? I[j].r : ""),
        t = g(".t");
      return j ? j + (r ? " (" + r + ")" : "") + (t ? ": " + t : "") : b.textContent.trim();
    },
    given = () => {
      const b = lastB;
      lastB = null;
      if (!b) return "";
      const l = b.closest(".line"),
        z = b.closest(".tiles");
      if (l)
        return plainT(
          $$("button", l)
            .map((x) => ($(".j", x) || x).textContent.trim())
            .join(" "),
        );
      if (z)
        return plainT(
          $$(".slots button", z.parentNode)
            .map((x) => x.textContent)
            .join(""),
        );
      return plainT(btx(b));
    },
    msgT = (h) => {
      const d = document.createElement("div");
      d.innerHTML = h || "";
      $$("button", d).forEach((x) => x.remove());
      $$(".t", d).forEach((x) => x.prepend(": "));
      const P = $$(":scope > p", d);
      return P.length > 1
        ? {
            why: plainT(P[0].textContent),
            cor: plainT(
              P.slice(1)
                .map((x) => x.textContent)
                .join(" "),
            ),
          }
        : { why: "", cor: plainT(d.textContent) };
    };
  addEventListener(
    "click",
    (e) => {
      const b = e.target.closest(".os button, .osj .oj, .hos button, .pool button, .tiles button");
      lastB = b && !b.classList.contains("say") ? b : null;
      lastM = null;
    },
    true,
  );
  function ask1(el, draw, q, next, got, go) {
    let once = 0;
    draw($(".bd", el), q, (ok, msg) => {
      if (once) return;
      once = 1;
      lastM = ok ? null : msgT(msg);
      got(ok);
      $(".fd", el).innerHTML =
        `<div class="fb2 ${ok ? "yes" : "no"}"><strong>${yay(ok)}</strong>${msg ? `<div>${msg}</div>` : ""}</div><button class="btn go2">${next}</button>`;
      const b = $(".go2", el);
      b.onclick = go;
      b.focus({ preventScroll: true });
      const r = b.getBoundingClientRect();
      if (r.bottom > innerHeight - navH()) b.scrollIntoView({ block: "end" });
    });
  }
  function round(c, n, gen, draw) {
    if (c.collect) {
      c.gen = gen;
      c.draw = draw;
      return;
    }
    const Q = gen().slice(0, n);
    let i = 0,
      g = 0;
    const nx = () => {
      if (c.dead) return;
      if (i >= Q.length) {
        const ok = g / Q.length >= 0.7;
        if (ok) actDone(c.u, c.a);
        c.el.innerHTML = `<p class="big2">${g} / ${Q.length}</p><p>${ok ? "Etkinlik tamamlandı." : "Yüzde 70’e az kaldı. Bir tur daha dene."}</p><p class="cta"><button class="btn again2">Yeni tur</button>${c.next ? `<button class="btn ghost nexta">Sıradaki: ${c.next[1]}</button>` : ""}</p>`;
        $(".again2", c.el).onclick = () => c.open(c.a);
        const b = $(".nexta", c.el);
        if (b) b.onclick = () => c.open(c.next[0]);
        return;
      }
      c.el.innerHTML = bar(i, Q.length, g) + '<div class="bd"></div><div class="fd" aria-live="polite"></div>';
      const q = Q[i];
      ask1(
        c.el,
        draw,
        q,
        i + 1 < Q.length ? "Sonraki" : "Sonucu gör",
        (ok) => {
          g += ok ? 1 : 0;
          i++;
          seen1("tr", c.u + "." + c.a);
          if (!ok) miss(c.m || c.a, c.m ? "" : c.u, q);
        },
        nx,
      );
    };
    nx();
  }
  // tek seçimli soru: opts [[html, doğru mu, açıklama]]
  function pick1(b, head, opts, end, good, cls = "") {
    b.innerHTML =
      head +
      `<div class="os ${cls}">${shuf(opts.slice())
        .map((o, n) => `<button data-i="${opts.indexOf(o)}" data-n="${n + 1}" ${o[1] ? 'data-ok="1"' : 'data-ok="0"'}>${o[0]}</button>`)
        .join("")}</div>`;
    $$(".os button", b).forEach(
      (x) =>
        (x.onclick = () => {
          $$(".os button", b).forEach((y) => {
            y.disabled = true;
            if (y.dataset.ok == "1") y.classList.add("good");
          });
          const o = opts[x.dataset.i];
          if (!o[1]) x.classList.add("bad");
          end(!!o[1], (o[1] ? "" : o[2] ? `<p>${o[2]}</p>` : "") + (good || ""));
        }),
    );
  }

  const ALT = {
    は: "がもを",
    が: "はもを",
    を: "はがも",
    も: "はがを",
    に: "へはと",
    へ: "にまではから",
    の: "が",
    と: "",
    で: "は",
    から: "",
    まで: "にへは",
    な: "",
    か: "",
    ね: "よ",
    よ: "ね",
  };
  const eks = (u) => {
    const L = u == "ekler" ? Object.values(SN).flat() : SN[u],
      o = [];
    L.forEach(([m, t]) => {
      [...m.matchAll(/\{([^}]+)\}/g)].forEach((x) => {
        const p = x[1],
          end = /^[。！]*$/.test(m.slice(x.index + x[0].length).split(" ")[0]) && "かねよ".includes(p);
        if (ALT[p] == null || (p == "な" && 0)) return;
        let pool = (end ? ["か", "ね", "よ"] : ["は", "を", "に", "で", "の", "と", "から", "まで", "が", "へ", "も"]).filter(
          (q) => q != p && !(ALT[p].includes(q) && q != "まで" && q != "から") && !(p == "へ" && (q == "まで" || q == "から")),
        );
        if (end && p != "か") pool = ["か"];
        if (p == "を" && /おねがい|まがって/.test(m)) pool = pool.filter((q) => q != "で");
        if (p == "な") pool = ["の", "に", "を"];
        o.push({ m, t, p, i: x.index, pool });
      });
    });
    return o;
  };

  const ACT = {
    sohbet(c) {
      const D = CHAT[c.u];
      let i = 0,
        g = 0,
        log = "";
      const name = (st.me && st.me.n) || "Sen";
      const bub = (me, m, t, hid) =>
        `<div class="bb ${me ? "mine" : ""}"><span class="who">${me ? esc(name) : D.w}</span><div>${isJ(m) ? JJ(m) : m}${t ? (hid ? `<button class="tl">Çeviriyi göster</button><span class="t" hidden>${t}</span>` : `<span class="t">${t}</span>`) : ""}</div>${isJ(m) ? sayBtn(m) : ""}</div>`;
      const wire = () =>
        $$(".tl", c.el).forEach(
          (b) =>
            (b.onclick = () => {
              b.nextElementSibling.hidden = false;
              b.remove();
            }),
        );
      const step = () => {
        const s = D.s[i];
        if (!s) {
          log += bub(0, D.e[0], D.e[1]);
          const ok = g / D.s.length >= 0.5;
          if (ok) actDone(c.u, c.a);
          c.el.innerHTML = `<div class="chat">${log}</div><p class="big2">${g} / ${D.s.length}</p><p>${ok ? "Konuşmayı tamamladın. Şimdi bir kez de yüksek sesle oyna." : "Konuşma bitti. İlk denemede doğru sayını artırmak için yeniden oyna."}</p><p class="cta"><button class="btn again2">Yeniden oyna</button>${c.next ? `<button class="btn ghost nexta">Sıradaki: ${c.next[1]}</button>` : ""}</p>`;
          wire();
          $(".again2", c.el).onclick = () => c.open(c.a);
          const b = $(".nexta", c.el);
          if (b) b.onclick = () => c.open(c.next[0]);
          return;
        }
        log += bub(0, s[0], s[1], 1);
        let bad = 0;
        const os = shuf(s[3].map((o, k) => [o, k]));
        c.el.innerHTML = `${i ? "" : `<p>${D.t}</p>` + (!st.me && JSON.stringify(D.s).includes("{ME}") ? '<p class="note">Bu konuşmada adın Sakura. Kendi adını kullanmak için önce “Kendini tanıt” etkinliğinde adını yaz.</p>' : "")}<div class="chat">${log}</div><p class="task">${s[2]}</p><div class="os col">${os.map(([o, k]) => `<button data-k="${k}">${isJ(o[0]) ? JJ(o[0]) : o[0]}</button>`).join("")}</div><div class="fd" aria-live="polite"></div>`;
        wire();
        if (i) speak([[sayOf(s[0])]]);
        $$(".os button", c.el).forEach(
          (b) =>
            (b.onclick = () => {
              seen1("tr", c.u + ".sohbet");
              const o = s[3][b.dataset.k];
              if (b.dataset.k != "0") {
                if (!bad) miss("chat", "", { u: c.u, i });
                bad = 1;
                b.disabled = true;
                b.classList.add("bad");
                $(".fd", c.el).innerHTML = `<div class="fb2 no"><strong>Olmadı</strong><div>${o[1]}</div></div>`;
                return;
              }
              if (!bad) g++;
              if (isJ(o[0])) log += bub(1, o[0]);
              i++;
              step();
              const l = $$(".bb", c.el).pop().getBoundingClientRect();
              if (l.top < 110 || l.bottom > innerHeight - navH()) $$(".bb", c.el).pop().scrollIntoView({ block: "center" });
            }),
        );
      };
      step();
    },

    esle(c) {
      const kana = { hiragana: 0, katakana: 0, kanji: 1 }[c.u] != null;
      let P;
      if (kana) {
        const pool = $$('[data-view="' + c.u + '"] .kb')
          .filter((b) => c.u == "kanji" || b.dataset.g == "0")
          .map((b) => b.dataset.k)
          .filter((k) => !"をヲ".includes(k));
        P = shuf(pool)
          .slice(0, 8)
          .map((k) => [
            `<span class="j" lang="ja">${k}</span>`,
            I[k].r,
            c.u == "kanji" ? I[k].e[2] : kSay(k),
            c.u == "kanji" ? "kj" : "kana",
            k,
          ]);
      } else {
        const s = {};
        P = shuf(uw(c.u))
          .filter((w) => !s[w[2]] && (s[w[2]] = 1))
          .slice(0, 6)
          .map((w) => [`<span class="j" lang="ja">${w[0]}</span><span class="ro">${w[1]}</span>`, w[2], w[3], "w", w[5]]);
      }
      let sel = null,
        left = P.length,
        bad = 0,
        t0 = Date.now();
      c.el.innerHTML = `<div class="mt2"><div>${shuf(P.map((p, i) => i))
        .map((i) => `<button data-s="a" data-i="${i}">${P[i][0]}</button>`)
        .join("")}</div><div>${shuf(P.map((p, i) => i))
        .map((i) => `<button data-s="b" data-i="${i}">${P[i][1]}</button>`)
        .join("")}</div></div><p class="note" aria-live="polite">Soldan birini, sağdan karşılığını seç.</p>`;
      $(".mt2", c.el).onclick = (e) => {
        const b = e.target.closest("button");
        if (!b || b.disabled) return;
        if (b.dataset.s == "a") speak([[P[b.dataset.i][2]]]);
        if (!sel || sel.dataset.s == b.dataset.s) {
          if (sel) sel.classList.remove("sel2");
          sel = sel == b ? null : b;
          if (sel) sel.classList.add("sel2");
          return;
        }
        const a = sel;
        sel = null;
        a.classList.remove("sel2");
        if (a.dataset.i == b.dataset.i) {
          const y = P[a.dataset.i];
          seen1(y[3] == "w" ? "ws" : "lk", y[4]);
          [a, b].forEach((x) => {
            x.disabled = true;
            x.classList.add("good");
          });
          if (!--left) {
            const s = Math.round((Date.now() - t0) / 1000);
            actDone(c.u, c.a);
            $(".note", c.el).outerHTML =
              `<p class="big2">${s} saniye</p><p>${bad ? bad + " yanlış eşleşme. Bir turda sıfıra indirmeyi dene." : "Hiç yanlış yapmadan bitirdin."}</p><p class="cta"><button class="btn again2">Yeni tur</button>${c.next ? `<button class="btn ghost nexta">Sıradaki: ${c.next[1]}</button>` : ""}</p>`;
            $(".again2", c.el).onclick = () => c.open(c.a);
            const n = $(".nexta", c.el);
            if (n) n.onclick = () => c.open(c.next[0]);
          }
        } else {
          bad++;
          const x = P[(a.dataset.s == "a" ? a : b).dataset.i];
          miss(x[3], "", x[4]);
          [a, b].forEach((x) => {
            x.classList.add("bad");
            setTimeout(() => x.classList.remove("bad"), 450);
          });
        }
      };
    },

    ek(c) {
      round(
        c,
        8,
        () => {
          const s = {};
          return shuf(eks(c.u)).filter((q) => (s[q.m] = (s[q.m] || 0) + 1) < 2);
        },
        (b, q, end) => {
          const m = q.m.slice(0, q.i) + "＿" + q.m.slice(q.i + q.p.length + 2),
            o = [q.p, ...shuf(q.pool.slice()).slice(0, 3)];
          pick1(
            b,
            `<p class="qj">${JJ(m)}</p><p class="qt">${strip(q.t)}</p>`,
            o.map((p) => [J("{" + p + "}"), p == q.p]),
            end,
            `<p>${JJ(q.m)} ${sayBtn(q.m)}<span class="t">${trOf(q.t)}</span></p>`,
            "bigo",
          );
        },
      );
    },

    dinle(c) {
      round(
        c,
        8,
        () => {
          const a = uw(c.u),
            l = DL[c.u];
          return shuf([
            ...shuf(a.slice())
              .slice(0, 5)
              .map((w) => ({
                k: 0,
                w: w[5],
                o: shuf(a.filter((x) => x[2] != w[2]))
                  .slice(0, 2)
                  .map((x) => x[5]),
              })),
            ...shuf(l.slice())
              .slice(0, 3)
              .map(([m, t]) => ({ k: 1, m, t, o: shuf(l.filter((x) => x[1] != t && x[0] != m)).slice(0, 2) })),
          ]);
        },
        (b, q, end) => {
          const X = q.k
              ? [[J(q.m), strip(q.t), jp(q.m).say], ...q.o.map(([m, t]) => [J(m), strip(t)])]
              : [q.w, ...q.o].map((k) => {
                  const w = W.find((w) => w[5] == k);
                  return [`<span class="j" lang="ja">${w[0]}</span> <span class="ro">${w[1]}</span>`, w[2], w[3]];
                }),
            h = X[0];
          pick1(
            b,
            `<p class="cta" style="margin:0"><button class="btn ply">${IC} Dinle</button><button class="btn ghost shw">Yazıyı göster</button></p><p class="qj" hidden>${h[0]}</p>`,
            X.map((x, i) => [x[1], !i, `Bu “${x[1]}” olsaydı şöyle derdi: ${x[0]}`]),
            end,
            `<p>${h[0]}<span class="t">${h[1]}</span></p>`,
            "col",
          );
          const p = $(".ply", b);
          p.onclick = () => speak([[h[2], p]]);
          $(".shw", b).onclick = (e) => {
            $(".qj", b).hidden = false;
            e.currentTarget.remove();
          };
          p.click();
          if (!pick()) $(".shw", b).click();
        },
      );
    },

    tile(c) {
      round(
        c,
        6,
        () =>
          shuf(
            uw(c.u)
              .filter((w) => /^[ぁ-んァ-ヴー]{2,7}$/.test(w[5]))
              .map((w) => w[5]),
          ),
        (b, k0, end) => {
          const w = W.find((w) => w[5] == k0),
            cs = [...w[5]],
            k = /[ァ-ヴ]/.test(w[5]),
            al = [
              ...(k
                ? "アイウエオカキクケコサシスセソタチツテトナニノハヒフマミムメモラリルレロン"
                : "あいうえおかきくけこさしすせそたちつてとなにのはひふまみむめもらりるれろん"),
            ].filter((x) => !cs.includes(x)),
            ts = shuf([...cs, ...shuf(al).slice(0, 3)]);
          b.innerHTML = `<p class="qt">${w[2]}</p><p class="cta" style="margin-top:6px"><button class="btn ghost ply">${IC} Dinle</button><button class="btn ghost hnt">İpucu</button></p><div class="slots">${cs.map(() => '<button class="j" lang="ja" aria-label="boş kutu"></button>').join("")}</div><div class="tiles">${ts.map((t, i) => `<button class="j" lang="ja" data-i="${i}">${t}</button>`).join("")}</div>`;
          const A = Array(cs.length).fill(null),
            S2 = $$(".slots button", b),
            T2 = $$(".tiles button", b);
          let over = 0;
          $(".ply", b).onclick = (e) => speak([[w[3], e.currentTarget]]);
          $(".hnt", b).onclick = (e) => {
            e.currentTarget.outerHTML = `<span class="ro2">${w[1]}</span>`;
          };
          const dr = () => {
            S2.forEach((s, i) => (s.textContent = A[i] == null ? "" : ts[A[i]]));
            T2.forEach((t, i) => (t.disabled = over || A.includes(i)));
          };
          T2.forEach(
            (t, i) =>
              (t.onclick = () => {
                const e = A.indexOf(null);
                if (e < 0) return;
                A[e] = i;
                dr();
                if (!A.includes(null)) {
                  over = 1;
                  dr();
                  const ok = A.map((i) => ts[i]).join("") == w[5];
                  S2.forEach((s, i) => s.classList.add(ts[A[i]] == cs[i] ? "good" : "bad"));
                  speak([[w[3]]]);
                  end(ok, `<p><span class="j" lang="ja">${w[0]}</span> <span class="ro">${w[1]}</span><span class="t">${w[2]}</span></p>`);
                }
              }),
          );
          S2.forEach(
            (s, i) =>
              (s.onclick = () => {
                if (!over) {
                  A[i] = null;
                  dr();
                }
              }),
          );
        },
      );
    },

    cift(c) {
      round(
        c,
        8,
        () =>
          shuf(MINP.slice())
            .slice(0, 8)
            .map((p) => ({ p, k: R(2) })),
        (b, { p, k }, end) => {
          const w = [
              [p[0], p[1]],
              [p[2], p[3]],
            ],
            h = (x) => `${J(x[0])}<span class="t">${x[1]}</span>`;
          pick1(
            b,
            `<p class="cta" style="margin:0"><button class="btn ply">${IC} Dinle</button><button class="btn ghost shw">Ses yoksa okunuşu göster</button></p><p class="qj" hidden>${rom(w[k][0])}</p><p class="qt">Hangisini duydun?</p>`,
            w.map((x, i) => [h(x).replace(/<span class="ro">.*?<\/span>/, ""), i == k]),
            end,
            w.map((x) => `<p>${J(x[0])} ${sayBtn(x[0])} ${x[1]}</p>`).join("") + "<p>İkisini art arda dinle: fark yalnızca uzunlukta.</p>",
            "two2",
          );
          const a = $(".ply", b);
          a.onclick = () => speak([[sayOf(w[k][0]), a]]);
          $(".shw", b).onclick = (e) => {
            $(".qj", b).hidden = false;
            e.currentTarget.remove();
          };
          a.click();
          if (!pick()) $(".shw", b).click();
        },
      );
    },

    tahmin(c) {
      const a = uw("katakana");
      round(
        c,
        10,
        () => shuf(a.map((w) => w[5])),
        (b, k0, end) => {
          const w = W.find((w) => w[5] == k0);
          pick1(
            b,
            `<p class="qj xl"><span class="j" lang="ja">${w[0]}</span></p><p class="qt">Sesli oku. Hangi sözcük?</p>`,
            [
              [w[2], 1],
              ...shuf(a.filter((x) => x != w))
                .slice(0, 3)
                .map((x) => [x[2], 0]),
            ],
            end,
            `<p><span class="j" lang="ja">${w[0]}</span> <button class="say" data-say="${w[3]}" aria-label="Dinle">${IC}</button> <strong>${w[1]}</strong>: ${w[2]}</p>`,
          );
        },
      );
    },

    kart(c) {
      const CN = [
          ["^トルコ", "Türkiye", "Türkiye’den"],
          ["^ドイツ", "Almanya", "Almanya’dan"],
          ["^オランダ", "Hollanda", "Hollanda’dan"],
          ["^フランス", "Fransa", "Fransa’dan"],
          ["^イギリス", "Birleşik Krallık", "Birleşik Krallık’tan"],
          ["^アメリカ", "ABD", "ABD’den"],
        ],
        JB = [
          ["がくせい", "öğrenci"],
          ["だいがくせい", "üniversite öğrencisi"],
          ["せんせい", "öğretmen"],
          ["かいしゃいん", "şirket çalışanı"],
          ["いしゃ", "doktor"],
          ["かんごし", "hemşire"],
          ["エンジニア", "mühendis"],
          ["デザイナー", "tasarımcı"],
          ["パイロット", "pilot"],
          ["けいさつかん", "polis"],
        ];
      const m = st.me || { n: "", c: 0, j: 0 },
        op = (a, i) => a.map((x, k) => `<option value="${k}" ${k == i ? "selected" : ""}>${x[1]}</option>`).join("");
      c.el.innerHTML = `<p>Bilgilerini gir; Japonca tanıtımın hemen hazırlansın. Adını yazarsan tanıtıma ve konuşma etkinliğine eklenir.</p><div class="tools"><div class="tool"><label for="kn">Adın</label><input id="kn" type="text" maxlength="20" autocomplete="off" placeholder="Adını yaz" value="${esc(m.n)}"><label for="kc">Nereden geldin?</label><select id="kc">${op(CN, m.c)}</select><label for="kj">İşin</label><select id="kj">${op(JB, m.j)}</select></div><div class="idc"><ol></ol><p class="cta"><button class="btn ply">${IC} Tanıtımı dinle</button><button class="btn ghost hid">Gizle, ezberden söyle</button></p></div></div><p class="note">Adının yazımı sese göre yaklaşık hazırlanır. Japonya’da bir kayıt açtırırken kendi seçtiğin yazımı hep aynı biçimde kullan.</p>`;
      let L = [];
      const upd = () => {
        const n = $("#kn").value.trim(),
          k = n ? tr2k(n) : "",
          co = +$("#kc").value,
          j = +$("#kj").value;
        if (k) st.me = { n, k, c: co, j };
        else delete st.me;
        save();
        L = [
          ["はじめまして。", "Memnun oldum."],
          ...(k ? [["わたし{は} ^" + k + "_です。", "Ben " + n + "."]] : []),
          [CN[co][0] + "{から} きました。", CN[co][2] + " geldim."],
          [JB[j][0] + "_です。", "Mesleğim: " + JB[j][1] + "."],
          ["よろしく おねがいします。", "Tanıştığımıza memnun oldum."],
        ];
        $(".idc ol", c.el).innerHTML = L.map(([a, b]) => `<li>${J(a)}<span class="t">${esc(b)}</span></li>`).join("");
      };
      upd();
      ["#kn", "#kc", "#kj"].forEach((x) => ($(x).oninput = upd));
      $(".ply", c.el).onclick = () => {
        const li = $$(".idc li", c.el);
        speak(L.map(([a], i) => [jp(a).say, li[i]]));
        actDone(c.u, c.a);
      };
      $(".hid", c.el).onclick = (e) => {
        const o = $(".idc ol", c.el),
          h = o.classList.toggle("hide");
        e.currentTarget.textContent = h ? "Yazıyı geri getir" : "Gizle, ezberden söyle";
        if (h) actDone(c.u, c.a);
      };
    },

    saat(c) {
      round(
        c,
        6,
        () => Array.from({ length: 6 }, (_, i) => [1 + R(12), i < 2 ? one1([0, 30]) : 5 * R(12)]),
        (b, [h, m], end) => {
          const k = timeK(h == 12 ? 12 : h, m).replace(/^ご(ぜん|ご) /, "");
          let H = 12,
            M = 0,
            drag = 0;
          b.innerHTML = `<p class="qj">${J(k)} <button class="say" data-say="${h}時${m == 30 ? "半" : m ? m + "分" : ""}" aria-label="Dinle">${IC}</button></p><div class="clk"><svg viewBox="0 0 200 200" role="img" aria-label="Saat"><circle class="cf" cx="100" cy="100" r="94"/>${Array.from({ length: 60 }, (_, i) => `<path class="ck${i % 5 ? "" : " c5"}" d="M100 ${i % 5 ? 12 : 10}V${i % 5 ? 16 : 20}" transform="rotate(${i * 6} 100 100)"/>`).join("")}${Array.from({ length: 12 }, (_, i) => `<text x="${100 + 70 * Math.sin(((i + 1) * Math.PI) / 6)}" y="${100 - 70 * Math.cos(((i + 1) * Math.PI) / 6) + 6}">${i + 1}</text>`).join("")}<path class="hh" d="M100 108V56"/><path class="hm" d="M100 112V26"/><circle class="cc" cx="100" cy="100" r="6"/></svg><div class="cb"><p><span>Saat</span><button data-d="h-" aria-label="Saati azalt">−</button><button data-d="h+" aria-label="Saati artır">+</button></p><p><span>Dakika</span><button data-d="m-" aria-label="Dakikayı azalt">−</button><button data-d="m+" aria-label="Dakikayı artır">+</button></p><button class="btn chk2">Denetle</button></div></div><p class="note">İbreleri sürükle ya da düğmeleri kullan.</p>`;
          const s = $("svg", b),
            dr = () => {
              $(".hh", b).setAttribute("transform", `rotate(${(H % 12) * 30 + M / 2} 100 100)`);
              $(".hm", b).setAttribute("transform", `rotate(${M * 6} 100 100)`);
            };
          dr();
          let over = 0;
          const ang = (e) => {
            const r = s.getBoundingClientRect(),
              x = ((e.clientX - r.left) / r.width) * 200 - 100,
              y = ((e.clientY - r.top) / r.height) * 200 - 100;
            return [((Math.atan2(x, -y) * 180) / Math.PI + 360) % 360, Math.hypot(x, y)];
          };
          const mv = (e) => {
            const a = ang(e)[0];
            if (drag == "m") M = (Math.round(a / 30) * 5) % 60;
            else H = Math.round((a - M / 2 + 360) / 30) % 12 || 12;
            dr();
          };
          s.onpointerdown = (e) => {
            if (over) return;
            e.preventDefault();
            const [a, r] = ang(e),
              df = (p, q) => Math.min((p - q + 360) % 360, (q - p + 360) % 360);
            const dm = df(a, M * 6),
              dh = df(a, (H % 12) * 30 + M / 2);
            drag = r > 58 ? "m" : dh <= dm ? "h" : "m";
            try {
              s.setPointerCapture(e.pointerId);
            } catch (_) {}
            mv(e);
          };
          s.onpointermove = (e) => drag && mv(e);
          s.onpointerup = s.onpointercancel = () => (drag = 0);
          $$("[data-d]", b).forEach(
            (x) =>
              (x.onclick = () => {
                if (over) return;
                const d = x.dataset.d;
                if (d == "h+") H = (H % 12) + 1;
                if (d == "h-") H = ((H + 10) % 12) + 1;
                if (d == "m+") M = (M + 5) % 60;
                if (d == "m-") M = (M + 55) % 60;
                dr();
              }),
          );
          $(".chk2", b).onclick = (e) => {
            over = 1;
            e.currentTarget.disabled = true;
            const ok = H % 12 == h % 12 && M == m,
              k2 = timeK(H, M).replace(/^ご(ぜん|ご) /, ""),
              f = (h, m) => h + "." + String(m).padStart(2, "0");
            end(ok, ok ? `<p>${J(k)}: ${f(h, m)}</p>` : `<p>İstenen ${f(h, m)}. Senin kurduğun ${f(H, M)}: ${J(k2)}</p>`);
          };
        },
      );
    },

    kasa(c) {
      round(
        c,
        6,
        () => Array.from({ length: 6 }, (_, i) => (i < 2 ? 100 * (1 + R(9)) : 10 * (11 + R(380)))),
        (b, p, end) => {
          const V = [1000, 500, 100, 50, 10],
            n = V.map(() => 0),
            k = numK(p) + "えん";
          b.innerHTML = `<p class="qj">${J(k.replace("~", ""))} <button class="say" data-say="${p}円" aria-label="Dinle">${IC}</button></p><p>Tutarı tam öde. Paraya dokununca tepsiye gider, tepsidekine dokununca geri gelir.</p><div class="mon">${V.map((v, i) => `<button class="${v == 1000 ? "nt" : "cn c" + v}" data-i="${i}" aria-label="${v} yen ekle">${v}</button>`).join("")}</div><div class="tray" aria-label="Tepsi"></div><p class="tot" aria-live="polite"></p><button class="btn chk2">Öde</button>`;
          let over = 0;
          const tot = () => n.reduce((s, x, i) => s + x * V[i], 0),
            dr = () => {
              $(".tray", b).innerHTML =
                n
                  .map((x, i) =>
                    Array(x)
                      .fill(
                        `<button class="${V[i] == 1000 ? "nt" : "cn c" + V[i]}" data-i="${i}" aria-label="${V[i]} yen geri al">${V[i]}</button>`,
                      )
                      .join(""),
                  )
                  .join("") || '<span class="note" style="margin:0">Tepsi boş</span>';
              $(".tot", b).textContent = tot().toLocaleString("tr-TR") + " yen";
            };
          dr();
          $(".mon", b).onclick = (e) => {
            const x = e.target.closest("button");
            if (x && !over && n[x.dataset.i] < 12) {
              n[x.dataset.i]++;
              dr();
            }
          };
          $(".tray", b).onclick = (e) => {
            const x = e.target.closest("button");
            if (x && !over) {
              n[x.dataset.i]--;
              dr();
            }
          };
          $(".chk2", b).onclick = (e) => {
            over = 1;
            e.currentTarget.disabled = true;
            const t = tot();
            end(
              t == p,
              t == p
                ? `<p>${p.toLocaleString("tr-TR")} yen. ありがとう ございます。</p>`
                : `<p>İstenen ${p.toLocaleString("tr-TR")} yen, sen ${t.toLocaleString("tr-TR")} yen koydun.${t ? " O tutar şöyle okunurdu: " + J((numK(t) + "えん").replace("~", "")) : ""}</p>`,
            );
          };
        },
      );
    },

    oda(c) {
      const Z = {
        tu: ["つくえ{の} うえ", "Masanın üstünde", 95, 92],
        td: ["つくえ{の} した", "Masanın altında", 95, 176],
        cu: ["いす{の} うえ", "Sandalyenin üstünde", 232, 121],
        cd: ["いす{の} した", "Sandalyenin altında", 232, 184],
        bi: ["はこ{の} なか", "Kutunun içinde", 352, 168],
        bn: ["はこ{の} となり", "Kutunun yanında", 440, 184],
      };
      const cat =
          '<g class="ob"><path class="o1" d="M-17 12C-20-4-12-12 0-12S20-4 17 12Z"/><path class="o1" d="M-13-8L-11-24-2-13M13-8L11-24 2-13Z"/><circle class="o1" cx="0" cy="-10" r="12"/><path class="o2" d="M-6-11v3M6-11v3M-3-4q3 3 6 0"/><path class="o3" d="M16 10q14-2 10-16"/></g>',
        key = '<g class="ob"><circle class="o4" cx="-10" cy="0" r="8"/><path class="o4" d="M-2 0H20M12 0V8M19 0V7"/></g>';
      round(
        c,
        6,
        () => {
          const z = shuf(Object.keys(Z));
          return z.map((k, i) => [k, i % 2]);
        },
        (b, [k, o], end) => {
          const N = o ? ["かぎ", "あります", key] : ["ねこ", "います", cat],
            sn = (z) => `${N[0]}{は} ${Z[z][0]}{に} ${N[1]}。`;
          b.innerHTML = `<p class="qj">${J(sn(k))} ${sayBtn(sn(k))}</p><p>${o ? "Anahtarı" : "Kediyi"} doğru yere koy: çemberlerden birine dokun.</p><svg class="room" viewBox="0 0 500 230" role="group" aria-label="Oda"><path class="wl" d="M0 0H500V150H0z"/><path class="fl" d="M0 150H500V230H0z"/><path class="wn" d="M300 22h92v66h-92zM346 22v66M300 55h92"/><path class="tbl" d="M22 108H168V118H22zM32 118h10v82h-10zM148 118h10v82h-10z"/><path class="chr" d="M202 140H264V149H202zM206 149h8v55h-8zM252 149h8v55h-8zM255 70h9v72h-9z"/><path class="bxi" d="M312 150h80v20h-80z"/>${Object.entries(
            Z,
          )
            .map(
              ([z, v]) =>
                `<g class="sp" data-z="${z}" tabindex="0" role="button" aria-label="${v[1]}"><circle cx="${v[2]}" cy="${v[3]}" r="21"/></g>`,
            )
            .join(
              "",
            )}<g class="put"></g><path class="bxf" d="M306 172h92v36h-92z"/><g class="lb"><text x="95" y="222">つくえ</text><text x="232" y="222">いす</text><text x="352" y="222">はこ</text></g></svg><p class="note"><span class="j">はこ</span> (hako): kutu</p>`;
          let over = 0;
          const go = (z) => {
            if (over) return;
            over = 1;
            const v = Z[z];
            $(".put", b).innerHTML = `<g transform="translate(${v[2]} ${v[3] - (z == "bi" ? 8 : 0)})">${N[2]}</g>`;
            const s = $(`.sp[data-z="${k}"]`, b);
            s.classList.add("ok2");
            $$(".sp", b).forEach((x) => x != s && x.classList.add("off"));
            end(
              z == k,
              z == k
                ? `<p>${Z[k][1]}.</p>`
                : `<p>Sen şuraya koydun: ${J(sn(z))} (${Z[z][1].toLowerCase()}). İstenen: <strong>${Z[k][1].toLocaleLowerCase("tr")}</strong>.</p>`,
            );
          };
          $$(".sp", b).forEach((x) => {
            x.onclick = () => go(x.dataset.z);
            x.onkeydown = (e) => {
              if (e.key == "Enter" || e.key == " ") {
                e.preventDefault();
                go(x.dataset.z);
              }
            };
          });
        },
      );
    },

    gun(c) {
      const A = [
        ["おきます", "kalkarım", "kalktım"],
        ["あさごはん{を} たべます", "kahvaltı ederim", "kahvaltı ettim"],
        ["コーヒー{を} のみます", "kahve içerim", "kahve içtim"],
        ["かいしゃ{へ} いきます", "işe giderim", "işe gittim"],
        ["だいがく{へ} いきます", "üniversiteye giderim", "üniversiteye gittim"],
        ["^にほんご{を} べんきょうします", "Japonca çalışırım", "Japonca çalıştım"],
        ["ともだち{に} あいます", "arkadaşımla buluşurum", "arkadaşımla buluştum"],
        ["うち{へ} かえります", "eve dönerim", "eve döndüm"],
        ["テレビ{を} みます", "televizyon izlerim", "televizyon izledim"],
        ["ねます", "yatarım", "yattım"],
      ];
      const row = [
        [7, 0],
        [8, 1],
        [9, 3],
        [18, 7],
        [20, 5],
        [23, 9],
      ];
      let past = 0;
      c.el.innerHTML = `<p>Saatleri ve işleri kendi gününe göre değiştir. Sonra dinle ve yüksek sesle oku.</p><div class="chips"><button data-p="0" aria-pressed="true">Her gün</button><button data-p="1" aria-pressed="false">Dün</button></div><ol class="dayb">${row.map(([h, a], i) => `<li><select aria-label="${i + 1}. saat" data-h="${i}">${Array.from({ length: 48 }, (_, k) => `<option value="${k}" ${k == h * 2 ? "selected" : ""}>${(k >> 1) + "." + (k % 2 ? "30" : "00")}</option>`).join("")}</select><select aria-label="${i + 1}. iş" data-a="${i}">${A.map((x, k) => `<option value="${k}" ${k == a ? "selected" : ""}>${x[1]}</option>`).join("")}</select></li>`).join("")}</ol><div class="idc"><ol></ol><p class="cta"><button class="btn ply">${IC} Günümü dinle</button><button class="btn ghost hid">Gizle, ezberden anlat</button></p></div>`;
      let L = [];
      const upd = () => {
        L = row
          .map((_, i) => [+$(`[data-h="${i}"]`, c.el).value, +$(`[data-a="${i}"]`, c.el).value])
          .sort((a, b) => a[0] - b[0])
          .map(([k, a], i) => {
            const t = timeK(k >> 1, k % 2 ? 30 : 0),
              v = A[a][0];
            return [
              (i ? "" : (past ? "きのう" : "まいにち") + "、 ") + t + "{に} " + (past ? v.replace(/ます$/, "ました") : v) + "。",
              (i ? "" : past ? "Dün " : "Her gün ") + (k >> 1) + "." + (k % 2 ? "30" : "00") + ": " + A[a][past ? 2 : 1],
            ];
          });
        $(".idc ol", c.el).innerHTML = L.map(([m, t]) => `<li>${J(m)}<span class="t">${t}</span></li>`).join("");
      };
      upd();
      c.el.onchange = upd;
      $(".chips", c.el).onclick = (e) => {
        const b = e.target.closest("button");
        if (!b) return;
        past = +b.dataset.p;
        $$(".chips button", c.el).forEach((x) => x.setAttribute("aria-pressed", x == b));
        upd();
      };
      $(".ply", c.el).onclick = () => {
        const li = $$(".idc li", c.el);
        speak(L.map(([m], i) => [jp(m).say, li[i]]));
        actDone(c.u, c.a);
      };
      $(".hid", c.el).onclick = (e) => {
        const h = $(".idc ol", c.el).classList.toggle("hide");
        e.currentTarget.textContent = h ? "Yazıyı geri getir" : "Gizle, ezberden anlat";
        if (h) actDone(c.u, c.a);
      };
    },

    cekim(c) {
      const F = VF.map((f) => f[0]);
      round(
        c,
        10,
        () => shuf(VB.flatMap((v) => F.map((f, k) => [v, k]))),
        (b, [v, k], end) => {
          const o = shuf(F.map((_, i) => i).filter((i) => i != k)).slice(0, 3);
          pick1(
            b,
            `<p class="qt xl">${v[3][k]}</p><p class="qj">${J(v[0] + "＿")} <span class="note">(${v[2]})</span></p>`,
            [[k, 1], ...o.map((i) => [i, 0])].map(([i, ok]) => [
              J("{" + F[i].replace("_", "") + "}").replace("taidesu", "tai desu"),
              ok,
              `Bu, “${v[3][i]}” demek olurdu.`,
            ]),
            end,
            `<p>${J(v[0] + F[k])} ${sayBtn(v[0] + F[k])} ${v[3][k]}</p>`,
          );
        },
      );
    },

    sifat(c) {
      const f = (a, i) =>
          a[0] +
          (a[1] == "i"
            ? ["い_です", "くない_です", "かった_です", "くなかった_です"]
            : ["_です", "_じゃ ありません", "_でした", "_じゃ ありませんでした"])[i],
        w = (a, i) =>
          a[0] +
          (a[1] == "i"
            ? ["い_じゃ ありません", "い_じゃ ありません", "い_でした", "い_じゃ ありませんでした"]
            : ["くない_です", "くない_です", "かった_です", "くなかった_です"])[i];
      round(
        c,
        8,
        () => shuf(ADJ.flatMap((a) => [1, 2, 3].map((i) => [a, i]))),
        (b, [a, i], end) => {
          const z = one1([0, 1, 2, 3].filter((x) => x != i));
          pick1(
            b,
            `<p class="qt xl">${a[2 + i]}</p><p class="qj">${J(a[0] + (a[1] == "i" ? "い" : ""))} <span class="note">(${a[1] == "i" ? "い" : "な"} sıfatı)</span></p>`,
            [
              [J(f(a, i)), 1],
              [J(f(a, z)), 0, `Bu “${a[2 + z]}” demek olurdu.`],
              [
                J(w(a, i)),
                0,
                a[1] == "i"
                  ? "い sıfatı isim gibi çekilmez; son い düşer, ek gelir."
                  : "な sıfatı isim gibi çekilir: じゃ ありません, でした.",
              ],
            ],
            end,
            `<p>${J(f(a, i))} ${sayBtn(f(a, i))} ${a[2 + i]}</p>`,
            "col",
          );
        },
      );
    },

    kutu(c) {
      round(
        c,
        10,
        () => shuf(BINS.slice()),
        (b, [w, t], end) =>
          pick1(
            b,
            `<p class="qj xl">${J(w)}</p><p class="qt">İsmin önüne nasıl gelir?</p>`,
            [
              [`<strong>い sıfatı</strong><span class="t">${J(w + " まち")}</span>`, t == "i", w + " bir な sıfatıdır, な ister."],
              [
                `<strong>な sıfatı</strong><span class="t">${J(w + "{な} まち")}</span>`,
                t == "n",
                "い ile bitiyor ve kendi çekiliyor: な almaz.",
              ],
            ],
            end,
            `<p>${J(w + (t == "n" ? "{な}" : "") + " まち")} ${sayBtn(w + (t == "n" ? "{な}" : "") + " まち")}</p>`,
            "two2",
          ),
      );
    },

    takvim(c) {
      const D = {
          1: "ついたち",
          2: "ふつか",
          3: "みっか",
          4: "よっか",
          5: "いつか",
          6: "むいか",
          7: "なのか",
          8: "ようか",
          9: "ここのか",
          10: "とおか",
          14: "じゅうよっか",
          20: "はつか",
          24: "にじゅうよっか",
        },
        dn = (n) =>
          D[n] ||
          numK(n)
            .replace(/なな$/, "しち")
            .replace(/きゅう$/, "く") + "にち",
        now = new Date(),
        y = now.getFullYear(),
        m = now.getMonth(),
        f = new Date(y, m, 1).getDay(),
        N = new Date(y, m + 1, 0).getDate();
      round(
        c,
        8,
        () =>
          shuf(
            [
              ...shuf([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 14, 20, 24]).slice(0, 4),
              ...shuf([11, 12, 13, 15, 16, 17, 18, 19, 21, 22, 23, 25, 26, 27, 28]).slice(0, 2),
            ]
              .map((n) => ({ n }))
              .concat(
                shuf([0, 1, 2, 3, 4, 5, 6])
                  .slice(0, 2)
                  .map((w) => ({ w })),
              ),
          ),
        (b, q, end) => {
          const m0 = MON[m],
            k = q.n ? m0 + " " + dn(q.n) : DAY[q.w][0];
          b.innerHTML = `<p class="qj">${J(k)} <button class="say" data-say="${q.n ? m + 1 + "月" + q.n + "日" : DAY[q.w][2] + "曜日"}" aria-label="Dinle">${IC}</button></p><p>${q.n ? "Bu tarihe dokun." : "Bu güne denk gelen herhangi bir tarihe dokun."}</p><div class="cal"><p>${MTR[m]} ${y}</p><div>${DAY.map((d) => `<span class="j" lang="ja">${d[2]}</span>`).join("")}${"<i></i>".repeat(f)}${Array.from({ length: N }, (_, i) => `<button data-n="${i + 1}">${i + 1}</button>`).join("")}</div></div>`;
          $(".cal", b).onclick = (e) => {
            const x = e.target.closest("button");
            if (!x || x.disabled) return;
            const n = +x.dataset.n,
              w = (f + n - 1) % 7,
              ok = q.n ? n == q.n : w == q.w;
            $$(".cal button", b).forEach((z) => {
              z.disabled = true;
              const a = +z.dataset.n;
              if (q.n ? a == q.n : (f + a - 1) % 7 == q.w) z.classList.add("good");
            });
            if (!ok) x.classList.add("bad");
            end(
              ok,
              q.n
                ? ok
                  ? `<p>${q.n} ${MTR[m]}</p>`
                  : `<p>Doğrusu ${q.n} ${MTR[m]}. Senin seçtiğin ${n}: ${J(dn(n))}</p>`
                : `<p>${J(DAY[q.w][0])}: ${DAY[q.w][1]}. Takvimde <span class="j">${DAY[q.w][2]}</span> sütunu.</p>`,
            );
          };
        },
      );
    },

    tepsi(c) {
      const M = [
          ["ラーメン", "ramen"],
          ["すし", "suşi"],
          ["おにぎり", "pirinç topu"],
          ["ケーキ", "pasta"],
          ["おちゃ", "çay"],
          ["コーヒー", "kahve"],
          ["みず", "su"],
        ],
        K2 = ["", "ひとつ", "ふたつ", "みっつ", "よっつ", "いつつ"];
      round(
        c,
        5,
        () =>
          Array.from({ length: 5 }, (_, i) =>
            shuf(M.map((_, k) => k))
              .slice(0, i < 2 ? 2 : 3)
              .map((k) => [k, 1 + R(i < 2 ? 3 : 5)]),
          ),
        (b, o, end) => {
          const n = M.map(() => 0),
            s =
              "すみません。 " +
              o
                .map(([k, x], i) => (i == o.length - 1 ? "それから、 " : "") + M[k][0] + "{を} " + K2[x] + (i < o.length - 1 ? "、" : ""))
                .join(" ") +
              " ください。";
          b.innerHTML = `<p>Garson sensin. Müşteriyi dinle, tepsiyi hazırla.</p><p class="qj">${J(s)} ${sayBtn(s)}</p><ul class="menu">${M.map((x, i) => `<li><span>${J(x[0])}</span><button data-i="${i}" data-d="-1" aria-label="${x[1]} azalt">−</button><strong data-q="${i}">0</strong><button data-i="${i}" data-d="1" aria-label="${x[1]} artır">+</button></li>`).join("")}</ul><button class="btn chk2">Servis et</button>`;
          let over = 0;
          $(".menu", b).onclick = (e) => {
            const x = e.target.closest("button");
            if (!x || over) return;
            const i = x.dataset.i;
            n[i] = Math.max(0, Math.min(9, n[i] + +x.dataset.d));
            $(`[data-q="${i}"]`, b).textContent = n[i];
          };
          $(".chk2", b).onclick = (e) => {
            over = 1;
            e.currentTarget.disabled = true;
            const w = M.map(() => 0);
            o.forEach(([k, x]) => (w[k] = x));
            const ok = w.every((x, i) => x == n[i]);
            M.forEach((_, i) => {
              if (w[i] != n[i]) $(`[data-q="${i}"]`, b).classList.add("no2");
            });
            end(ok, (ok ? "" : "<p>İstenen:</p>") + `<p>${o.map(([k, x]) => x + " " + M[k][1]).join(", ")}</p>`);
          };
        },
      );
    },

    yol(c) {
      const sp = [];
      [1, 2].forEach((k) => ["sol", "sağ"].forEach((d) => ["sol", "sağ"].forEach((s) => sp.push([k, d, s]))));
      // kavşak: 1 alttaki, 2 üstteki. Sağa dönünce (doğuya bakarken) sağ taraf güneydir.
      const pos = ([k, d, s]) => {
        const cy = k == 1 ? 225 : 85,
          e = d == "sağ",
          south = e == (s == "sağ");
        return [e ? 318 : 82, cy + (south ? 42 : -42), cy, e];
      };
      round(
        c,
        6,
        () => shuf(sp.slice()),
        (b, q, end) => {
          const dst = one1([
              ["ぎんこう", "Banka"],
              ["えき", "İstasyon"],
              ["びょういん", "Hastane"],
              ["コンビニ", "Market"],
              ["デパート", "Büyük mağaza"],
            ]),
            Y = (x) => (x == "sağ" ? "みぎ" : "ひだり"),
            L = [
              dst[0] + "{は} どこ_です{か}。",
              "まっすぐ いって ください。",
              (q[0] == 1 ? "ひとつめ" : "ふたつめ") + "{の} かど{を} " + Y(q[1]) + "{に} まがって ください。",
              Y(q[2]) + "{に} あります。",
            ];
          b.innerHTML = `<ol class="dir2">${L.map((m, i) => `<li>${i ? "" : "<strong>Sen: </strong>"}${J(m)}</li>`).join("")}</ol><p class="cta" style="margin:8px 0"><button class="btn ghost ply">${IC} Tarifi dinle</button></p><p>${dst[1]} hangi bina? Haritada dokun.</p><svg class="mapx" viewBox="0 0 400 320" role="group" aria-label="Sokak haritası"><path class="gr2" d="M0 0H400V320H0z"/><path class="rd" d="M180 0h40V320h-40zM0 205H400v40H0zM0 65H400v40H0z"/><path class="rl" d="M200 0V320M0 225H400M0 85H400"/>${sp
            .map((s, i) => {
              const p = pos(s);
              return `<g class="bl" data-i="${i}" tabindex="0" role="button" aria-label="Bina ${"ABCDEFGH"[i]}"><rect x="${p[0] - 42}" y="${p[1] - 18}" width="84" height="36" rx="3"/><text x="${p[0]}" y="${p[1] + 6}">${"ABCDEFGH"[i]}</text></g>`;
            })
            .join(
              "",
            )}<g class="rt"></g><path class="me" d="M200 282l13 26-13-7-13 7z"/></svg><p class="note"><span class="j">ひとつめの かど</span>: birinci köşe, <span class="j">ふたつめの かど</span>: ikinci köşe. Sağ ve sol, yürüdüğün yöne göredir.</p>`;
          $(".ply", b).onclick = (e) => speak(L.slice(1).map((m) => [jp(m).say, e.currentTarget]));
          let over = 0;
          const go = (i) => {
            if (over) return;
            over = 1;
            const p = pos(q),
              s = sp[i],
              j = sp.indexOf(q);
            const jj = sp.findIndex((x) => x.join() == q.join());
            $(".rt", b).innerHTML = `<path d="M200 285V${p[2]}H${p[3] ? p[0] : p[0]}V${p[1] > p[2] ? p[1] - 20 : p[1] + 20}"/>`;
            $(`.bl[data-i="${jj}"]`, b).classList.add("good2");
            const ok = i == jj;
            if (!ok) $(`.bl[data-i="${i}"]`, b).classList.add("bad2");
            end(
              ok,
              ok
                ? `<p>${dst[1]}: ${q[0]}. köşeden ${q[1]}a, sonra ${q[2]} tarafta.</p>`
                : `<p>${s[0] != q[0] ? "Köşeyi karıştırdın: " + J(q[0] == 1 ? "ひとつめ" : "ふたつめ") + " " + q[0] + ". köşe. " : ""}${s[1] != q[1] ? J(Y(q[1])) + " " + q[1] + " demektir. " : ""}${s[0] == q[0] && s[1] == q[1] ? "Dönüş doğru. Son cümlede taraf " + q[2] + "; yeni yürüdüğün yöne göre bak." : ""} Turuncu çizgi doğru yol.</p>`,
            );
          };
          $$(".bl", b).forEach((x) => {
            x.onclick = () => go(+x.dataset.i);
            x.onkeydown = (e) => {
              if (e.key == "Enter" || e.key == " ") {
                e.preventDefault();
                go(+x.dataset.i);
              }
            };
          });
        },
      );
    },

    fiyat(c) {
      const d = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九"],
        kj = (n) =>
          [
            [1000, "千"],
            [100, "百"],
            [10, "十"],
          ]
            .map(([v, k]) => {
              const x = ((n / v) | 0) % 10;
              return x ? (x > 1 ? d[x] : "") + k : "";
            })
            .join("") + d[n % 10];
      round(
        c,
        8,
        () =>
          Array.from({ length: 8 }, (_, i) =>
            i < 3 ? 10 * (1 + R(9)) + R(10) : i < 6 ? 100 * (1 + R(9)) + 10 * R(10) : 1000 * (1 + R(9)) + 100 * R(10) + 10 * R(10),
          ),
        (b, n, end) => {
          b.innerHTML = `<p class="tagp"><span lang="ja">${kj(n)}円</span></p><form class="fr"><label for="pr">Kaç yen?</label><input id="pr" type="number" inputmode="numeric" min="0" autocomplete="off"><button class="btn">Denetle</button></form>`;
          $("form", b).onsubmit = (e) => {
            e.preventDefault();
            const v = $("#pr").value;
            if (v === "") return;
            $(".btn", b).disabled = $("#pr").disabled = true;
            const k = (numK(n) + "えん").replace(/よんえん/, "よえん");
            end(+v == n, `<p><span class="j">${kj(n)}円</span> = ${n.toLocaleString("tr-TR")} yen, ${J(k)}</p>`);
          };
          if (matchMedia("(pointer:fine)").matches) $("#pr").focus({ preventScroll: true });
        },
      );
    },

    tabela(c) {
      round(
        c,
        8,
        () => shuf(SGT.slice()),
        (b, [t, k], end) => {
          const s = SG.find((x) => x[0] == k),
            o = shuf(SG.filter((x) => x[0] != k)).slice(0, 5),
            h = (x) => `<span lang="ja">${x[0]}</span>`;
          pick1(
            b,
            `<p class="qt xl">${t}</p><p>Doğru tabelaya dokun.</p>`,
            [[h(s), 1], ...o.map((x) => [h(x), 0, `Seçtiğin tabela: ${x[0]}, ${x[2].toLocaleLowerCase("tr")}.`])],
            end,
            `<p><span class="j">${s[0]}</span> ${J(s[1])}: ${s[2]}</p>`,
            "plt",
          );
        },
      );
    },
  };
  // Türkçe ad → katakana (yaklaşık)
  function tr2k(s) {
    const T = {
        "": "アイウエオウオユ",
        k: "カ キ ク ケ コ ク キョ キュ",
        g: "ガ ギ グ ゲ ゴ グ ギョ ギュ",
        s: "サ シ ス セ ソ ス ソ ス",
        ş: "シャ シ シュ シェ ショ シュ ショ シュ",
        z: "ザ ジ ズ ゼ ゾ ズ ゾ ズ",
        c: "ジャ ジ ジュ ジェ ジョ ジュ ジョ ジュ",
        t: "タ ティ トゥ テ ト トゥ ト テュ",
        ç: "チャ チ チュ チェ チョ チュ チョ チュ",
        d: "ダ ディ ドゥ デ ド ドゥ ド デュ",
        n: "ナ ニ ヌ ネ ノ ヌ ノ ニュ",
        h: "ハ ヒ フ ヘ ホ フ ホ ヒュ",
        f: "ファ フィ フ フェ フォ フ フォ フュ",
        b: "バ ビ ブ ベ ボ ブ ボ ビュ",
        p: "パ ピ プ ペ ポ プ ポ ピュ",
        m: "マ ミ ム メ モ ム モ ミュ",
        y: "ヤ イ ユ イェ ヨ ユ ヨ ユ",
        r: "ラ リ ル レ ロ ル ロ リュ",
        v: "ヴァ ヴィ ヴ ヴェ ヴォ ヴ ヴォ ヴュ",
      },
      F = {
        k: "ク",
        g: "グ",
        s: "ス",
        ş: "シュ",
        z: "ズ",
        c: "ジュ",
        t: "ト",
        ç: "チ",
        d: "ド",
        n: "ン",
        h: "フ",
        f: "フ",
        b: "ブ",
        p: "プ",
        m: "ム",
        y: "イ",
        r: "ル",
        v: "ヴ",
      },
      V = "aiueoıöü";
    const w = s
      .toLocaleLowerCase("tr")
      .replace(/[âàá]/g, "a")
      .replace(/[îí]/g, "i")
      .replace(/û/g, "u")
      .replace(/l/g, "r")
      .replace(/j/g, "c")
      .replace(/w/g, "v")
      .replace(/q/g, "k")
      .replace(/x/g, "ks");
    return w
      .split(/[^a-zçğıöşü]+/)
      .filter(Boolean)
      .map((w) => {
        let o = "";
        for (let i = 0; i < w.length; i++) {
          const c = w[i],
            n = w[i + 1],
            p = w[i - 1];
          if (V.includes(c)) {
            o += T[""][V.indexOf(c)];
            continue;
          }
          if (c == "ğ") {
            if (!n || !V.includes(n)) o += "ー";
            continue;
          }
          if (n && V.includes(n)) {
            o += T[c].split(" ")[V.indexOf(n)];
            i++;
            continue;
          }
          if (n == c) {
            if (c == "r") continue;
            o += c == "n" || c == "m" ? "ン" : "ッ";
            continue;
          }
          if (c == "m" && (n == "b" || n == "p")) {
            o += "ン";
            continue;
          }
          if (!n && (c == "t" || c == "p") && p && V.includes(p)) o += "ッ";
          o += F[c] || "";
        }
        return o;
      })
      .join("・");
  }

  // durak içi pratik alanı
  const PRS = {};
  function initPr(u) {
    const z = $('.pr[data-u="' + u + '"]');
    if (!z || PRS[u]) return;
    const L = ACTS[u],
      el = $(".stage", z);
    let cur = null;
    const open = (a) => {
      if (cur) cur.dead = 1;
      ++run;
      if (syn) syn.cancel();
      $$(".act", z).forEach((b) => b.setAttribute("aria-pressed", b.dataset.a == a));
      const i = L.findIndex((x) => x[0] == a);
      const b = document.createElement("div");
      el.replaceChildren(b);
      cur = {
        u,
        a,
        el: b,
        open: (x) => {
          open(x);
          const r = z.getBoundingClientRect();
          if (r.top < 0 || r.top > innerHeight * 0.6) z.scrollIntoView();
        },
        next: L[i + 1],
      };
      ACT[a](cur);
    };
    $$(".act", z).forEach((b) => (b.onclick = () => open(b.dataset.a)));
    PRS[u] = open;
    const f = ACTS[u].find((x) => !st.act[u + "." + x[0]]) || ACTS[u][0];
    // sesle başlayan etkinlik kendiliğinden çalmasın
    if (["cift", "dinle"].includes(f[0])) {
      el.innerHTML = `<p>${f[1]}: sesi dinleyip doğru seçeneği bul.</p><p class="cta"><button class="btn">Başla</button></p>`;
      $(".btn", el).onclick = () => open(f[0]);
    } else open(f[0]);
  }

  // konuşmada rol: Sakura’nın satırlarını gizle
  $$(".rolm").forEach(
    (b) =>
      (b.onclick = () => {
        const d = $(".dlg", b.closest(".band")),
          m = b.dataset.r;
        const on = d.classList.toggle(m);
        b.setAttribute("aria-pressed", on);
        $$(".peek", d).forEach((x) => x.classList.remove("peek"));
      }),
  );
  $$(".dlg").forEach((d) =>
    d.addEventListener("click", (e) => {
      const l = e.target.closest("li");
      if (l && !e.target.closest("button")) l.classList.add("peek");
    }),
  );

  // ana sayfa cümle makinesi
  {
    const A = [
        [
          ["わたし{は}", "Ben"],
          ["わたし{も}", "Ben {de}"],
        ],
        [
          ["きのう", "dün"],
          ["けさ", "bu sabah"],
          ["どようび{に}", "cumartesi günü"],
          ["しゅうまつ{に}", "hafta sonu{nda}"],
        ],
        [
          ["ともだち{と}", "arkadaşım{la}"],
          ["かぞく{と}", "ailem{le}"],
          ["^ゆき-さん{と}", "Yuki’{yle}"],
        ],
        [
          ["としょかん{で}", "kütüphane{de}"],
          ["うち{で}", "ev{de}"],
          ["カフェ{で}", "kafe{de}"],
          ["こうえん{で}", "park{ta}"],
        ],
        [
          ["ほん{を}", "kitab{ı}"],
          ["えいが{を}", "film{i}"],
          ["おちゃ{を}", "çay{ı}"],
          ["すし{を}", "suşi{yi}"],
        ],
        [
          ["よみました", "okudum"],
          ["みました", "izledim"],
          ["のみました", "içtim"],
          ["たべました", "yedim"],
        ],
      ],
      x = [0, 0, 0, 0, 0, 0];
    const dr = () => {
      $$("#cm button").forEach((b, i) => {
        const p = A[i][x[i]];
        b.innerHTML = J(p[0]) + `<span class="tt">${trOf(p[1])}</span>`;
      });
      $("#cms").dataset.say = jp(A.map((a, i) => a[x[i]][0]).join(" ") + "。").say;
    };
    $("#cm").onclick = (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      const i = $$("#cm button").indexOf(b);
      x[i] = (x[i] + 1) % A[i].length;
      if (i > 3) x[4] = x[5] = x[i];
      dr();
    };
    dr();
  }

  // ---------- Günün tekrarı: hata defteri + çalışılan konular ----------
  const day0 = () => {
      const d = new Date();
      return Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5);
    },
    GAP = [0, 1, 3, 7, 16],
    DONE = 4;
  const eKey = (a, u, q) =>
    a + ":" + (a == "ek" ? q.m + "@" + q.i : a == "dinle" ? q.w || q.m : a == "cift" ? q.p[0] + q.k : u + JSON.stringify(q));
  // bir yanlışı deftere yazar; tekrar sırasında yanlışsa yarına kalır
  let mLrn = 0;
  function miss(a, u, q, late) {
    const k = eKey(a, u, q),
      e = st.err[k],
      d = day0() + (late ? 1 : 0);
    const from = cur == "tekrar" && e ? e.from : srcNow(a);
    st.err[k] = { a, u, q, n: (e ? e.n : 0) + (mLrn ? 0 : 1), s: 0, d, t: Date.now() };
    if (from) st.err[k].from = plainT(from);
    // karttaki “Tekrar sor” bir yanlış değil, öğrenme isteğidir
    if (mLrn && (!e || e.lrn)) st.err[k].lrn = 1;
    const g = given();
    if (g) st.err[k].w = g;
    else if (e && e.w && a != "yaz") st.err[k].w = e.w;
    if (lastM && lastM.why) st.err[k].m = lastM.why;
    if (lastM && lastM.cor) st.err[k].c = lastM.cor;
    lastM = null;
    const K = Object.keys(st.err);
    if (K.length > 400)
      K.sort((x, y) => (st.err[y].s >= DONE) - (st.err[x].s >= DONE) || st.err[x].t - st.err[y].t)
        .slice(0, K.length - 400)
        .forEach((x) => delete st.err[x]);
    save();
    dueP();
  }
  const hit = (k) => {
    const e = st.err[k];
    if (!e) return;
    e.s++;
    e.t = Date.now();
    e.d = day0() + (GAP[e.s] || 16);
    save();
    dueP();
  };
  const due = () =>
    Object.entries(st.err)
      .filter(([, e]) => e.s < DONE && e.d <= day0())
      .sort((a, b) => b[1].n - a[1].n || a[1].t - b[1].t);
  // çalışılanı işaretle: g = lk (harf), ws (sözcük), tr (etkinlik), qz (sınav)
  const seen1 = (g, k) => {
    if (!st[g]) st[g] = {};
    if (!st[g][k]) {
      st[g][k] = 1;
      save();
    }
  };
  const wOf = (k) => WK[k],
    wH = (w) => `<span class="j" lang="ja">${w[0]}</span> <span class="ro">${w[1]}</span>`;
  const near = (w) => {
    const p = W.filter((x) => x[2] != w[2] && !/〜/.test(x[5]) && (x[4] == "L") == (w[4] == "L") && / /.test(x[5]) == / /.test(w[5]));
    return shuf(p.length > 3 ? p : W.filter((x) => x[2] != w[2])).slice(0, 3);
  };
  const RD = {
    // diyalog soruları. i: diyaloğun kalıcı numarası; n 0-1 anlama, 2 cevap verme, 3 duyduğun cümleyi kurma
    dlg: (b, { i, n }, end) => {
      const D = dlgBy(i),
        rev = cur == "tekrar",
        top = (a, t) =>
          `<div class="dqh"><p>${JJ(a)}<span class="t tr2">${t}</span></p><button class="tg dqt" aria-pressed="${!!st.qt}">Türkçe çeviri</button></div>${rev ? `<p class="note">Diyalog: ${D.t}</p>${n < 2 ? `<details class="tipref"><summary>Konuşmayı göster</summary><ol class="dlg">${dlgLines(D)}</ol></details>` : ""}` : ""}`,
        shut = (ok, m) => {
          b.classList.add("ans");
          end(ok, m);
        };
      b.classList.remove("ans");
      if (n < 3) {
        const [q, t, ...O] = D.q[n];
        b.innerHTML = `${top(...(n == 2 ? ["へんじ{を} えらんで ください。", "Sana söyleneni oku, uygun cevabı seç."] : ["しつもん", "Soru"]))}<div class="dqq">${sayBtn(q)}<p class="qj">${JJ(q)}<span class="t tr2">${t}</span></p></div><div class="osj">${shuf(
          O.map((o, k) => [o, k]),
        )
          .map(
            ([o, k]) => `<div>${sayBtn(o[0])}<button class="oj" data-k="${k}">${JJ(o[0])}<span class="t tr2">${o[1]}</span></button></div>`,
          )
          .join("")}</div>`;
        $$(".oj", b).forEach(
          (x) =>
            (x.onclick = () => {
              const o = O[x.dataset.k],
                ok = x.dataset.k == "0";
              $$(".oj", b).forEach((y) => {
                y.disabled = true;
                if (y.dataset.k == "0") y.classList.add("good");
              });
              if (!ok) x.classList.add("bad");
              shut(ok, (ok ? "" : `<p>${mixJ(o[2])}</p>`) + `<p>${JJ(O[0][0])} ${sayBtn(O[0][0])}<span class="t">${O[0][1]}</span></p>`);
            }),
        );
        return;
      }
      const [, m, t] = D.l[D.o],
        W1 = m.replace(/[。！？、]/g, "").split(" "),
        ok = W1.join(" ");
      let T = shuf(W1.slice());
      if (T.join(" ") == ok) T.reverse();
      b.innerHTML = `${top("きいて、 ぶん{を} つくって ください。", "Dinle, cümleyi kur.")}<p class="cta dqd"><button class="btn" data-say="${esc(sayOf(m))}">${IC} Cümleyi dinle</button></p><p class="t tr2 dqm">${trOf(t)}</p><div class="line" role="group" aria-label="Cümlen"></div><div class="pool">${T.map((x) => `<button data-t="${esc(x)}">${JJ(x)}</button>`).join("")}</div>`;
      // cihazda Japonca ses yoksa anlam gösterilir, yoksa soru çözülemez
      if (!pick()) $(".dqm", b).classList.remove("tr2");
      const l = $(".line", b),
        p = $(".pool", b);
      let o = 0;
      l.onclick = p.onclick = (e) => {
        const x = e.target.closest("[data-t]");
        if (!x || o) return;
        (x.parentNode == p ? l : p).append(x);
        if (p.children.length) return;
        o = 1;
        const good =
          $$("button", l)
            .map((y) => y.dataset.t)
            .join(" ") == ok;
        $$("button", l).forEach((y) => {
          y.disabled = true;
          y.classList.add(good ? "good" : "bad");
        });
        shut(good, `<p>${JJ(m)} ${sayBtn(m)}<span class="t">${trOf(t)}</span></p>`);
      };
    },
    kana: (b, k, end, kd) => {
      const s = /[ァ-ヶ]/.test(k),
        L = $$(
          '[data-view="' +
            (s ? "katakana" : "hiragana") +
            '"] .kb[data-g="' +
            (k.length > 1
              ? 2
              : /[がぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽガギグゲゴザジズゼゾダヂヅデドバビブベボパピプペポ]/.test(k)
                ? 1
                : 0) +
            '"]',
        )
          .map((x) => x.dataset.k)
          .filter((x) => I[x].r != I[k].r),
        o = [];
      const hp = hPool(k);
      for (const x of shuf(hp ? hp.filter((x) => I[x].r != I[k].r) : L)) if (o.length < 3 && !o.some((y) => I[y].r == I[x].r)) o.push(x);
      const v = kd == "ses" ? false : kd ? kd == "ja" : Math.random() < 0.5,
        h = (x) => (v ? I[x].r : `<span class="j" lang="ja">${x}</span>`);
      pick1(
        b,
        `<p class="qt">${v ? "Nasıl okunur?" : "Bu ses hangisi? (" + (s ? "katakana" : "hiragana") + ")"}</p>${kd == "ses" ? `<p class="cta" style="margin:8px 0 0"><button class="btn say2" data-say="${kSay(k)}">${IC} Dinle</button></p>` : `<p class="big2 ${v ? "j" : ""}">${v ? k : I[k].r}</p>`}`,
        [[h(k), 1], ...o.map((x) => [h(x), 0, `<span class="j">${x}</span> = ${I[x].r}`])],
        (ok, m) => {
          end(ok, m);
          speak([[kSay(k)]]);
        },
        `<p><span class="j">${k}</span> = <strong>${I[k].r}</strong> <button class="say" data-say="${kSay(k)}" aria-label="Dinle">${IC}</button></p>`,
        "bigo",
      );
      if (kd == "ses" && canPlay()) speak([[kSay(k)]]);
    },
    kj: (b, k, end) => {
      const L = shuf(C40.filter((x) => x != k)).slice(0, 3);
      pick1(
        b,
        `<p class="qt">Anlamı ne?</p><p class="big2 j">${k}</p>`,
        [[I[k].r, 1], ...L.map((x) => [I[x].r, 0, `“${I[x].r}” şu kanji: <span class="j">${x}</span>`])],
        end,
        `<p><span class="j">${k}</span>: ${I[k].r}. ${I[k].e[0]} <button class="say" data-say="${I[k].e[2]}" aria-label="Dinle">${IC}</button> ${I[k].e[1]}</p>`,
      );
      if (canPlay()) speak([[I[k].e[2]]]);
    },
    w: (b, k, end, kd) => {
      if (kd == "kur") return drawOf("tile", "")(b, k, end);
      const w = wOf(k),
        L = near(w),
        v = kd == "ses" || (kd ? kd == "ja" : Math.random() < 0.5),
        h = (x) => (v ? x[2] : wH(x));
      pick1(
        b,
        kd == "ses"
          ? `<p class="qt">Duyduğun sözcük ne demek?</p><p class="cta" style="margin:8px 0 0"><button class="btn say2" data-say="${esc(w[3])}">${IC} Dinle</button></p>`
          : `<p class="qt">${v ? "Ne demek?" : "Japoncası hangisi?"}</p><p class="qj xl">${v ? wH(w) : w[2]}</p>`,
        [[h(w), 1], ...L.map((x) => [h(x), 0, `${wH(x)}: ${x[2]}`])],
        end,
        `<p>${wH(w)} <button class="say" data-say="${w[3]}" aria-label="Dinle">${IC}</button> <strong>${w[2]}</strong></p>`,
        "col",
      );
      if (v && canPlay()) speak([[w[3]]]);
    },
    yaz: (b, k, end, kd) => {
      b.innerHTML = `<p class="qt">${/[一-鿿]/.test(k) ? "Bu anlamın kanjisini" : "Bu sesi " + (/[ァ-ヶ]/.test(k) ? "katakana" : "hiragana") + " ile"} ${kd == "nokta" ? "noktalardan" : "ezberden"} yaz</p><p class="big2">${I[k].r}</p><div class="pad rvp ${[...k].length > 1 ? "w" : ""}">${kd == "nokta" ? glyph(k, 1) : ""}</div><p class="cta" style="margin-top:10px"><button class="btn ghost c">Temizle</button><button class="btn ghost k">Denetle</button></p>`;
      const p = $(".pad", b),
        P = ink(p, k, same(k), (R) => {
          mark(k, R, kd == "nokta" ? 1 : 2);
          if (!R.ok) {
            p.innerHTML = glyph(k, 0, 1);
            p.classList.add("rv");
          }
          $(".cta", b).remove();
          end(R.ok, fb(R, k));
        });
      $(".c", b).onclick = () => P.clear();
      $(".k", b).onclick = () => P.check();
    },
    quiz: (b, { u, i }, end) => {
      const s = $$("#q-" + u + " .q")[i],
        h = $(".qs>span:last-child", s).innerHTML,
        why = $(".why", s).innerHTML;
      if (!s.classList.contains("ord"))
        return pick1(
          b,
          `<p class="qt">${h}</p>`,
          $$(".os button", s).map((x) => [x.innerHTML, x.dataset.ok == "1"]),
          end,
          `<p>${why}</p>`,
        );
      const T = shuf($$("[data-t]", s).map((x) => [x.dataset.t, x.innerHTML]));
      b.innerHTML = `<p class="qt">${h}</p><div class="line" role="group" aria-label="Cümlen"></div><div class="pool">${T.map(([t, x]) => `<button data-t="${t}">${x}</button>`).join("")}</div>`;
      const l = $(".line", b),
        p = $(".pool", b);
      let o = 0;
      b.onclick = (e) => {
        const x = e.target.closest("[data-t]");
        if (!x || o) return;
        (x.parentNode == p ? l : p).append(x);
        if (!p.children.length) {
          o = 1;
          const ok = s.dataset.ans.split("|").includes(
            $$("button", l)
              .map((y) => y.dataset.t)
              .join(""),
          );
          $$("button", l).forEach((y) => {
            y.disabled = true;
            y.className = ok ? "good" : "bad";
          });
          end(ok, `<p>${why}</p>`);
        }
      };
    },
    chat: (b, { u, i }, end) => {
      const s = CHAT[u].s[i];
      pick1(
        b,
        `<p class="qj">${CHAT[u].w}: ${JJ(s[0])} ${sayBtn(s[0])}</p><p class="qt">${s[2]}</p>`,
        s[3].map((o, k) => [isJ(o[0]) ? JJ(o[0]) : o[0], !k, o[1]]),
        end,
        isJ(s[3][0][0]) ? `<p>${JJ(s[3][0][0])} ${sayBtn(s[3][0][0])}</p>` : "",
        "col",
      );
    },
  };
  const C40 = Object.keys(I).filter((k) => /[一-鿿]/.test(k));
  // etkinlik çizimini kendi kodundan ödünç alır
  const drawOf = (a, u) => {
    if (RD[a]) return RD[a];
    if (!ACT[a]) return null;
    const c = { collect: 1, u };
    ACT[a](c);
    return c.draw;
  };
  const uName = (u) => {
    const n = ST.find((s) => s[0] == u);
    return n ? n[1] : u == "ekler" ? "Ekler" : "";
  };
  const lab = ({ a, u, q }) => {
    try {
      const t = uName(u);
      if (a == "w" || a == "tile" || a == "tahmin") {
        const w = wOf(q);
        return wH(w) + " " + w[2];
      }
      if (a == "kana") return `<span class="j">${q}</span> ${I[q].r}`;
      if (a == "kj") return `<span class="j">${q}</span> ${I[q].r}`;
      if (a == "yaz") return `<span class="j">${q}</span> yazılışı`;
      if (a == "quiz") return $(".qs>span:last-child", $$("#q-" + q.u + " .q")[q.i]).innerHTML;
      if (a == "chat") return "Sohbet: " + CHAT[q.u].s[q.i][2];
      if (a == "dlg") return "Diyalog, " + dlgBy(q.i).t + ": " + (q.n < 3 ? J(dlgBy(q.i).q[q.n][0]) : "cümle kurma");
      if (a == "ek") return J(q.m);
      if (a == "dinle") return q.w ? wH(wOf(q.w)) : J(q.m);
      if (a == "cift") return J(q.p[0]) + " / " + J(q.p[2]);
      if (a == "cekim") return "Fiil: " + q[0][3][q[1]];
      if (a == "sifat") return "Sıfat: " + q[0][2 + q[1]];
      if (a == "kutu") return J(q[0]) + " sıfat türü";
      if (a == "saat") return "Saat " + q[0] + "." + String(q[1]).padStart(2, "0");
      if (a == "kasa" || a == "fiyat") return q.toLocaleString("tr-TR") + " yen";
      if (a == "takvim") return q.n ? "Ayın " + q.n + "’i" : DAY[q.w][1];
      if (a == "tabela") return `<span class="j">${q[1]}</span> tabelası`;
      return ({ oda: "Yerine koy", tepsi: "Sipariş hazırlama", yol: "Yol tarifi" }[a] || "Alıştırma") + (t ? " (" + t + ")" : "");
    } catch (e) {
      return "Alıştırma";
    }
  };
  // tekrar yalnızca gerçekten çalışılanlardan sorar
  const MIXA = [
    "ek",
    "dinle",
    "tile",
    "cift",
    "tahmin",
    "saat",
    "kasa",
    "oda",
    "cekim",
    "sifat",
    "kutu",
    "takvim",
    "tepsi",
    "yol",
    "fiyat",
    "tabela",
    "sohbet",
  ];
  const studied = () => {
    const U = (o) => Object.keys(o || {}),
      L = [...new Set([...U(st.wr), ...U(st.lk)])].filter((k) => I[k] && [...k].every((c) => S[c])),
      Wd = [...new Set([...U(st.known), ...U(st.ws), ...U(st.rp)])].filter((k) => WK[k]),
      A = [...new Set([...U(st.tr), ...U(st.act)])]
        .map((x) => x.split("."))
        .filter(([u, a]) => ACTS[u] && MIXA.includes(a) && ACTS[u].some((y) => y[0] == a)),
      Q = [...new Set([...U(st.qz), ...U(st.done)])].filter((u) => $("#q-" + u));
    const G = [...new Set(U(st.tr).filter((k) => /^diyalog\.\d+$/.test(k)))].map((k) => +k.slice(8)).filter((n) => dlgBy(n));
    return { L, Wd, A, Q, G, n: L.length + Wd.length + A.length + Q.length + G.length };
  };
  const oldest = (L, id) => {
    const T = shuf(L.slice()).slice(0, 12);
    return T.sort((a, b) => ((st.sv || {})[id(a)] || 0) - ((st.sv || {})[id(b)] || 0))[0];
  };
  function studyQ(P, used) {
    const C = [];
    if (P.L.length)
      C.push(() => {
        const k = one1(P.L),
          kj = /[一-鿿]/.test(k);
        return { a: st.wr[k] && Math.random() < 0.4 ? "yaz" : kj ? "kj" : "kana", u: "", q: k, src: kj ? "Kanji" : "Harfler" };
      });
    if (P.Wd.length) C.push(() => ({ a: "w", u: "", q: oldest(P.Wd, (k) => eKey("w", "", k)), src: "Sözcükler" }));
    if (P.A.length)
      C.push(() => {
        const [u, a] = one1(P.A);
        if (a == "sohbet") return { a: "chat", u: "", q: { u, i: R(CHAT[u].s.length) }, src: uName(u) };
        const c = { collect: 1, u };
        ACT[a](c);
        return { a, u, q: one1(c.gen()), src: uName(u) };
      });
    if (P.Q.length)
      C.push(() => {
        const u = one1(P.Q);
        return { a: "quiz", u: "", q: { u, i: R($$("#q-" + u + " .q").length) }, src: uName(u) || "Test" };
      });
    if (P.G.length) C.push(() => ({ a: "dlg", u: "", q: { i: one1(P.G), n: 2 + R(2) }, src: "Diyaloglar" }));
    for (let t = 0; t < 14 && C.length; t++) {
      const e = one1(C)();
      if (e.q == null) continue;
      const k = eKey(e.a, e.u, e.q);
      if (used.has(k) && t < 13) continue;
      used.add(k);
      return { ...e, mix: 1 };
    }
    return null;
  }
  // ---------- Günün tekrarı ----------
  // Bir kayıt dört ayrı günde doğru bilinince (1, 3, 7, 16 gün arayla) defterden çıkar.
  // Turda yanlış yapılan soru önce birkaç soru sonra, bir de sonda yeniden sorulur.
  const live = () => Object.entries(st.err).filter(([, e]) => e.s < DONE),
    rcf = () => ({ n: 20, mix: true, off: [], ...(st.rc || {}) }),
    rvPick = () => {
      const C = rcf();
      return due()
        .map(([k, e]) => ({ ...e, k }))
        .filter((e) => !C.off.includes(eGr(e.a, e.q)));
    };
  function dueP() {
    const n = due().length,
      s = st.rvd || {};
    $$(".dueN").forEach((x) => (x.textContent = n));
    $$(".nd").forEach((x) => (x.hidden = !n));
    $("#rvt").textContent = n
      ? `Bugün ${n} kayıt seni bekliyor.`
      : live().length
        ? "Bugünkü tekrarların bitti; sıradakiler günü gelince çıkacak."
        : "Bekleyen tekrarın yok.";
    $("#rvs").textContent = s.n && s.d >= day0() - 1 ? `${s.n} gün üst üste tekrar yaptın.` : "";
    errList();
    if (cur == "tekrar" && !(RV && RV.on) && !(RV && RV.end)) rvOpen(1);
  }
  let RV = null;
  // kaydın kaçıncı doğrusundaysa soru o kadar zorlaşır: tanı, hatırla, dinle, kendin kur
  function rvKind(e) {
    if (e.a == "w" || e.a == "tile" || e.a == "tahmin") {
      const w = wOf(e.q),
        s = e.re ? 0 : e.s || 0;
      if (s >= 3 && /^[ぁ-んァ-ヴー]{2,7}$/.test(w[5])) return "kur";
      if (s == 2 && pick()) return "ses";
      return s ? "tr" : "ja";
    }
    if (e.a == "kana") return e.re ? "ja" : e.s >= 2 && pick() ? "ses" : e.s == 1 ? "tr" : "ja";
    if (e.a == "yaz") return e.re == 1 ? "nokta" : "";
    return "";
  }
  const rvDraw = (e) => {
    const a = e.a == "tile" || e.a == "tahmin" ? "w" : e.a,
      f = drawOf(a, e.u),
      kd = rvKind(e);
    return f && ((b, q, end) => f(b, q, end, kd));
  };
  function rvStart(only) {
    const C = rcf(),
      D = Array.isArray(only) ? only : rvPick();
    // en çok yanlış yapılan ve en çok gecikenler önce alınır, sonra türler karıştırılır
    const pickd = D.sort((a, b) => b.n - a.n || a.d - b.d).slice(0, C.n || 999),
      used = new Set(pickd.map((e) => e.k)),
      Q = [];
    if (!Array.isArray(only) && C.mix && C.n) {
      const P = studied();
      while (pickd.length + Q.length < C.n) {
        const e = studyQ(P, used);
        if (!e || C.off.includes(eGr(e.a, e.q))) {
          if (!e || Q.t++ > 30) break;
          Q.t = Q.t || 1;
          continue;
        }
        Q.push(e);
      }
    }
    // hatalar başta, aynı tür arka arkaya gelmesin
    const mixup = (L) => {
      const A = shuf(L.slice()),
        o = [];
      while (A.length) {
        const l = o[o.length - 1],
          i = Math.max(
            0,
            A.findIndex((x) => !l || eGr(x.a, x.q) != eGr(l.a, l.q)),
          );
        o.push(...A.splice(i, 1));
      }
      return o;
    };
    RV = { on: 1, Q: [...mixup(pickd), ...mixup(Q)], n: 0, g: 0, ln: 0, bad: new Map(), try: {} };
    RV.all = RV.Q.length;
    if (!RV.all) {
      RV = null;
      return rvOpen();
    }
    const z = $("#rvz");
    z.innerHTML =
      '<div class="rvh2"><span id="rvc" aria-live="polite"></span><button class="btn ghost" id="rvq">Bitir</button></div><div class="pbar"><i id="rvb" style="width:0"></i></div><div id="rvx"></div>';
    $("#rvq").onclick = () => rvFin();
    rvStep();
  }
  function rvStep() {
    const R0 = RV,
      e = RV.Q.shift();
    if (!e) return rvFin();
    // tur sürerken defterden çıkarılan kayıt sorulmaz
    if (e.k && !st.err[e.k]) return rvStep();
    const dr = rvDraw(e),
      x = $("#rvx");
    if (!dr) return rvStep();
    const done = RV.done || 0;
    $("#rvc").innerHTML =
      `<strong>${Math.min(done + (e.re ? 0 : 1), RV.all)} / ${RV.all}</strong> ${RV.bad.size ? `${RV.bad.size} soru yeniden gelecek` : ""}`;
    $("#rvb").style.width = (100 * done) / RV.all + "%";
    const o = e.k && st.err[e.k];
    x.innerHTML = `<p class="note rvw">${e.re ? (e.a == "yaz" && e.re == 1 ? "Az önce olmadı: şimdi noktalardan yaz" : "Az önce yanlıştı, bir daha") : e.mix ? "Çalıştıkların: " + e.src : `${esc(eFrom(e))}, ${o && o.lrn ? "tekrar istedin" : e.n + " kez yanlış"}`}</p><div class="bd"></div><div class="fd" aria-live="polite"></div>`;
    try {
      ask1(
        x,
        dr,
        e.q,
        "Sonraki",
        (ok) => {
          if (RV != R0) return;
          const id = e.k || eKey(e.a, e.u, e.q),
            before = e.k && st.err[e.k] ? st.err[e.k].w : "";
          RV.n++;
          tick("r");
          if (!e.re) {
            RV.done = done + 1;
            if (ok) {
              RV.g++;
              if (e.k) {
                hit(e.k);
                if (st.err[e.k] && st.err[e.k].s >= DONE) RV.ln++;
              }
              if (e.mix) {
                st.sv = st.sv || {};
                st.sv[id] = day0();
              }
            } else {
              miss(e.a, e.u, e.q, 1);
              RV.bad.set(id, { ...e, k: id, mix: 0, n: e.n || 1 });
            }
          } else if (ok && e.re == 2) RV.bad.delete(id);
          if (!ok) {
            const t = (RV.try[id] = (RV.try[id] || 0) + 1),
              it = { ...e, k: id, mix: 0, n: e.n || 1 };
            if (t < 4) {
              // hemen ardından kolay biçimi, biraz sonra yeniden kendisi
              RV.Q = RV.Q.filter((y) => !(y.re && y.k == id));
              if (e.a == "yaz") RV.Q.splice(0, 0, { ...it, re: 1 });
              RV.Q.splice(Math.min(3, RV.Q.length), 0, { ...it, re: e.a == "yaz" ? 2 : 1 });
              if (e.a != "yaz") RV.Q.push({ ...it, re: 2 });
            }
          }
          const s = eSay(e);
          setTimeout(() => {
            if (RV != R0) return;
            const f = $(".fd", x);
            if (!ok && before && f)
              f.firstElementChild.insertAdjacentHTML("beforeend", `<p class="note">Geçen seferki cevabın: ${esc(before)}</p>`);
            if (s && canPlay()) speak([[s]]);
          }, 0);
        },
        () => RV == R0 && rvStep(),
      );
    } catch (er) {
      // sitede artık olmayan bir soru
      if (e.k) {
        delete st.err[e.k];
        save();
      }
      rvStep();
    }
  }
  function rvFin() {
    hush();
    const r = RV,
      z = $("#rvz"),
      d = day0(),
      s = st.rvd || {};
    if (!r) return;
    if (r.n && s.d != d) st.rvd = { d, n: s.d == d - 1 ? s.n + 1 : 1 };
    save();
    if (!r.n) {
      RV = null;
      return rvOpen();
    }
    RV = { end: 1 };
    const B = [...r.bad.values()],
      left = rvPick().length,
      M = Object.entries(r.try).map(([k]) => k);
    dueP();
    z.innerHTML = `<p class="big2">${r.g} / ${r.done || 0}</p><p>${[
      r.ln ? `${r.ln} kaydı tamamen öğrendin, defterden çıktı.` : "",
      M.length ? `${M.length} soru yarın yeniden gelecek.` : r.done ? "Hepsini ilk denemede bildin." : "",
      left ? `Bugün için ${left} kayıt daha var.` : "Bugünkü kayıtların hepsi bitti.",
    ]
      .filter(Boolean)
      .join(" ")}</p>${
      M.length
        ? `<h3 class="rvh3">Bu turda takıldıkların</h3><ul class="rvs2">${M.map((k) => {
            const e = st.err[k];
            if (!e) return "";
            let A = ["", ""];
            try {
              A = eAns(e);
            } catch (x) {}
            return `<li>${A[1] || lab(e)}${A[0] && e.a != "kana" ? `<span class="t">${A[0]}</span>` : ""}</li>`;
          }).join("")}</ul>`
        : ""
    }<p class="cta">${left ? '<button class="btn a">Sıradaki tur</button>' : ""}${M.length ? `<button class="btn ghost m">Takıldıklarımı bir daha sor</button>` : ""}<button class="btn ghost o">${left ? "Kapat" : "Tekrar sayfasına dön"}</button></p>`;
    const on = (q, f) => $(q, z) && ($(q, z).onclick = f);
    on(".a", () => rvStart());
    on(".m", () => rvStart(M.filter((k) => st.err[k]).map((k) => ({ ...st.err[k], k }))));
    on(".o", () => {
      RV = null;
      dueP();
    });
  }
  function rvOpen(quiet) {
    if (RV && RV.on) return;
    if (!quiet) {
      RV = null;
      errList();
    }
    if (RV && RV.end) return;
    const C = rcf(),
      z = $("#rvz"),
      D = due(),
      P = studied(),
      G = {};
    D.forEach(([, e]) => (G[eGr(e.a, e.q)] = (G[eGr(e.a, e.q)] || 0) + 1));
    const sel = rvPick().length,
      tot = C.n ? (C.mix && P.n ? C.n : Math.min(C.n, sel)) : sel,
      yz = yDue();
    if (!D.length && !P.n) {
      z.innerHTML =
        '<p>Henüz tekrar edecek bir şey yok. Tekrar yalnızca senin çalıştıklarından sorar: bir durakta alıştırma çöz, Yazma’da birkaç harf yaz ya da sözcük kartlarına bak; sonra buraya dön.</p><p class="cta"><a class="btn a" href="#hat">Duraklara git</a> <a class="btn ghost" href="#yazma">Yazma’ya git</a></p>';
      return;
    }
    const all = live(),
      fc = [...Array(7)].map((_, i) => all.filter(([, e]) => (i ? e.d == day0() + i : e.d <= day0())).length),
      mx = Math.max(1, ...fc),
      WD = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];
    z.innerHTML = `<div class="rvg"><div>${
      Object.keys(G).length
        ? `<h3>Neyi tekrar edelim?</h3><div class="chips" id="rvt1">${Object.entries(G)
            .map(([g, n]) => `<button data-g="${g}" aria-pressed="${!C.off.includes(g)}">${g} <b>${n}</b></button>`)
            .join("")}</div>`
        : ""
    }<h3>Kaç soru?</h3><div class="chips" id="rvt2">${[10, 20, 40, 0].map((n) => `<button data-n="${n}" aria-pressed="${C.n == n}">${n || "Bekleyenlerin hepsi"}</button>`).join("")}</div>${
      C.n && P.n
        ? `<label class="smu"><input type="checkbox" id="rvt3" ${C.mix ? "checked" : ""}> Yer kalırsa çalıştığım konulardan da sor</label>`
        : ""
    }<p class="cta"><button class="btn a" ${tot ? "" : "disabled"}>Başla: ${tot} soru</button>${yz ? `<a class="btn ghost" href="#yazma">Yazma: ${yz} harfin günü geldi</a>` : ""}</p>${tot ? `<p class="note">Yaklaşık ${Math.max(1, Math.round(tot / 5))} dakika. Yanlış yaptığın soru aynı turda yeniden gelir.</p>` : ""}</div><div><h3>Önündeki yedi gün</h3><ul class="fc7" aria-label="Günlere göre bekleyen kayıtlar">${fc
      .map(
        (n, i) =>
          `<li><span style="height:${(n / mx) * 100}%"></span><b>${n}</b><small>${i ? WD[new Date((day0() + i) * 864e5).getUTCDay()] : "Bugün"}</small></li>`,
      )
      .join("")}</ul></div></div>`;
    const put = (o) => {
      st.rc = { ...rcf(), ...o };
      save();
      rvOpen(1);
    };
    if ($("#rvt1"))
      $("#rvt1").onclick = (e) => {
        const b = e.target.closest("button");
        if (b) put({ off: C.off.includes(b.dataset.g) ? C.off.filter((x) => x != b.dataset.g) : [...C.off, b.dataset.g] });
      };
    $("#rvt2").onclick = (e) => {
      const b = e.target.closest("button");
      if (b) put({ n: +b.dataset.n });
    };
    if ($("#rvt3")) $("#rvt3").onchange = (e) => put({ mix: e.target.checked });
    $(".a", z).onclick = () => rvStart();
  }
  // yanlışın geldiği yer; eski kayıtlarda sorunun kendisinden bulunur
  function srcNow(a) {
    if (cur == "kelimeler") return "Sözcük kartları";
    if (cur == "yazma" && yArea == "h" && hOn())
      return "Harf oyunları" + ($("#hg .hgh strong") ? ": " + $("#hg .hgh strong").textContent : "");
    if (cur == "yazma") return "Yazma atölyesi";
    if (cur == "tekrar") return "Günün tekrarı";
    if (cur == "diyalog") return "Diyalog";
    const n = uName(cur) || "Ekler",
      v = $('.view[data-view="' + cur + '"]'),
      act = v && $(".act[aria-pressed=true]", v);
    if (a == "quiz") return n + ": sınav";
    if (lastB && lastB.closest(".kbox")) return n + ": harf sınavı";
    return n + (act ? ": " + act.textContent.trim() : "");
  }
  function eFrom(e) {
    if (e.a == "dlg") return "Diyalog: " + (dlgBy(e.q.i) || { t: "" }).t;
    if (e.from) return e.from;
    if (e.a == "quiz") return (uName(e.q.u) || "Ekler") + ": sınav";
    if (e.a == "chat") return uName(e.q.u) + ": Sohbet et";
    if (e.u) return uName(e.u) || "Ekler";
    if (e.a == "yaz") return "Yazma atölyesi";
    if (e.a == "kana") return "Harf alıştırması";
    if (WK[e.q]) {
      const l = LISTS.find((x) => x[3].includes(e.q)),
        s = ST.find((x) => x[2] == WK[e.q][4]);
      return "Sözcük: " + (s ? s[1] + " durağı" : l ? l[2] : "liste");
    }
    return "Alıştırma";
  }
  // kaydın seslendirilecek Japoncası
  function eSay({ a, q }) {
    try {
      if (a == "w" || a == "tile" || a == "tahmin") return wOf(q)[3];
      if (a == "kana" || a == "kj" || a == "yaz") return I[q].k ? I[q].e[2] : kSay(q);
      if (a == "dlg") return sayOf(q.n == 3 ? dlgBy(q.i).l[dlgBy(q.i).o][1] : dlgBy(q.i).q[q.n][2][0]);
      if (a == "ek") return sayOf(q.m);
      if (a == "dinle") return q.w ? wOf(q.w)[3] : sayOf(q.m);
      if (a == "cift") return sayOf(q.p[2 * q.k]);
      if (a == "chat") {
        const s = CHAT[q.u].s[q.i];
        return sayOf(isJ(s[3][0][0]) ? s[3][0][0] : s[0]);
      }
      if (a == "quiz") return $$("#q-" + q.u + " .q")[q.i].dataset.as || $$("#q-" + q.u + " .q")[q.i].dataset.qs || "";
    } catch (e) {}
    return "";
  }

  // ---------- Diyaloglar: liste (#diyalog) ve tek konuşma (#diyalog-5) ----------
  const DN = (i) => "D" + String(i + 1).padStart(2, "0"),
    // i ekrandaki sıra; ilerleme ise diyaloğun değişmeyen numarasıyla (n) saklanır
    dlgDone = (i) => !!st.act["diyalog." + DLG[i].n],
    dlgBy = (n) => DLG.find((D) => D.n == n),
    // Türkçe açıklamanın içindeki Japoncayı romajisiyle gösterir
    mixJ = (t) =>
      trOf(
        t.replace(/[{〜]?[ぁ-ヿ一-鿿](?:[ぁ-ヿ一-鿿{}_]|[ 、。](?=[ぁ-ヿ一-鿿]))*。?/g, (s) => {
          const m = /^[はへを]$/.test(s)
            ? "{" + s + "}"
            : s
                .replace(/、(?! )/g, "、 ")
                .replace(/([^ _^}])(から|まで)です/g, "$1{$2}です")
                .replace(/([^ _^])です/g, "$1_です")
                .replace(/ですね/g, "です{ね}")
                .replace(/(です|ます|ません|ましょう)か(?=$|。)/g, "$1{か}")
                .replace(/([^ {])([はがをにへでもとの])(?= )/g, (x, a, p) =>
                  /^(この|あの|その|ても|でも|まで)$/.test(x) ? x : a + "{" + p + "}",
                );
          return "\u0001" + btoa(encodeURIComponent(m)) + "\u0002";
        }),
      ).replace(/\u0001(.*?)\u0002/g, (_, x) => `<span class="jj">${J(decodeURIComponent(atob(x))).trim()}</span>`),
    dlgLines = (D) =>
      D.l
        .map(
          ([m, a, t]) =>
            `<li class="${m ? "me" : "ot"}"><span class="who">${m ? "Haruka" : D.w}</span>${sayBtn(a)}<div>${JJ(a)}<span class="t">${trOf(t)}</span></div></li>`,
        )
        .join("");
  function dlgList() {
    const n = DLG.filter((_, i) => dlgDone(i)).length;
    const nxd = Math.max(
      0,
      DLG.findIndex((_, i) => !dlgDone(i)),
    );
    let g = "";
    $("#dgv").innerHTML =
      `<section class="band sky"><h1>Diyaloglar</h1><p class="lead">Günlük hayattan ${DLG.length} A1 konuşması. Hepsinde Haruka var: evde, markette, üniversitede, otobüste. Önce dinle, sonra çevirileri gizle, en son bir rolü kendin oyna.</p><p class="prog"><strong>${n}</strong> / ${DLG.length} diyalog tamam</p><p class="cta"><a class="btn" href="#diyalog-${nxd + 1}">${n && n < DLG.length ? "Sıradaki" : "Başla"}: ${DLG[nxd].t}</a><button class="btn ghost" id="dgz">Bana bir tane seç</button></p></section><section class="band">` +
      DLG.map((D, i) => {
        const h = D.g == g ? "" : (g ? "</ol>" : "") + `<h2 class="dgh">${D.g}</h2><ol class="dgl">`;
        g = D.g;
        return (
          h +
          `<li class="${dlgDone(i) ? "done" : ""}"><a href="#diyalog-${i + 1}"><span class="code">${DN(i)}</span><span class="dgt"><strong>${D.t}</strong>${J(D.p)}<span class="dgd">${D.d}</span></span>${dlgDone(i) ? '<span class="dgk">Tamam</span>' : ""}</a></li>`
        );
      }).join("") +
      "</ol></section>";
    // önce bitirilmemişlerden rastgele
    $("#dgz").onclick = () => {
      const a = DLG.map((_, i) => i),
        b = a.filter((i) => !dlgDone(i));
      clicked = 1;
      location.hash = "diyalog-" + (one1(b.length ? b : a) + 1);
    };
  }
  // durak sayfalarındaki konuşmanın altına o durağa uyan diyaloglar
  $$(".view").forEach((v) => {
    const L = DLG.map((D, i) => [D, i]).filter(([D]) => D.s == v.dataset.view),
      d = $(".dlg", v);
    if (d && L.length)
      d.insertAdjacentHTML(
        "afterend",
        `<p class="dgs"><strong>Aynı konuda diyaloglar</strong>${L.map(([D, i]) => `<a href="#diyalog-${i + 1}">${D.t}</a>`).join("")}</p>`,
      );
  });
  function dlgOpen(i) {
    const D = DLG[i],
      S1 = ST.find((s) => s[0] == D.s),
      lnk = (k, t, c) => (DLG[k] ? `<a class="btn ghost ${c}" href="#diyalog-${k + 1}">${t(DLG[k].t)}</a>` : "<span></span>");
    $("#dgv").innerHTML =
      `<section class="band sky dgtop"><a href="#diyalog">← Bütün diyaloglar</a><div class="dgn"><span class="code">${DN(i)}</span><h1>${D.t}</h1><span>${J(D.p)}</span></div><p class="lead">${D.d}</p><p class="note">Bu konuşma en rahat <a href="#${D.s}">${S1[2]} ${S1[1]}</a> durağından sonra anlaşılır; romaji ve çeviriyle şimdi de çalışabilirsin.</p></section>
<section class="band"><div class="hd"><h2>Konuşma</h2><button class="btn dgp">${IC} Tümünü dinle</button></div>
<div class="chips rl"><button class="dgt1" aria-pressed="false">Çevirileri gizle</button></div>
<div class="dgr"><span id="dgrl">Benim rolüm</span><div class="chips" role="group" aria-labelledby="dgrl"><button data-r="" aria-pressed="true">Yok, dinliyorum</button><button data-r="role" aria-pressed="false">Haruka</button><button data-r="role2" aria-pressed="false">${D.w}</button></div></div>
<p class="note rln">Rol seçince o kişinin satırları bulanıklaşır: önce kendin söyle, sonra satıra dokunup aç. “Tümünü dinle” senin sıran gelince boşluk bırakır.</p>
<ol class="dlg">${dlgLines(D)}</ol></section>
<section class="band tint dg2"><div><h2>Sözcükler</h2><ul class="dgw">${D.v.map(([a, t]) => `<li>${sayBtn(a)}<div>${JJ(a)}<span class="t">${t}</span></div></li>`).join("")}</ul></div><div><h2>Bu diyalogdan bir kalıp</h2><p class="qj">${JJ(D.k[0])}</p><p class="lead">${mixJ(D.k[1])}</p></div></section>
<section class="band sky" id="dgq"><h2>Anladın mı?</h2><p class="lead">Sorular Japonca. Hoparlöre dokunup her cümleyi dinleyebilir, “Türkçe çeviri” ile anlamları açıp kapatabilirsin.</p><div class="stage"></div>
<p class="cta dgnav">${lnk(i - 1, (t) => "← " + t, "")}${lnk(i + 1, (t) => t + " →", "")}</p></section>`;
    const z = $("#dgv"),
      d = $(".dlg", z);
    let role = "";
    $(".dgt1", z).onclick = (e) => {
      e.currentTarget.setAttribute("aria-pressed", d.classList.toggle("notr"));
      $$(".peek", d).forEach((x) => x.classList.remove("peek"));
    };
    $(".dgr", z).onclick = (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      hush();
      role = b.dataset.r;
      d.classList.remove("role", "role2");
      if (role) d.classList.add(role);
      $$(".peek", d).forEach((x) => x.classList.remove("peek"));
      $$(".dgr button", z).forEach((x) => x.setAttribute("aria-pressed", x == b));
    };
    d.onclick = (e) => {
      const l = e.target.closest("li");
      if (l && !e.target.closest("button")) l.classList.add("peek");
    };
    $(".dgp", z).onclick = () =>
      speak(
        $$("li", d).map((l) => {
          const b = $(".say", l),
            mine = role && l.classList.contains(role == "role" ? "me" : "ot");
          return [mine ? null : b.dataset.say, b, Math.max(2500, b.dataset.say.length * 330)];
        }),
      );
    let c = null;
    const quiz = () => {
      if (c) c.dead = 1;
      const el = document.createElement("div");
      $(".stage", z).replaceChildren(el);
      c = {
        u: "diyalog",
        a: String(D.n),
        m: "dlg",
        el,
        open: (x) => {
          if (x != String(D.n)) {
            clicked = 1;
            location.hash = "diyalog-" + (DLG.findIndex((d) => d.n == x) + 1);
            return;
          }
          quiz();
          $("#dgq").scrollIntoView();
        },
        next: DLG[i + 1] && [String(DLG[i + 1].n), DLG[i + 1].t],
      };
      round(c, 4, () => [0, 1, 2, 3].map((n) => ({ i: D.n, n })), RD.dlg);
    };
    quiz();
  }
  // sorulardaki Türkçe çeviriler (bütün diyaloglarda ve tekrarda aynı ayar)
  addEventListener("click", (e) => {
    if (!e.target.closest(".dqt")) return;
    st.qt = !st.qt;
    save();
    paint();
  });

  let hUI = () => {},
    hPool = () => null;
  // ---------- Hata defteri listesi: açılan ayrıntı, seçerek çıkarma, geri alma ----------
  const eS = { sel: new Set(), open: null, f: "", all: 0, undo: null },
    eGr = (a, q) =>
      a == "yaz"
        ? "Yazma"
        : a == "kana" || a == "kj"
          ? "Harfler"
          : /^(w|tile|tahmin)$/.test(a) || (a == "dinle" && q && q.w)
            ? "Sözcükler"
            : a == "dlg"
              ? "Diyaloglar"
              : "Dil bilgisi",
    eWhen = (d) => {
      const x = d - day0();
      return x <= 0 ? "bugün" : x == 1 ? "yarın" : x + " gün sonra";
    },
    eDate = (t) => new Date(t).toLocaleDateString("tr-TR", { day: "numeric", month: "long" }),
    // sorunun kendisi ve doğru cevabı: [soru, doğru, açıklama]
    eAns = ({ a, q }) => {
      const sj = (m) => `${JJ(m)} ${sayBtn(m)}`,
        kj = (k) =>
          `<span class="j">${k}</span> <button class="say" data-say="${esc(I[k].k ? I[k].e[2] : kSay(k))}" aria-label="Dinle">${IC}</button>`;
      if (a == "w" || a == "tile" || a == "tahmin") {
        const w = wOf(q);
        return [w[2], `${wH(w)} <button class="say" data-say="${esc(w[3])}" aria-label="Dinle">${IC}</button>`, ""];
      }
      if (a == "kana" || a == "kj" || a == "yaz")
        return [a == "yaz" ? `“${I[q].r}” yazılışı` : "Bu işaret nasıl okunur?", `${kj(q)} ${I[q].r}`, tipOf(q)];
      if (a == "quiz") {
        const s = $$("#q-" + q.u + " .q")[q.i],
          g = $(".os [data-ok='1']", s);
        return [$(".qs>span:last-child", s).innerHTML, g ? g.innerHTML : "", $(".why", s).innerHTML];
      }
      if (a == "chat") {
        const s = CHAT[q.u].s[q.i],
          o = s[3][0][0];
        return [`${sj(s[0])}<span class="t">${s[2]}</span>`, isJ(o) ? sj(o) : o, ""];
      }
      if (a == "dlg") {
        const D = dlgBy(q.i);
        if (q.n == 3) return [`Cümleyi kur: “${trOf(D.l[D.o][2])}”`, sj(D.l[D.o][1]), ""];
        const s = D.q[q.n];
        return [
          `${sj(s[0])}<span class="t">${s[1]}</span>`,
          `${sj(s[2][0])}<span class="t">${s[2][1]}</span>`,
          `<a href="#diyalog-${DLG.indexOf(D) + 1}">Diyaloğu aç: ${D.t}</a>`,
        ];
      }
      if (a == "ek")
        return [
          `${JJ(q.m.slice(0, q.i) + "＿" + q.m.slice(q.i + q.p.length + 2))}<span class="t">${strip(q.t)}</span>`,
          `${sj(q.m)}<span class="t">${trOf(q.t)}</span>`,
          "",
        ];
      if (a == "dinle")
        return q.w ? eAns({ a: "w", q: q.w }) : ["Duyduğun cümlenin anlamı", `${sj(q.m)}<span class="t">${strip(q.t)}</span>`, ""];
      if (a == "cift") {
        const p = q.p;
        return ["Uzun mu, kısa mı?", `${sj(p[2 * q.k])} ${p[2 * q.k + 1]}`, `Karıştırılan eşi: ${JJ(p[2 - 2 * q.k])} ${p[3 - 2 * q.k]}`];
      }
      return ["", "", ""];
    };
  function eDetail(li, k) {
    const e = st.err[k],
      d = $(".ed", li);
    let A = ["", "", ""];
    try {
      A = eAns(e);
    } catch (x) {}
    const row = (t, h) => (h ? `<div><dt>${t}</dt><dd>${h}</dd></div>` : "");
    d.innerHTML = `<dl>${row("Nereden geldi", esc(eFrom(e)) + ", " + eDate(e.t))}${row("Soru", A[0])}${row("Senin cevabın", e.w ? `<span class="ew">${esc(e.w)}</span>` : "")}${row("Doğrusu", A[1] || esc(e.c || ""))}${row("Açıklama", [e.m ? `<p>${e.a == "dlg" ? mixJ(e.m) : esc(e.m)}</p>` : "", A[2] ? `<p>${A[2]}</p>` : ""].join(""))}${row("Durum", `${e.lrn ? "Kartta “Tekrar sor” dedin" : e.n + " kez yanlış"}. ${e.s ? "Farklı günlerde " + e.s + " / " + DONE + " kez doğru bildin. " : ""}Sıradaki tekrar: ${eWhen(e.d)}.`)}</dl><p class="cta"><button class="btn eqn">Şimdi yeniden çöz</button><button class="btn ghost exd">Defterden çıkar</button></p><div class="eqz"></div>`;
    d.hidden = false;
    $(".exd", d).onclick = () => eDrop([k]);
    $(".eqn", d).onclick = (ev) => {
      const dr = rvDraw({ ...e, s: 0 }),
        x = $(".eqz", d);
      ev.currentTarget.hidden = true;
      if (!dr) return;
      x.innerHTML = '<div class="bd"></div><div class="fd" aria-live="polite"></div>';
      eS.hold = 1;
      try {
        ask1(
          x,
          dr,
          e.q,
          "Kapat",
          (ok) => {
            if (!st.err[k]) return;
            if (ok && e.d <= day0()) hit(k);
            else if (!ok) miss(e.a, e.u, e.q);
          },
          () => {
            eS.hold = 0;
            eS.open = null;
            dueP();
          },
        );
      } catch (er) {
        eS.hold = 0;
        x.innerHTML = '<p class="note">Bu soru artık sitede yok. Defterden çıkarabilirsin.</p>';
      }
    };
  }
  function eDrop(K) {
    eS.undo = K.filter((k) => st.err[k]).map((k) => [k, st.err[k]]);
    K.forEach((k) => {
      delete st.err[k];
      eS.sel.delete(k);
    });
    if (K.includes(eS.open)) eS.open = null;
    eS.hold = 0;
    save();
    dueP();
  }
  function errList() {
    if (eS.hold) return;
    const E = Object.entries(st.err)
        .filter(([, e]) => e.s < DONE)
        .sort((a, b) => a[1].d - b[1].d || b[1].n - a[1].n),
      known = Object.keys(st.err).length - E.length,
      G = {};
    E.forEach(([, e]) => (G[eGr(e.a, e.q)] = (G[eGr(e.a, e.q)] || 0) + 1));
    if (eS.f && !G[eS.f]) eS.f = "";
    [...eS.sel].forEach((k) => (!st.err[k] || st.err[k].s >= DONE) && eS.sel.delete(k));
    const L = E.filter(([, e]) => !eS.f || eGr(e.a, e.q) == eS.f),
      V = eS.all ? L : L.slice(0, 20);
    $("#rvf").innerHTML =
      Object.keys(G).length > 1
        ? [["", "Hepsi", E.length], ...Object.entries(G).map(([g, n]) => [g, g, n])]
            .map(([v, t, n]) => `<button data-f="${v}" aria-pressed="${eS.f == v}">${t} <b>${n}</b></button>`)
            .join("")
        : "";
    const s = eS.sel.size,
      u = eS.undo;
    $("#rvm").innerHTML =
      (E.length
        ? `<label><input type="checkbox" class="ea" ${L.length && L.every(([k]) => eS.sel.has(k)) ? "checked" : ""}> Tümünü seç</label><button class="btn ghost es" ${s ? "" : "disabled"}>Seçilenleri çıkar${s ? ` (${s})` : ""}</button>`
        : "") + (u ? `<span class="eu">${u.length} kayıt çıkarıldı. <button>Geri al</button></span>` : "");
    $("#rvl").innerHTML = V.length
      ? V.map(
          ([k, e]) =>
            `<li data-k="${esc(k)}"><div class="er"><input type="checkbox" class="ec" aria-label="Seç" ${eS.sel.has(k) ? "checked" : ""}><button class="eb" aria-expanded="false"><span>${lab(e)}</span><small><span>${esc(eFrom(e))}</span><span>${e.lrn ? "tekrar istedin" : e.n + " yanlış"}</span><span>${eWhen(e.d)}</span></small></button>${eSay(e) ? `<button class="say" data-say="${esc(eSay(e))}" aria-label="Dinle">${IC}</button>` : ""}</div><div class="ed" hidden></div></li>`,
        ).join("")
      : "<li>Şimdilik hata yok.</li>";
    $("#rvk").innerHTML =
      (L.length > V.length ? `<button class="btn ghost em">${L.length - V.length} hata daha göster</button> ` : "") +
      (known ? `${known} hatayı tamamen öğrendin.` : "");
    if (eS.open) {
      const li = $$("#rvl li").find((x) => x.dataset.k == eS.open);
      if (li) {
        $(".eb", li).setAttribute("aria-expanded", true);
        eDetail(li, eS.open);
      } else eS.open = null;
    }
  }
  $("#rvl").onclick = (ev) => {
    const b = ev.target.closest(".eb");
    if (!b) return;
    const k = b.closest("li").dataset.k;
    eS.hold = 0;
    eS.open = eS.open == k ? null : k;
    errList();
    const n = $$("#rvl li").find((x) => x.dataset.k == k);
    if (n) $(".eb", n).focus({ preventScroll: true });
    // açılan kaydın Japoncası okunur
    if (n && eS.open && eSay(st.err[k])) speak([[eSay(st.err[k]), $(".er .say", n)]]);
  };
  $("#rvl").onchange = (ev) => {
    if (!ev.target.classList.contains("ec")) return;
    const k = ev.target.closest("li").dataset.k;
    if (ev.target.checked) eS.sel.add(k);
    else eS.sel.delete(k);
    const s = eS.sel.size,
      x = $("#rvm .es");
    x.disabled = !s;
    x.textContent = "Seçilenleri çıkar" + (s ? ` (${s})` : "");
    $("#rvm .ea").checked = $$("#rvl .ec").every((c) => c.checked);
  };
  $("#rvm").onchange = (ev) => {
    if (!ev.target.classList.contains("ea")) return;
    const on = ev.target.checked;
    Object.entries(st.err).forEach(([k, e]) => {
      if (e.s < DONE && (!eS.f || eGr(e.a, e.q) == eS.f)) eS.sel[on ? "add" : "delete"](k);
    });
    eS.hold = 0;
    errList();
  };
  $("#rvm").onclick = (ev) => {
    if (ev.target.closest(".es")) eDrop([...eS.sel]);
    if (ev.target.closest(".eu button")) {
      eS.undo.forEach(([k, e]) => st.err[k] || (st.err[k] = e));
      eS.undo = null;
      save();
      dueP();
    }
  };
  $("#rvf").onclick = (ev) => {
    const b = ev.target.closest("button");
    if (!b) return;
    eS.f = b.dataset.f;
    eS.all = 0;
    eS.hold = 0;
    errList();
  };
  $("#rvk").onclick = (ev) => {
    if (!ev.target.closest(".em")) return;
    eS.all = 1;
    errList();
  };

  // ---------- Bugünün hattı, seri ve damga defteri ----------
  const DAYT = [
      ["h", 10, "10 harf ya da sözcük", "Yaz, oyna ya da kartlara bak.", () => (Object.keys(st.known).length ? "#kelimeler" : "#harf")],
      ["g", 1, "1 diyalog ya da etkinlik", "Bir diyaloğun ya da durağın etkinliğini bitir.", () => "#diyalog"],
      ["r", 5, "5 tekrar sorusu", "Hataların önce gelir.", () => "#tekrar"],
    ],
    dyn = (d, t) => Math.min(t[1], (st.dy[d] || {})[t[0]] || 0),
    dyk = (d) => DAYT.filter((t) => dyn(d, t) >= t[1]).length;
  // günde en az bir durak yeten seri; bugün henüz yoksa dünden sayılır
  const streak = () => {
    let d = day0(),
      n = 0;
    if (!dyk(d)) d--;
    while (dyk(d)) {
      n++;
      d--;
    }
    return n;
  };
  function tick(k, n = 1) {
    const d = day0(),
      a = dyk(d);
    if (!st.dy[d]) st.dy[d] = {};
    st.dy[d][k] = (st.dy[d][k] || 0) + n;
    Object.keys(st.dy).forEach((x) => x < d - 60 && delete st.dy[x]);
    save();
    const b = dyk(d);
    daily();
    if (b > a) {
      stamps();
      if (b == 3) toast("Bugünün hattı tamam: üç durak da bitti. おつかれさま！");
    }
  }
  function daily() {
    const d = day0(),
      k = dyk(d),
      s = streak(),
      nx = DAYT.findIndex((t) => dyn(d, t) < t[1]);
    $("#dyl").innerHTML = DAYT.map((t, i) => {
      const n = dyn(d, t),
        ok = n >= t[1];
      return `<li class="${ok ? "ok" : i == nx ? "nw" : ""}"><a href="${t[4]()}"><i aria-hidden="true"></i><strong>${t[2]}</strong><span>${ok ? "Tamam" : t[1] > 1 && n ? `${n} / ${t[1]}` : t[3]}</span></a></li>`;
    }).join("");
    $("#dys").textContent =
      (k == 3 ? "Son durağa vardın. Yarın yeni sefer var." : k ? `${k} / 3 durak geçildi.` : "Günde on dakika, üç kısa durak.") +
      (s > 1 ? ` ${s} gündür yoldasın.` : "");
    const L = [...new Set(LISTS.filter((l) => l[1] == "i").flatMap((l) => l[3]))],
      w = WK[L[(d * 37) % L.length]];
    $("#dyp").innerHTML =
      `<h3>Günün ifadesi</h3><p class="j" lang="ja">${w[0]}</p><p class="ro">${w[1]}</p><p class="t">${w[2]}</p><button class="btn ghost" data-say="${esc(w[3])}">${IC} Dinle, tekrar et</button>`;
    $("#dyc").textContent = STP.filter((x) => st.sp[x[0]]).length + " / " + STP.length;
  }
  const kn = () => Object.keys(st.known).length,
    gdn = (g) => "Bu bölümdeki " + DLG.filter((D) => D.g == g).length + " diyalog",
    grp = (g) => () => DLG.every((D, i) => D.g != g || dlgDone(i)),
    // [ad, damgadaki işaret, başlık, nasıl kazanılır, koşul]
    STP = [
      ...[
        ["hiragana", "あ"],
        ["katakana", "ア"],
        ["tanisma", "人"],
        ["sayilar", "円"],
        ["yerler", "駅"],
        ["fiiller", "日"],
        ["randevu", "月"],
        ["sifatlar", "花"],
        ["alisveris", "店"],
        ["kanji", "山"],
        ["test", "終"],
      ].map(([u, c]) => [u, c, ST.find((s) => s[0] == u)[1], "Durağın sınavında %70", () => !!st.done[u]]),
      ["d-ev", "家", "Evde", gdn("Evde"), grp("Evde")],
      ["d-al", "買", "Alışverişte", gdn("Alışverişte"), grp("Alışverişte")],
      ["d-ye", "食", "Yemekte", gdn("Yemekte"), grp("Yemekte")],
      ["d-un", "学", "Üniversitede", gdn("Üniversitede"), grp("Üniversitede")],
      ["d-yo", "道", "Yolda", gdn("Yolda"), grp("Yolda")],
      ["d-gu", "話", "Günlük işler", gdn("Günlük işler"), grp("Günlük işler")],
      ["s3", "三", "Üç gün", "3 gün üst üste en az bir günlük durak", () => streak() >= 3],
      ["s7", "七", "Bir hafta", "7 gün üst üste en az bir günlük durak", () => streak() >= 7],
      ["s30", "火", "Otuz gün", "30 gün üst üste en az bir günlük durak", () => streak() >= 30],
      ["w100", "百", "Yüz sözcük", "“Biliyorum” dediğin 100 sözcük", () => kn() >= 100],
      ["w500", "本", "Beş yüz sözcük", "“Biliyorum” dediğin 500 sözcük", () => kn() >= 500],
    ],
    stm = (x, i, on) =>
      `<span class="stm ${on ? "" : "off"}" style="--r:${((i * 47) % 17) - 8}deg" aria-hidden="true"><b class="j">${x[1]}</b></span>`;
  // istasyon melodileri: her damganın kendi kısa ezgisi (bu site için yazıldı)
  // [kök nota, beş sesli dizide basamaklar, süreler (0,14 sn birimiyle)]
  const MEL = [
    [60, "02354", "11114"],
    [62, "4532532", "1121124"],
    [60, "3543023", "2112114"],
    [65, "0123403", "1111224"],
    [63, "5434235", "1121124"],
    [67, "0250354", "2112114"],
    [58, "3565432", "1111224"],
    [64, "2425354", "1111114"],
    [62, "5302430", "2111214"],
    [60, "7564535", "1121124"],
    [65, "0357535", "1111224"],
    [59, "3535064", "1111214"],
    [66, "4232530", "2111124"],
    [61, "0342535", "1212114"],
    [64, "5342032", "1112214"],
    [57, "5675465", "1111224"],
    [63, "2350235", "1121124"],
    [68, "0243125", "1111114"],
    [60, "35745325", "11112114"],
    [62, "02357545", "11111124"],
    [58, "57865475", "11211114"],
    [65, "0235467875", "1111112214"],
  ];
  let mA = null,
    mT = 0;
  function mstop() {
    clearTimeout(mT);
    if (mA) mA.close().catch(() => {});
    mA = null;
    $$(".sbb.on2").forEach((b) => b.classList.remove("on2"));
  }
  function mplay(i, end) {
    mstop();
    try {
      const A = (mA = new (window.AudioContext || window.webkitAudioContext)()),
        [root, deg, dur] = MEL[i % MEL.length],
        SC = [0, 2, 4, 7, 9];
      if (A.state == "suspended") A.resume();
      let t = A.currentTime + 0.06;
      [...deg].forEach((d, n) => {
        const len = dur[n] * 0.14,
          f = 440 * 2 ** ((root + SC[d % 5] + 12 * Math.floor(d / 5) - 69) / 12),
          ring = n == deg.length - 1 ? 1.1 : len + 0.22;
        // çan sesi: ana ses ve hafif bir üst ses
        [
          [f, 0.13, "triangle"],
          [f * 2, 0.035, "sine"],
        ].forEach(([q, v, ty]) => {
          const o = A.createOscillator(),
            g = A.createGain();
          o.type = ty;
          o.frequency.value = q;
          g.gain.setValueAtTime(0.0001, t);
          g.gain.exponentialRampToValueAtTime(v, t + 0.015);
          g.gain.exponentialRampToValueAtTime(0.0001, t + ring);
          o.connect(g).connect(A.destination);
          o.start(t);
          o.stop(t + ring + 0.05);
        });
        t += len;
      });
      mT = setTimeout(() => (mstop(), end && end()), (t - A.currentTime + 1) * 1000);
      return 1;
    } catch (e) {
      mA = null;
      return 0;
    }
  }
  function melody(i) {
    if (st.mu === false || !canPlay()) return;
    mplay(i || 0);
  }
  let stT;
  function stamps(quiet) {
    const N = STP.filter((x) => !st.sp[x[0]] && x[4]());
    if (!N.length) return;
    N.forEach((x) => (st.sp[x[0]] = day0()));
    save();
    $("#dyc").textContent = STP.filter((x) => st.sp[x[0]]).length + " / " + STP.length;
    if (cur == "damga") book();
    if (quiet) return;
    const x = N[N.length - 1],
      b = $("#stn");
    b.innerHTML = `${stm(x, STP.indexOf(x), 1)}<div><strong>Yeni damga: ${x[2]}</strong><a href="#damga">Deftere bak</a></div><button aria-label="Kapat">×</button>`;
    b.hidden = false;
    $("button", b).onclick = $("a", b).onclick = () => (b.hidden = true);
    clearTimeout(stT);
    stT = setTimeout(() => (b.hidden = true), 8000);
    melody(STP.indexOf(x));
  }
  function book() {
    const n = STP.filter((x) => st.sp[x[0]]).length;
    $("#sbk").innerHTML = STP.map((x, i) => {
      const d = st.sp[x[0]];
      const body = `${stm(x, i, d)}<strong>${x[2]}</strong><span>${d ? new Date(d * 864e5).toLocaleDateString("tr-TR", { day: "numeric", month: "long", timeZone: "UTC" }) : x[3]}</span>`;
      // kazanılan damgaya dokununca melodisi çalar
      return d
        ? `<li><button class="sbb" data-i="${i}" aria-label="${x[2]} melodisini çal">${body}<small>♪ Melodisini çal</small></button></li>`
        : `<li>${body}</li>`;
    }).join("");
    $("#sbn").textContent = `${n} / ${STP.length} damga`;
    $("#smu").checked = st.mu !== false;
  }
  $("#sbk").onclick = (e) => {
    const b = e.target.closest(".sbb");
    if (!b) return;
    if (b.classList.contains("on2")) return mstop();
    hush();
    if (mplay(+b.dataset.i)) b.classList.add("on2");
    else toast("Bu tarayıcı melodiyi çalamıyor.");
  };
  $("#smu").onchange = (e) => {
    st.mu = e.target.checked;
    save();
    if (st.mu) melody();
  };
  // doğru cevapta kısa Japonca övgü; üst üste doğrular sayılır
  let combo = 0;
  const YAY = [
      ["せいかい！", "seikai: doğru"],
      ["いいね！", "ii ne: güzel"],
      ["すごい！", "sugoi: harika"],
      ["そのとおり！", "sono tōri: aynen öyle"],
      ["よくできました！", "yoku dekimashita: aferin"],
    ],
    yay = (ok) => {
      combo = ok ? combo + 1 : 0;
      if (!ok) return "Olmadı";
      const y = YAY[(combo - 1) % YAY.length];
      return `Doğru <span class="yay"><span class="j" lang="ja">${y[0]}</span> <small>${y[1]}${combo > 2 ? `, ${combo} üst üste` : ""}</small></span>`;
    };
  // gündüz / gece
  const TK = "ilkdurak-tema",
    dark = () => {
      const t = document.documentElement.dataset.theme;
      return t ? t == "dark" : matchMedia("(prefers-color-scheme:dark)").matches;
    },
    thp = () => {
      const d = dark();
      $("#thm").setAttribute("aria-label", d ? "Gündüz görünümüne geç" : "Gece görünümüne geç");
      $("#thm").title = d ? "Gündüz görünümü" : "Gece görünümü";
      $("#thm").classList.toggle("nt2", d);
      const m = $('meta[name="theme-color"]');
      if (m) m.content = d ? "#0d1a24" : "#cf3f0b";
    };
  $("#thm").onclick = () => {
    const t = dark() ? "light" : "dark";
    document.documentElement.dataset.theme = t;
    try {
      localStorage.setItem(TK, t);
    } catch (e) {}
    thp();
    if (Y.pad) Y.pad.size();
  };
  {
    const m = matchMedia("(prefers-color-scheme:dark)");
    if (m.addEventListener) m.addEventListener("change", thp);
    else if (m.addListener) m.addListener(thp);
  }
  thp();
  // sayfayı gösteren uygulama temayı değiştirirse kendi seçimin korunur
  new MutationObserver(() => {
    let t = null;
    try {
      t = localStorage.getItem(TK);
    } catch (e) {}
    if (t && document.documentElement.dataset.theme != t) document.documentElement.dataset.theme = t;
    else thp();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  // ---------- Telefon: alt menü, “Diğer” sayfası, yukarı düğmesi, kart kaydırma ----------
  const mob = () => matchMedia("(max-width:640px)").matches,
    // alt menünün kapladığı yer
    navH = () => (mob() ? 66 : 0);
  {
    const m = $("#nmore"),
      sh = $("#nsheet"),
      up = $("#upb"),
      shut = () => {
        sh.hidden = true;
        m.setAttribute("aria-expanded", false);
      },
      mark = () => {
        const v = cur;
        m.classList.toggle("on", /^(ekler|test|damga)$/.test(v));
        $$("a", sh).forEach((a) =>
          a.getAttribute("href") == "#" + v ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"),
        );
      };
    m.onclick = (e) => {
      e.stopPropagation();
      sh.hidden = !sh.hidden;
      m.setAttribute("aria-expanded", !sh.hidden);
      mark();
    };
    addEventListener("click", (e) => {
      if (!sh.hidden && (!e.target.closest("#nsheet") || e.target.closest("a"))) shut();
    });
    addEventListener("keydown", (e) => {
      if (e.key == "Escape" && !sh.hidden) {
        shut();
        m.focus();
      }
    });
    addEventListener("hashchange", () => setTimeout(mark, 0));
    setTimeout(mark, 0);
    $("#nkay").onclick = () => {
      shut();
      $("#kayit").scrollIntoView();
    };
    // uzun sayfalarda başa (derslerde bölüm düğmelerine) dönüş
    let tk = 0,
      ly = 0;
    const jump = () => {
        const v = $(".view:not([hidden])"),
          g = v && $("[data-go]", v);
        return g ? g.closest(".chips") || g.parentNode : null;
      },
      see = () => {
        tk = 0;
        // yalnızca yukarı doğru kaydırırken görünür; çalışırken içeriğin üstünü kapatmaz
        const y = scrollY,
          was = ly;
        ly = y;
        if (y > was + 4 || y < innerHeight * 1.4 || !mob()) up.hidden = true;
        else if (y < was - 12) up.hidden = false;
        if (!up.hidden) {
          const t = jump() ? "Bölümlere dön" : "Başa dön";
          up.title = t;
          up.setAttribute("aria-label", t);
        }
      };
    addEventListener("scroll", () => tk || (tk = requestAnimationFrame(see)), { passive: true });
    up.onclick = () => {
      const j = jump(),
        calm = matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth";
      if (j) j.scrollIntoView({ block: "start", behavior: calm });
      else scrollTo({ top: 0, behavior: calm });
    };
    // sözcük kartları: ayarlar tek düğmede
    const kv = $('.view[data-view="kelimeler"]'),
      wo = $("#wopt"),
      sum = () => {
        const s = $("#wsrc [aria-pressed=true]"),
          u = $("#wu"),
          o = u.selectedOptions[0];
        $("span", wo).textContent = [
          s ? s.textContent : "",
          o && !$(".hd .sel", kv).hidden && u.options.length > 1 ? o.textContent.trim() : "",
          $("#wdir [aria-pressed=true] .sh2") ? $("#wdir [aria-pressed=true] .sh2").textContent : "",
        ]
          .filter(Boolean)
          .join(" · ");
      };
    wo.onclick = () => wo.setAttribute("aria-expanded", kv.classList.toggle("wopen"));
    kv.addEventListener("click", () => setTimeout(sum, 0));
    kv.addEventListener("change", () => setTimeout(sum, 0));
    addEventListener("hashchange", () => setTimeout(sum, 0));
    setTimeout(sum, 0);
    // kartı kaydır: sağa “Biliyorum”, sola “Tekrar sor”
    const c = $("#card");
    let s = null;
    c.addEventListener(
      "touchstart",
      (e) => {
        const f = e.target.closest("button.fc");
        s = f && e.touches.length == 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY, f, dx: 0, go: 0 } : null;
      },
      { passive: true },
    );
    c.addEventListener(
      "touchmove",
      (e) => {
        if (!s) return;
        const dx = e.touches[0].clientX - s.x,
          dy = e.touches[0].clientY - s.y;
        if (!s.go) {
          if (Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx)) return (s = null);
          if (Math.abs(dx) < 14) return;
          s.go = 1;
        }
        s.dx = dx;
        s.f.style.transform = `translateX(${dx}px) rotate(${dx / 40}deg)`;
        s.f.classList.toggle("sy", dx > 70);
        s.f.classList.toggle("sn", dx < -70);
      },
      { passive: true },
    );
    const end = (ev) => {
      if (!s) return;
      const { f, dx, go } = s;
      s = null;
      if (!go) return;
      f.style.transform = "";
      f.classList.remove("sy", "sn");
      // kaydırma bir dokunuş sayılıp kartı çevirmesin
      ev.preventDefault();
      if (ev.type == "touchend" && Math.abs(dx) > 70) $(dx > 0 ? "#card .y" : "#card .n").click();
    };
    c.addEventListener("touchend", end);
    c.addEventListener("touchcancel", end);
  }
  // yazma: yeni işarette soru, çizim alanı ve düğmeler ekrana sığacak biçimde kaydır
  function yfit() {
    if (!mob() || cur != "yazma" || !$("#yp .pb")) return;
    const q = $("#yq").getBoundingClientRect(),
      b = $("#yp .pb").getBoundingClientRect();
    // çizim alanı ekranda değilse (harf oyunları açıkken) sayfayı oynatma
    if (yArea == "h") return;
    if (b.bottom > innerHeight - navH() || q.top < 60) scrollTo(0, scrollY + q.top - 66);
  }
  // telefonda alıştırma türleri yana kayar: seçili olan görünür kalsın
  let ysm = "";
  function yseen() {
    const c = $("#ym"),
      b = $("#ym [aria-pressed=true]");
    if (!b || !c.clientWidth || ysm == b.dataset.m) return;
    ysm = b.dataset.m;
    const r = b.getBoundingClientRect(),
      q = c.getBoundingClientRect();
    // sağ kenardaki solma payı kadar boşluk bırak
    if (r.right > q.right - 44) c.scrollLeft += r.right - q.right + 48;
    else if (r.left < q.left) c.scrollLeft -= q.left - r.left + 16;
  }

  // klavye (ders sayfalarındaki ve Günün tekrarı’ndaki çizim alanı): alan odaktayken
  // Enter denetle, ↓ ya da R yeniden çiz, ⌫ ya da Ctrl+Z son çizgiyi geri al, Esc temizle
  addEventListener("keydown", (e) => {
    const c = document.activeElement;
    if (cur == "yazma" || e.altKey || !c || c.tagName != "CANVAS" || !c._pad || !c.isConnected) return;
    const P = c._pad,
      key = e.key.length == 1 ? e.key.toLocaleLowerCase("tr") : e.key,
      pn = c.closest(".panel"),
      again = () => {
        // ders panelinde “Temizle / Yeniden çiz” düğmesi alanı baştan kurar
        if (pn) $(".pb .b", pn).click();
        else P.clear();
      };
    if (e.ctrlKey || e.metaKey) {
      if (key == "z") {
        e.preventDefault();
        P.undo();
      }
      return;
    }
    if (key == "Backspace") {
      e.preventDefault();
      P.undo();
    } else if (key == "Escape" || key == "Delete" || key == "ArrowDown" || key == "r") {
      e.preventDefault();
      if (!e.repeat) again();
    } else if ((key == "Enter" || key == " ") && pn) {
      e.preventDefault();
      const d = $(".dn", pn);
      if (!e.repeat && d && !d.disabled) d.click();
    }
  });

  // ---------- Çalışma süresi: başlat, duraklat, sıfırla ----------
  {
    const SK = "ilkdurak-sure",
      b = $("#tmr"),
      x = $("#tmx");
    let acc = 0,
      from = 0,
      iv = 0;
    const el = () => acc + (from ? Date.now() - from : 0),
      fmt = (ms) => {
        const s = Math.floor(ms / 1000),
          h = Math.floor(s / 3600),
          p = (n) => String(n).padStart(2, "0");
        return (h ? h + ":" + p(Math.floor(s / 60) % 60) : Math.floor(s / 60)) + ":" + p(s % 60);
      },
      keep = () => {
        try {
          if (acc || from) localStorage.setItem(SK, JSON.stringify({ t: el(), on: from ? Date.now() : 0 }));
          else localStorage.removeItem(SK);
        } catch (e) {}
      },
      draw = () => {
        const has = !!(acc || from);
        b.classList.toggle("on1", !!from);
        x.hidden = !has;
        $("span", b).hidden = !has;
        $("span", b).textContent = fmt(el());
        const t = from ? "Süreyi duraklat" : has ? "Süreyi sürdür" : "Çalışma süresini başlat";
        b.title = t;
        b.setAttribute("aria-label", t);
        document.body.classList.toggle("tmon", has);
      },
      run = (on) => {
        clearInterval(iv);
        if (on) {
          from = Date.now();
          iv = setInterval(() => {
            draw();
            if (Math.floor(el() / 1000) % 5 == 0) keep();
          }, 1000);
        } else {
          acc = el();
          from = 0;
        }
        keep();
        draw();
      };
    b.onclick = () => run(!from);
    x.onclick = () => {
      clearInterval(iv);
      acc = from = 0;
      keep();
      draw();
      b.focus({ preventScroll: true });
    };
    addEventListener("pagehide", keep);
    try {
      const o = JSON.parse(localStorage.getItem(SK) || "null");
      if (o && Number.isFinite(o.t) && o.t > 0) {
        acc = o.t;
        // sayfa yenilendiyse sürer; uzun süre kapalı kaldıysa duraklatılmış açılır
        if (o.on && Date.now() - o.on < 15000) run(1);
      }
    } catch (e) {}
    draw();
  }

  // ---------- Harf oyunları: sekiz alıştırma + hata kaydı ----------
  // ipucu: dakutenli ve birleşik harflerde temel harfin ipucunu kullanır
  function tipOf(k) {
    if (!k || !I[k] || /[一-鿿]/.test(k)) return "";
    if (TIPS[k]) return TIPS[k];
    if ([...k].length > 1) {
      const a = k[0],
        b = k[1];
      return `${a} (${I[a] ? I[a].r : ""}) + küçük ${b} → tek hece: ${I[k].r}.`;
    }
    const n = k.normalize("NFD"),
      b = n[0];
    if (b != k && TIPS[b]) return `${TIPS[b]} ${n[1] == "\u309a" ? "Halka" : "İki nokta"} sesi değiştirir: ${I[b].r} → ${I[k].r}.`;
    return "";
  }
  {
    const HV = $("#harf");
    if (HV) {
      const X = st.hx || {},
        H = { a: X.a || "h", l: X.l || "m", t: X.t || 0, n: [10, 20, 30].includes(X.n) ? X.n : 10, r: X.r || null };
      if (!st.he) st.he = {};
      if (!st.hb) st.hb = {};
      if (!st.hl) st.hl = {};
      const isK = (c) => /[ァ-ヺ]/.test(c),
        toK = (c) => c.replace(/[ぁ-ゖ]/g, (x) => String.fromCharCode(x.charCodeAt(0) + 96)),
        toH = (c) => c.replace(/[ァ-ヶ]/g, (x) => String.fromCharCode(x.charCodeAt(0) - 96));
      const AMB = new Set([..."ぢづをヂヅヲ"]);
      // satırlar: 0-9 temel, 10-14 iki nokta ve halka, 15-25 birleşik
      const RWS = {},
        GRP = [
          ["Temel satırlar", 0, 10],
          ["İki nokta ve halka", 10, 15],
          ["Küçük ya, yu, yo ile", 15, 26],
        ];
      for (const s of ["h", "k"]) {
        const L = [],
          t = KS[s].t.slice();
        [5, 5, 5, 5, 5, 5, 5, 3, 5, 3].forEach((n) => L.push(t.splice(0, n)));
        for (let i = 0; i < KS[s].d.length; i += 5) L.push(KS[s].d.slice(i, i + 5));
        for (let i = 0; i < KS[s].y.length; i += 3) L.push(KS[s].y.slice(i, i + 3));
        RWS[s] = L.map((r) => r.filter((k) => I[k]));
      }
      // ilk seçim: yazdığın harflerin satırları; hiç yoksa ilk iki satır
      const defR = (s) => {
        if (st.done[s == "h" ? "hiragana" : "katakana"]) return [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
        const L = RWS[s].map((r, i) => (r.some((k) => st.wr[k] && st.wr[k][3]) ? i : -1)).filter((i) => i >= 0);
        return L.length ? L : [0, 1];
      };
      const fixR = (r) => {
        const o = {};
        for (const s of ["h", "k"]) {
          const a = r && Array.isArray(r[s]) ? r[s].filter((i) => Number.isInteger(i) && RWS[s][i]) : defR(s);
          o[s] = [...new Set(a)].sort((x, y) => x - y);
        }
        return o;
      };
      H.r = fixR(H.r);
      const keep = () => {
          st.hx = JSON.parse(JSON.stringify(H));
          save();
        },
        alf = () => (H.a == "b" ? ["h", "k"] : [H.a]),
        rn = (s, i) => (i == 9 ? "wa, o, n" : I[RWS[s][i][0]].r),
        // oyunlarda çıkabilecek harfler: yalnızca seçili satırlar
        pool = (sc) => (sc ? [sc] : alf()).flatMap((s) => H.r[s].flatMap((i) => RWS[s][i])),
        // iki alfabede de seçili satırlar
        both = () => H.r.h.filter((i) => H.r.k.includes(i)),
        likes = () => {
          const p = new Set(pool());
          return alf()
            .flatMap((s) => LOOK[s])
            .map((g) => g.filter((x) => p.has(x)))
            .filter((g) => new Set(g.map((x) => I[x].r)).size > 1);
        },
        // seçili satırlardaki hatalar
        errs = () => {
          const p = new Set(pool());
          return Object.entries(st.he).filter(([k]) => p.has(k));
        };
      const LK = {};
      Object.values(LOOK)
        .flat()
        .forEach((g) =>
          g.forEach((a) => {
            LK[a] = (LK[a] || []).concat(g.filter((b) => b != a));
          }),
        );
      const cons = (r) => r.replace(/[aiueo]+$/, ""),
        vow = (r) => r.slice(-1);
      // çeldiriciler: önce benzer görünenler, sonra aynı satır ya da aynı ünlü, sonra rastgele; okunuşları birbirinden farklı
      function dist(k, from, n = 3) {
        const r = I[k].r,
          L = from.filter((x) => x != k && I[x] && I[x].r != r),
          o = [],
          used = new Set([r]);
        const add = (x) => {
          if (o.length < n && !used.has(I[x].r) && !AMB.has(x)) {
            o.push(x);
            used.add(I[x].r);
          }
        };
        shuf((LK[k] || []).filter((x) => L.includes(x))).forEach(add);
        shuf(L.filter((x) => cons(I[x].r) == cons(r) || vow(I[x].r) == vow(r)))
          .slice(0, 4)
          .forEach((x) => Math.random() < 0.7 && add(x));
        shuf(L).forEach(add);
        return o;
      }
      const one = (a) => a[(Math.random() * a.length) | 0];
      const deal = (a) => {
        if (!R) return one(a);
        let L = a.filter((x) => !R.seen.has(x));
        if (!L.length) {
          R.seen.clear();
          L = a.length > 1 ? a.filter((x) => x != R.last) : a;
        }
        const k = one(L);
        R.seen.add(k);
        return k;
      };
      const GM = {
        cr: ["Karakterden romaji", "Harfi gör, doğru okunuşu seç."],
        rc: ["Romajiden karakter", "Okunuşu gör, doğru harfi seç."],
        kw: ["Harflerden kelime", "Harfleri sırayla seçip sözcüğü kur."],
        ds: ["Dinle ve seç", "Sesi dinle, heceyi bul."],
        bz: ["Benzer harfler", "シ / ツ, ソ / ン, ぬ / め gibi ikilileri ayır."],
        hk: ["Hiragana ↔ Katakana", "あ ile ア gibi eşini bul."],
        hz: ["Hızlı tur", "60 saniyede kaç harfi doğru okuyacaksın?"],
        ht: ["Hatalarımı tekrar et", "Yalnızca hata kaydındaki harfler."],
      };
      const jj = (x) => `<span class="j" lang="ja">${x}</span>`;
      // soru üreticiler: {k, head, opts:[[html, doğru mu, seçilen]], say, after}
      const Q = {
        cr: (k) => {
          const p = pool();
          k = k || deal(p);
          return {
            k,
            head: `<p class="hq">Nasıl okunur?</p><p class="hb j" lang="ja">${k}</p>`,
            opts: [
              [I[k].r, 1, k],
              ...dist(
                k,
                p.filter((x) => isK(x) == isK(k)),
              ).map((x) => [I[x].r, 0, x]),
            ],
            after: kSay(k),
          };
        },
        rc: (k) => {
          const p = pool();
          k = k || deal(p.filter((x) => !AMB.has(x)));
          return {
            k,
            head: `<p class="hq">Hangisi “${I[k].r}”? <small>(${isK(k) ? "katakana" : "hiragana"})</small></p><p class="hb">${I[k].r}</p>`,
            opts: [
              [jj(k), 1, k],
              ...dist(
                k,
                p.filter((x) => isK(x) == isK(k)),
              ).map((x) => [jj(x), 0, x]),
            ],
            after: kSay(k),
          };
        },
        ds: (k) => {
          const p = pool();
          k = k || deal(p.filter((x) => !AMB.has(x)));
          return {
            k,
            head: `<p class="hq">Duyduğun hece hangisi?</p><p class="hb"><button class="btn hsay" aria-label="Sesi yeniden çal">${IC} Dinle</button></p>`,
            opts: [
              [jj(k), 1, k],
              ...dist(
                k,
                p.filter((x) => isK(x) == isK(k)),
              ).map((x) => [jj(x), 0, x]),
            ],
            say: kSay(k),
          };
        },
        bz: (k) => {
          const G = likes().filter((g) => !k || g.includes(k)),
            g = G.length ? one(G) : null;
          if (!g) return null;
          k = k || deal(g);
          const v = Math.random() < 0.5;
          const L =
            [...new Set(g.map((x) => I[x].r))].length == g.length ? g : g.filter((x, i) => g.findIndex((y) => I[y].r == I[x].r) == i);
          return {
            k,
            head: v
              ? `<p class="hq">Hangisi “${I[k].r}”?</p><p class="hb">${I[k].r}</p>`
              : `<p class="hq">Bu hangisi?</p><p class="hb j" lang="ja">${k}</p>`,
            opts: L.map((x) => [v ? jj(x) : I[x].r, x == k ? 1 : 0, x]),
            after: kSay(k),
            tip: 1,
          };
        },
        hk: (k) => {
          const f = (s) =>
            both()
              .flatMap((i) => RWS[s][i])
              .filter((x) => !AMB.has(x) || x == "を" || x == "ヲ");
          k = k || deal([...f("h"), ...f("k")]);
          const o = isK(k) ? toH(k) : toK(k),
            other = f(isK(k) ? "h" : "k");
          return {
            k,
            head: `<p class="hq">${isK(k) ? "Hiragana" : "Katakana"} karşılığı hangisi?</p><p class="hb j" lang="ja">${k}</p>`,
            opts: [[jj(o), 1, o], ...dist(o, other).map((x) => [jj(x), 0, x])],
            after: kSay(k),
            note: `${jj(toH(k))} = ${jj(toK(k))} = ${I[k].r}`,
          };
        },
      };
      // sözcük havuzu: yalnızca kanadan oluşan, 2-6 işaretlik sözcükler
      // uzunluk: kısa 2-3 işaret, uzun 4-7 işaret, karışık 2-7
      const words = () => {
        const p = new Set(pool()),
          small = /[ゃゅょャュョ]/;
        return W.filter((w) => {
          const c = [...w[5]],
            n = c.length;
          if (H.l == "k" ? n < 2 || n > 3 : H.l == "u" ? n < 4 || n > 7 : n < 2 || n > 7) return false;
          if (!/^[ぁ-ゖー]+$|^[ァ-ヺー]+$/.test(w[5]) || !I[c[0]]) return false;
          // her işaret seçili satırlarda olmalı; küçük っ için つ, küçük ゃゅょ için o birleşik hece
          return c.every((x, i) => {
            if (x == "ー") return isK(c[0]);
            if (x == "っ" || x == "ッ") return p.has(x == "っ" ? "つ" : "ツ");
            if (small.test(x)) return i > 0 && p.has(c[i - 1] + x);
            return p.has(x) || (small.test(c[i + 1] || "") && p.has(x + c[i + 1]));
          });
        });
      };
      let R = null;
      hOn = () => !!R;
      const hg = $("#hg"),
        gl = $("#hgl");
      const setUI = () => {
        $$("#ha button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.a == H.a));
        rowUI();
        $$("#hl button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.l == H.l));
        $$("#ht button").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.t == H.t));
        for (const g in GM) $(`#hgl [data-g="${g}"]>span:not(.he)`).textContent = (H.t && GT[g]) || GM[g][1];
        $("#hkb").textContent = H.t
          ? "Klavye: Enter onaylar ve devam eder; çizerken ⌫ son çizgiyi geri alır, ↓ temizler; Esc turu bitirir."
          : "Klavye: 1, 2, 3, 4 şık seçer; Boşluk ya da Enter devam eder; D sesi yeniden çalar; Esc turu bitirir.";
        $("#htx").textContent = H.t ? "Okunuşu romaji ile yazarsın; harf sorulan iki oyunda harfi çizersin." : "";
        Object.keys(GM).forEach((g) => {
          const c = $(`#hgl [data-g="${g}"]`),
            s = $(".hst", c),
            v = st.hb[g],
            no = why(g);
          c.classList.toggle("hoff", !!no);
          s.textContent =
            no ||
            (g == "hz"
              ? [st.hb.hz ? "Şıklı rekor: " + st.hb.hz : "", st.hb.hzy ? "Yazarak: " + st.hb.hzy : ""].filter(Boolean).join(" · ")
              : g == "kw"
                ? words().length + " sözcük kurulabilir"
                : g == "ht"
                  ? errs().length + " harf bekliyor"
                  : v
                    ? "Son tur: " + v
                    : "");
        });
        hel();
      };
      // bir oyun seçili satırlarla oynanamıyorsa nedeni
      const why = (g) => {
        const n = pool().length;
        if (n < 2) return "Önce bir satır seç.";
        if (g == "kw" && !words().length)
          return H.l == "m" ? "Bu harflerle sözcük yok, satır ekle." : "Bu uzunlukta sözcük yok. “Karışık”ı dene ya da satır ekle.";
        if (g == "bz" && !likes().length) return "Seçtiğin satırlarda benzer harf yok.";
        if (g == "hk" && H.a != "b") return "İki alfabe gerekir: Alfabe’de “İkisi”ni seç.";
        if (g == "hk" && !both().length) return "Aynı satırı iki alfabede de seç.";
        if (g == "ht" && !errs().length) return Object.keys(st.he).length ? "Seçili satırlarda hatan yok." : "Hata kaydın boş.";
        return "";
      };
      // satırın son dört haftadaki başarısı
      const rowPc = (L) => {
        let c = 0,
          w = 0;
        Object.values(st.hl).forEach((x) =>
          L.forEach((k) => {
            c += (x.c && x.c[k]) || 0;
            w += (x.w && x.w[k]) || 0;
          }),
        );
        return c + w >= 5 ? Math.round((c / (c + w)) * 100) : -1;
      };
      const nextR = () => {
        for (const s of alf()) for (let i = 0; i < RWS[s].length; i++) if (!H.r[s].includes(i)) return [s, i];
        return null;
      };
      const opn = {};
      function rowUI() {
        $$("#hn button").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.n == H.n));
        $("#hrw").innerHTML = alf()
          .map(
            (s) =>
              `<div class="hra">${H.a == "b" ? `<h3>${s == "h" ? "Hiragana" : "Katakana"}</h3>` : ""}${GRP.map(([t, a, b], g) => {
                const on = H.r[s].filter((i) => i >= a && i < b).length,
                  body = `<div class="hrg">${RWS[s]
                    .slice(a, b)
                    .map((L, j) => {
                      const i = a + j,
                        pc = rowPc(L);
                      return `<button data-s="${s}" data-i="${i}" aria-pressed="${H.r[s].includes(i)}"><span class="j" lang="ja">${L.join(" ")}</span><small><span>${rn(s, i)}</span>${pc >= 0 ? `<span>%${pc}</span>` : ""}</small></button>`;
                    })
                    .join("")}</div>`,
                  all = `<button class="hrall" data-s="${s}" data-g="${g}">${on == b - a ? "Hiçbirini seçme" : "Hepsini seç"}</button>`;
                return g
                  ? `<details data-k="${s + g}" ${opn[s + g] || (opn[s + g] == null && on) ? "open" : ""}><summary>${t} <span>${on} / ${b - a}</span></summary>${all}${body}</details>`
                  : `<div class="hrt"><strong>${t} <span>${on} / ${b - a}</span></strong>${all}</div>${body}`;
              }).join("")}</div>`,
          )
          .join("");
        $$("#hrw details").forEach((d) => (d.ontoggle = () => (opn[d.dataset.k] = d.open)));
        const n = pool().length,
          x = nextR();
        $("#hrn").textContent = n ? `${n} harf seçili. Oyunlarda yalnızca bunlar çıkar.` : "Hiç satır seçmedin.";
        $("#hrx").hidden = !x;
        if (x) $("#hrx").innerHTML = `Sıradakini ekle: ${jj(RWS[x[0]][x[1]].join(" "))}`;
      }
      const flip = (s, i) => {
        const L = H.r[s];
        H.r[s] = L.includes(i) ? L.filter((x) => x != i) : [...L, i].sort((a, b) => a - b);
      };
      const upd2 = () => {
        keep();
        setUI();
      };
      $("#hrw").onclick = (e) => {
        const b = e.target.closest("button");
        if (!b) return;
        const s = b.dataset.s;
        if (b.dataset.g) {
          const [, a, z] = GRP[b.dataset.g],
            ids = RWS[s].map((_, i) => i).filter((i) => i >= a && i < z),
            full = ids.every((i) => H.r[s].includes(i));
          H.r[s] = H.r[s]
            .filter((i) => !ids.includes(i))
            .concat(full ? [] : ids)
            .sort((x, y) => x - y);
          opn[s + b.dataset.g] = true;
        } else flip(s, +b.dataset.i);
        const sel = b.dataset.g ? `.hrall[data-s="${s}"][data-g="${b.dataset.g}"]` : `.hrg [data-s="${s}"][data-i="${b.dataset.i}"]`;
        upd2();
        const f = $("#hrw " + sel);
        if (f) f.focus({ preventScroll: true });
      };
      const addNext = () => {
        const x = nextR();
        if (!x) return;
        H.r[x[0]] = [...H.r[x[0]], x[1]].sort((a, b) => a - b);
        upd2();
      };
      $("#hrx").onclick = addNext;
      $("#hrc").onclick = () => {
        alf().forEach((s) => (H.r[s] = []));
        upd2();
      };
      [
        ["#ha", "a"],
        ["#hl", "l"],
        ["#ht", "t"],
        ["#hn", "n"],
      ].forEach(
        ([id, p]) =>
          ($(id).onclick = (e) => {
            const b = e.target.closest("button");
            if (!b) return;
            H[p] = p == "t" || p == "n" ? +b.dataset[p] : b.dataset[p];
            upd2();
          }),
      );
      gl.onclick = (e) => {
        const b = e.target.closest("[data-g]");
        if (b) begin(b.dataset.g);
      };
      // hata kaydı: her harf için [kaç kez, en son neyle karıştı, zaman]; doğru bildikçe azalır
      const bad = (k, p) => {
        if (!I[k]) return;
        const e = st.he[k] || [0, "", 0];
        st.he[k] = [e[0] + 1, p && p != k ? p : e[1], Date.now()];
        miss("kana", "", k);
        save();
      };
      // günlük kayıt (haftalık özet için): o doğru, n toplam, f silinen hata, c/w harf başına doğru/yanlış
      const dayLog = () => {
        const d = day0();
        if (!st.hl[d]) st.hl[d] = { o: 0, n: 0, f: 0, c: {}, w: {} };
        Object.keys(st.hl).forEach((x) => {
          if (x < d - 27) delete st.hl[x];
        });
        return st.hl[d];
      };
      const logA = (k, ok) => {
        tick("h");
        const L = dayLog();
        L.n++;
        if (ok) L.o++;
        if (k && I[k]) {
          const m = ok ? L.c : L.w;
          m[k] = (m[k] || 0) + 1;
        }
      };
      // her yanlış, iki doğruyla silinir
      const good = (k) => {
        const e = st.he[k];
        if (!e) return;
        e[3] = (e[3] || 0) + 1;
        if (e[3] >= 2) {
          e[0]--;
          e[3] = 0;
        }
        if (e[0] <= 0) {
          delete st.he[k];
          dayLog().f++;
        }
        save();
      };
      const TRG = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];
      function week(a, b) {
        const s = { o: 0, n: 0, f: 0, c: {}, w: {} };
        for (let d = a; d <= b; d++) {
          const x = st.hl[d];
          if (!x) continue;
          s.o += x.o;
          s.n += x.n;
          s.f += x.f || 0;
          for (const k in x.c) s.c[k] = (s.c[k] || 0) + x.c[k];
          for (const k in x.w) s.w[k] = (s.w[k] || 0) + x.w[k];
        }
        return s;
      }
      function hwk() {
        const d = day0(),
          A = week(d - 6, d),
          B = week(d - 13, d - 7),
          el = $("#hwk");
        if (!el) return;
        if (!A.n && !B.n) {
          el.innerHTML = '<p class="note">Haftalık özet, harf oyunlarını oynadıkça burada oluşur.</p>';
          return;
        }
        const pc = (s) => (s.n ? Math.round((s.o / s.n) * 100) : 0),
          mx = Math.max(1, ...[...Array(7)].map((_, i) => (st.hl[d - 6 + i] || { n: 0 }).n));
        const bars = [...Array(7)]
          .map((_, i) => {
            const x = st.hl[d - 6 + i] || { o: 0, n: 0 },
              wd = TRG[new Date((d - 6 + i) * 864e5).getUTCDay()],
              hh = (x.n / mx) * 100;
            return `<li title="${wd}: ${x.n} cevap${x.n ? ", %" + pc(x) + " doğru" : ""}"><span class="bw${x.n ? "" : " z"}" style="height:${hh}%"><i style="height:${x.n ? (x.o / x.n) * 100 : 0}%"></i></span><b>${i == 6 ? "Bugün" : wd}</b><small>${x.n || ""}</small></li>`;
          })
          .join("");
        const top = Object.entries(A.w)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5),
          fixed = Object.keys(B.w)
            .filter((k) => A.c[k] && !A.w[k])
            .slice(0, 10),
          dp = B.n >= 10 && A.n ? pc(A) - pc(B) : null;
        el.innerHTML = `<div class="hwk"><ul class="hbars" aria-label="Son yedi gün">${bars}</ul><div><p class="big3">${A.n ? `%${pc(A)} doğru` : "Bu hafta henüz oynamadın"}</p><p>${A.n ? `Son 7 günde ${A.n} cevap${dp != null ? `; geçen haftaya göre ${dp > 0 ? "+" : ""}${dp} puan (%${pc(B)} idi)` : ""}.` : `Geçen hafta ${B.n} cevap, %${pc(B)} doğru.`}</p><ul class="hwl">${A.f ? `<li><b>${A.f}</b> hatayı kayıttan sildin.</li>` : ""}${top.length ? `<li>En çok karıştırdıkların: ${top.map(([k, n]) => `${jj(k)} ${I[k].r} (${n})`).join(", ")}</li>` : A.n ? "<li>Bu hafta hiç yanlış yapmadın.</li>" : ""}${fixed.length ? `<li>Geçen hafta yanlış yapıp bu hafta hep doğru bildiklerin: ${fixed.map((k) => jj(k)).join(" ")}</li>` : ""}</ul></div></div>`;
      }
      function hel() {
        hwk();
        const L = Object.entries(st.he).sort((a, b) => b[1][0] - a[1][0] || b[1][2] - a[1][2]),
          n = L.length;
        $("#hel").innerHTML = n
          ? `<ul class="hel">${L.slice(0, 60)
              .map(
                ([k, [c, p]]) =>
                  `<li><span class="j" lang="ja">${k}</span><span><b>${I[k].r}</b> · ${c} yanlış${p && I[p] ? ` · karıştırdığın: ${jj(p)} (${I[p].r})` : ""}${tipOf(k) ? `<small>${tipOf(k)}</small>` : ""}</span><button data-h="${k}" aria-label="${I[k].r} harfini kayıttan çıkar" title="Kayıttan çıkar">×</button></li>`,
              )
              .join("")}</ul>${n > 60 ? `<p class="note">${n - 60} harf daha var.</p>` : ""}`
          : "<p>Hata kaydın boş. Bir oyunda yanlış yaptığın harf burada görünür; her yanlış, o harfi iki kez doğru bildiğinde silinir.</p>";
        const m = errs().length;
        $("#her").disabled = !m;
        $("#hec").hidden = !n;
        $("#her").textContent = m ? `Hatalarımı tekrar et (${m})` : "Hatalarımı tekrar et";
      }
      $("#hel").onclick = (e) => {
        const b = e.target.closest("[data-h]");
        if (!b) return;
        delete st.he[b.dataset.h];
        save();
        setUI();
      };
      $("#her").onclick = () => begin("ht");
      $("#hec").onclick = () => {
        const b = $("#hec");
        if (!b.dataset.sure) {
          b.dataset.sure = 1;
          b.textContent = "Emin misin? Silmek için yeniden dokun";
          setTimeout(() => {
            delete b.dataset.sure;
            b.textContent = "Kaydı temizle";
          }, 4000);
          return;
        }
        delete b.dataset.sure;
        b.textContent = "Kaydı temizle";
        st.he = {};
        save();
        setUI();
      };
      // yazarak: Hepburn dışı yazımlar da kabul (si, tu, hu, zi, sya, tya, zya, wo, nn...)
      const norm = (x) => {
        x = (x || "")
          .toLowerCase()
          .replace(/[^a-z]/g, "")
          .replace(/^sy/, "sh")
          .replace(/^(ty|cy)/, "ch")
          .replace(/^(zy|jy|dy)/, "j");
        return { si: "shi", ti: "chi", tu: "tsu", hu: "fu", zi: "ji", di: "ji", du: "zu", wo: "o", nn: "n" }[x] || x;
      };
      function typeQ() {
        const p = pool(),
          k = deal(p);
        R.last = k;
        R.q = { k };
        let f = $(".hzf", hg);
        if (!f) {
          $(".hgb", hg).innerHTML =
            `<p class="hq">Okunuşunu yaz</p><p class="hb j" lang="ja" id="hzk"></p><form class="hzf" autocomplete="off"><input class="hzi" type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="go" aria-label="Okunuşu romaji ile yaz" placeholder="romaji"><button class="btn ghost hzs" type="button">Geç</button></form><p class="note">Doğru yazınca kendiliğinden geçer. si, tu, hu gibi yazımlar da kabul.</p>`;
          f = $(".hzf", hg);
          const i = $(".hzi", f);
          i.oninput = () => {
            if (R && !R.wait && norm(i.value) == norm(I[R.q.k].r)) tans(1, i.value);
          };
          f.onsubmit = (e) => {
            e.preventDefault();
            if (R && !R.wait && i.value.trim()) tans(norm(i.value) == norm(I[R.q.k].r), i.value);
          };
          i.onkeydown = (e) => {
            if (e.key == "Escape") {
              e.preventDefault();
              fin();
            }
          };
          $(".hzs", f).onclick = () => {
            if (R && !R.wait) tans(0, "");
            i.focus();
          };
        }
        $("#hzk").textContent = k;
        const i = $(".hzi", f);
        i.value = "";
        i.classList.remove("good", "bad");
        i.disabled = false;
        i.focus({ preventScroll: true });
      }
      function tans(ok, typed) {
        R.wait = 1;
        R.n++;
        const k = R.q.k,
          i = $(".hzi", hg),
          f = $(".hgf", hg);
        logA(k, ok);
        if (ok) {
          R.ok++;
          good(k);
          i.classList.add("good");
        } else {
          i.classList.add("bad");
          bad(k, "");
          R.miss.push(k);
          f.innerHTML = `<p class="hfb no">${jj(k)} = <b>${I[k].r}</b>${typed ? ` · sen: ${typed.replace(/[<>&"]/g, "")}` : ""}</p>`;
        }
        prog();
        setTimeout(
          () => {
            if (R && R.g == "hz") {
              f.innerHTML = "";
              next();
            }
          },
          ok ? 120 : 1100,
        );
      }
      // ---------- Yazarak: şık yerine romaji yaz ya da harfi çiz ----------
      // kart açıklamaları (H.t açıkken)
      const GT = {
        cr: "Harfi gör, okunuşunu yaz.",
        rc: "Okunuşu gör, harfi çiz.",
        kw: "Sözcüğü oku, okunuşunu yaz.",
        ds: "Sesi dinle, heceyi yaz.",
        bz: "シ / ツ, ソ / ン, ぬ / め gibi benzer harfin okunuşunu yaz.",
        hk: "あ gördüğünde ア çiz.",
      };
      // sözcük romajisi: si/shi gibi yazımlar eşitlenir, uzun ünlü “:” ile gösterilir
      const canon = (x) =>
        (x || "")
          .toLocaleLowerCase("en")
          .replace(/[āâ]/g, "a:")
          .replace(/[īî]/g, "i:")
          .replace(/[ūû]/g, "u:")
          .replace(/[ēê]/g, "e:")
          .replace(/[ōô]/g, "o:")
          .replace(/[^a-z:]/g, "")
          .replace(/[ct]ch/g, "t§")
          .replace(/(§|ch)i/g, "ti")
          .replace(/(§|ch)/g, "ty")
          .replace(/shi/g, "si")
          .replace(/sh/g, "sy")
          .replace(/tsu/g, "tu")
          .replace(/fu/g, "hu")
          .replace(/ji|di/g, "zi")
          .replace(/(jy|j|dy)(?=[auoe])/g, "zy")
          .replace(/dzu|du/g, "zu")
          .replace(/wo/g, "o")
          .replace(/m(?=[bp])/g, "n");
      // tam: uzun ünlü de yazılmış; gevşek: uzun ünlü kısa yazılsa da olur
      const fits = (typed, w, loose) => {
        if (typed.replace(/[\s。、？！]/g, "") == w[5]) return true;
        const V = { a: "a", i: "i", u: "u", e: "ei", o: "ou" },
          re = canon(w[1]).replace(/([aiueo]):/g, (_, v) => `${v}[:${V[v]}]${loose ? "?" : ""}`);
        return new RegExp(`^${re}$`).test(canon(typed));
      };
      // ortak sonuç: doğruysa kendiliğinden geçer, yanlışsa Devam bekler
      function tdone(q, ok, html, o = {}) {
        R.wait = 1;
        R.n++;
        if (ok) R.ok++;
        prog();
        const f = $(".hgf", hg);
        f.innerHTML = `<div class="hfb ${ok ? "yes" : "no"}"><strong>${ok ? "Doğru" : "Olmadı"}</strong> ${html}</div>${ok ? "" : '<button class="btn hgo">Devam</button>'}`;
        if (o.say && canPlay()) speak([[o.say]]);
        if (ok)
          setTimeout(() => {
            if (R && R.wait && R.q == q) next();
          }, o.ms || 900);
        else {
          const g = $(".hgo", f);
          g.onclick = next;
          // yazı kutusunda odak kalır (telefonda klavye kapanmasın), Enter devam eder
          if (o.draw) g.focus({ preventScroll: true });
          if (f.getBoundingClientRect().bottom > innerHeight - navH()) f.scrollIntoView({ block: "nearest" });
        }
      }
      // q.is(yazılan, gevşek) doğruysa kabul; aynı kutu sorudan soruya kalır
      function askType(q, head) {
        R.q = q;
        let F = $(".hzf", hg);
        if (!F) {
          $(".hgb", hg).innerHTML =
            `<div class="hth"></div><form class="hzf" autocomplete="off"><input class="hzi" type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="go" aria-label="Okunuşu romaji ile yaz" placeholder="romaji"><button class="btn ghost hzs" type="button">Geç</button></form><p class="note htn"></p>`;
          F = $(".hzf", hg);
          const i = $(".hzi", F);
          i.oninput = () => {
            if (R && !R.wait && R.q.is(i.value)) R.q.end(1, i.value);
          };
          F.onsubmit = (e) => {
            e.preventDefault();
            if (!R) return;
            if (R.wait) {
              const g = $(".hgo", hg);
              if (g) g.click();
            } else if (i.value.trim()) R.q.end(R.q.is(i.value, 1), i.value);
          };
          i.onkeydown = (e) => {
            if (e.key == "Escape") {
              e.preventDefault();
              fin();
            } else if (R && R.wait && e.key.length == 1 && !e.ctrlKey && !e.metaKey) e.preventDefault();
          };
          $(".hzs", F).onclick = () => {
            if (R && !R.wait) R.q.end(0, "");
            i.focus({ preventScroll: true });
          };
        }
        $(".hth", hg).innerHTML = head;
        $(".htn", hg).textContent = q.w
          ? "Doğru yazınca kendiliğinden geçer. Uzun ünlüyü ō ya da ou diye yaz; kısa yazarsan Enter’a bas."
          : "Doğru yazınca kendiliğinden geçer. si, tu, hu gibi yazımlar da kabul.";
        const i = $(".hzi", F),
          end = q.end;
        q.end = (ok, v) => {
          i.classList.add(ok ? "good" : "bad");
          end(ok, v);
        };
        i.value = "";
        i.classList.remove("good", "bad");
        i.focus({ preventScroll: true });
        const s = $(".hsay", hg);
        if (s)
          s.onclick = () => {
            speak([[q.say, s]]);
            i.focus({ preventScroll: true });
          };
        if (q.say && !q.w && canPlay()) speak([[q.say, s]]);
      }
      const sen = (v) => (v ? ` · sen: ${v.replace(/[<>&"]/g, "")}` : "");
      // bir harfin okunuşu: cr, bz, ds
      function readT(q) {
        const k = q.k;
        q.is = (v) => norm(v) == norm(I[k].r) || v.trim() == k;
        q.end = (ok, v) => {
          logA(k, ok);
          if (ok) good(k);
          else {
            bad(k, "");
            R.miss.push(k);
            again(k);
          }
          tdone(q, ok, `${jj(k)} = <b>${I[k].r}</b>${ok ? "" : `${sen(v)}<p class="mtip">${tipOf(k)}</p>`}`, {
            say: q.g == "ds" ? "" : q.after,
            ms: 650,
          });
        };
        askType(
          q,
          q.g == "ds"
            ? `<p class="hq">Duyduğun heceyi yaz</p><p class="hb"><button class="btn hsay" type="button" aria-label="Sesi yeniden çal">${IC} Dinle</button></p>`
            : `<p class="hq">Okunuşunu yaz</p><p class="hb j" lang="ja">${k}</p>`,
        );
      }
      // sözcük: kanayı oku, romajisini yaz
      function wordT() {
        const w = R.redo ? R.redo.shift() : deal(words()),
          cs = [...w[5]],
          q = { w, say: w[3], is: (v, l) => fits(v, w, l) };
        R.last = w[5];
        R.w = w;
        q.end = (ok, v) => {
          logA("", ok);
          if (ok) cs.forEach(good);
          else {
            R.mw.push(w);
            again(w);
          }
          tdone(q, ok, `${jj(w[5])} = <b>${w[1]}</b>, ${w[2]}${ok ? "" : sen(v)}`, { say: w[3], ms: 1300 });
        };
        askType(q, `<p class="hq">Sözcüğün okunuşunu yaz</p><p class="hb j" lang="ja">${w[5]}</p>`);
      }
      // harfi çiz: rc (okunuştan), hk (öteki alfabeden)
      function drawT(q) {
        const o = q.opts.find((x) => x[1])[2],
          cs = [...o],
          small = (c) => /^[ゃゅょャュョ]$/.test(c),
          res = cs.map(() => null);
        let tm = 0;
        R.q = q;
        $(".hgb", hg).innerHTML =
          `${q.g == "hk" ? `<p class="hq">${isK(o) ? "Katakana" : "Hiragana"} karşılığını çiz</p><p class="hb j" lang="ja">${q.k}</p>` : `<p class="hq">Bu heceyi çiz <small>(${isK(o) ? "katakana" : "hiragana"})</small></p><p class="hb">${I[o].r}</p>`}<div class="hdw n${cs.length}">${cs.map((c, n) => `<div class="pad" role="group" aria-label="${cs.length > 1 ? n + 1 + ". harf" : "Çizim alanı"}">${glyph(c, 2)}</div>`).join("")}</div><div class="pb hdb"><button class="btn ghost u" type="button">Geri al</button><button class="btn ghost c" type="button">Temizle</button><button class="btn ghost b" type="button">Bilmiyorum</button><button class="btn k" type="button">Denetle</button></div>`;
        const end = (ok) => {
            clearTimeout(tm);
            if (!R || R.q != q || R.wait) return;
            const i = res.findIndex((r) => r && !r.ok);
            logA(q.k, ok);
            if (ok) good(q.k);
            else {
              bad(q.k, q.g == "rc" && cs.length == 1 && res[0] && I[res[0].alt] ? res[0].alt : "");
              R.miss.push(q.k);
              again(q.k);
            }
            $(".hdb", hg).hidden = true;
            tdone(
              q,
              ok,
              `${q.note || `${jj(o)} = <b>${I[o].r}</b>`}${ok ? "" : `<div class="hds">${cs.map((c) => `<div class="pad" aria-hidden="true">${glyph(c, 0, 1)}</div>`).join("")}</div>${i >= 0 ? fb(res[i], cs[i]) : ""}`}`,
              { say: q.after, draw: 1, ms: 1000 },
            );
          },
          all = () => {
            clearTimeout(tm);
            if (R && R.q == q && !R.wait) {
              if (P.some((p) => !p.n)) return toast(cs.length > 1 ? "İki kutuya da çiz." : "Önce harfi çiz.");
              P.forEach((p, n) => !res[n] && p.check());
              if (res.every(Boolean)) end(res.every((r) => r.ok));
            }
          },
          last = [],
          P = $$(".hdw .pad", hg).map((d, n) =>
            ink(
              d,
              cs[n],
              small(cs[n]) ? [] : same(cs[n]),
              (r) => (res[n] = r),
              (down) => {
                clearTimeout(tm);
                if (down) last.push(n);
                else if (P.every((p, i) => p.n >= refs(cs[i]).length)) tm = setTimeout(all, 1000);
              },
            ),
          );
        R.pad = {
          check: all,
          undo() {
            clearTimeout(tm);
            if (R.wait) return;
            const n = last.pop();
            if (n != null) P[n].undo();
          },
          clear() {
            clearTimeout(tm);
            if (R.wait) return;
            last.length = 0;
            P.forEach((p) => p.clear());
          },
        };
        $(".hdb .u", hg).onclick = () => R.pad.undo();
        $(".hdb .c", hg).onclick = () => R.pad.clear();
        $(".hdb .k", hg).onclick = all;
        $(".hdb .b", hg).onclick = () => end(0);
        // soru ve çizim alanı birlikte görünsün
        const t = $(".hgh", hg).getBoundingClientRect(),
          b = $(".hdb", hg).getBoundingClientRect();
        if (R.n && (b.bottom > innerHeight - navH() || t.top < 50)) hg.scrollIntoView({ block: "start" });
      }
      // redo: yalnızca bu harflerle (ya da sözcüklerle) kısa bir tur; src: asıl oyun
      function begin(g, redo, src) {
        hush();
        clearInterval(window._hz);
        const no = why(g);
        if (no) {
          toast(no);
          return;
        }
        // tur uzunluğu ayardan gelir; kurulabilecek sözcük azsa o kadar sorulur
        const N = redo ? redo.length : g == "kw" ? Math.min(H.n, words().length) : H.n;
        R = {
          g,
          N,
          redo: redo ? shuf(redo.slice()) : null,
          src: src || g,
          mw: [],
          rq: new Map(),
          n: 0,
          ok: 0,
          miss: [],
          wait: 0,
          left: 60,
          last: "",
          seen: new Set(),
          t: H.t,
        };
        gl.hidden = true;
        hg.hidden = false;
        hg.innerHTML = `<div class="hgh"><strong>${GM[g][0]}${H.t ? (g == "rc" || g == "hk" ? " (çizerek)" : " (yazarak)") : g == "hz" ? " (şıklı)" : g == "kw" ? { k: " (kısa)", u: " (uzun)", m: "" }[H.l] : ""}</strong><span class="hp" aria-live="polite"></span><button class="btn ghost hq2">Bitir</button></div>${g == "hz" ? '<div class="pbar"><i id="hzb" style="width:100%"></i></div>' : ""}<div class="hgb"></div><div class="hgf" aria-live="polite"></div>`;
        if (redo) $(".hgh strong", hg).append(" · yanlışların");
        $(".hq2", hg).onclick = fin;
        hg.scrollIntoView({ block: "start", behavior: "smooth" });
        if (g == "hz")
          window._hz = setInterval(() => {
            if (!R || R.g != "hz" || cur != "yazma" || document.hidden) return;
            R.left--;
            $("#hzb").style.width = (R.left / 60) * 100 + "%";
            prog();
            if (R.left <= 0) fin();
          }, 1000);
        next();
      }
      const prog = () => {
        const p = $(".hp", hg);
        if (!p) return;
        p.textContent = R.g == "hz" ? `${R.left} sn · ${R.ok} doğru` : `${Math.min(R.n + 1, R.N)} / ${R.N} · ${R.ok} doğru`;
      };
      function pickHT() {
        const Z = errs(),
          E = Z.filter(([k]) => k != R.last),
          A = E.length ? E : Z;
        let t = A.reduce((s, [, e]) => s + e[0], 0),
          x = Math.random() * t;
        for (const [k, e] of A) {
          x -= e[0];
          if (x <= 0) return k;
        }
        return A[0][0];
      }
      // yanlış tekrarında yine bilinmeyen soru sona eklenir (en çok iki kez)
      const again = (x) => {
        if (!R.redo) return;
        const c = R.rq.get(x) || 0;
        if (c >= 2) return;
        R.rq.set(x, c + 1);
        R.redo.push(x);
        R.N++;
      };
      function next() {
        if (!R) return;
        if (R.g != "hz" && R.n >= R.N) return fin();
        if (R.redo && !R.redo.length) return fin();
        R.wait = 0;
        prog();
        const f = $(".hgf", hg);
        f.innerHTML = "";
        if (R.g == "hz" && R.t) return typeQ();
        R.pad = null;
        if (R.g == "kw") return R.t ? wordT() : word();
        const mkq = (g, k) => {
          const q = Q[g](k);
          if (q) q.g = g;
          return q;
        };
        let q;
        if (R.redo) {
          const k = R.redo.shift(),
            amb = !I[k] || AMB.has(k);
          q = mkq(R.g == "ht" ? one(amb ? ["cr"] : ["cr", "rc", "ds"]) : amb && (R.g == "rc" || R.g == "ds") ? "cr" : R.g, k);
        } else if (R.g == "ht") {
          if (!errs().length) {
            R.clear = 1;
            return fin();
          }
          const k = pickHT();
          q = mkq(one(I[k] && !AMB.has(k) ? ["cr", "rc", "ds"] : ["cr"]), k);
        } else q = mkq(R.g == "hz" ? "cr" : R.g);
        if (!q || (!R.t && q.opts.length < 2)) {
          // tek okunuşlu seçimde soru kurulamaz
          R.skip = (R.skip || 0) + 1;
          return R.skip > 30 ? fin() : next();
        }
        R.skip = 0;
        R.q = q;
        R.last = q.k;
        if (R.t) return q.g == "rc" || q.g == "hk" ? drawT(q) : readT(q);
        const O = shuf(q.opts.slice());
        $(".hgb", hg).innerHTML =
          q.head +
          `<div class="hos ${q.opts.length < 4 ? "two" : ""}">${O.map((o, i) => `<button data-ok="${o[1]}" data-p="${o[2]}" data-n="${i + 1}">${o[0]}</button>`).join("")}</div>`;
        $$(".hos button", hg).forEach((b) => (b.onclick = () => ans(b)));
        const s = $(".hsay", hg);
        if (s) s.onclick = () => speak([[q.say, s]]);
        if (q.say && canPlay()) speak([[q.say, s]]);
      }
      function ans(b) {
        if (!R || R.wait) return;
        R.wait = 1;
        const q = R.q,
          ok = b.dataset.ok == "1";
        R.n++;
        $$(".hos button", hg).forEach((x) => {
          x.disabled = true;
          if (x.dataset.ok == "1") x.classList.add("good");
        });
        logA(q.k, ok);
        if (ok) {
          R.ok++;
          good(q.k);
        } else {
          b.classList.add("bad");
          bad(q.k, b.dataset.p);
          R.miss.push(q.k);
          again(q.k);
        }
        prog();
        const f = $(".hgf", hg);
        if (R.g == "hz") {
          if (!ok) f.innerHTML = `<p class="hfb no">${jj(q.k)} = <b>${I[q.k].r}</b></p>`;
          setTimeout(
            () => {
              if (R && R.g == "hz") next();
            },
            ok ? 180 : 900,
          );
          return;
        }
        const t = tipOf(q.k),
          lk = q.tip ? LOOKT[[q.k, b.dataset.p].sort().join("")] : "";
        f.innerHTML = `<div class="hfb ${ok ? "yes" : "no"}"><strong>${ok ? "Doğru" : "Olmadı"}</strong> ${q.note || `${jj(q.k)} = <b>${I[q.k].r}</b>`}${!ok || q.tip ? `<p class="mtip">${lk || t}</p>` : ""}</div>${ok ? "" : '<button class="btn hgo">Devam</button>'}`;
        if (q.after && canPlay()) speak([[q.after]]);
        if (ok)
          setTimeout(
            () => {
              if (R && R.wait && R.q == q) next();
            },
            q.tip ? 1400 : 900,
          );
        else {
          const g = $(".hgo", f);
          g.onclick = next;
          g.focus({ preventScroll: true });
        }
      }
      // Harflerden kelime: işaretleri sırayla seç; yanlışsa doğru sözcük gösterilir
      function word() {
        const L = words(),
          w = R.redo ? R.redo.shift() : deal(L);
        R.last = w[5];
        R.w = w;
        const cs = [...w[5]],
          sc = isK(cs.find((c) => /[ぁ-ヺ]/.test(c)) || "") ? "k" : "h";
        const ex = dist(cs.find((c) => I[c] && !/[ゃゅょっャュョッー]/.test(c)) || cs[0], pool(sc), 2).filter((x) => !cs.includes(x));
        const T = shuf([...cs, ...ex]);
        R.T = T;
        R.fill = [];
        $(".hgb", hg).innerHTML =
          `<p class="hq">Harfleri sırayla seçip sözcüğü kur</p><p class="hb">${w[1]}</p><p class="hm">${w[2]} <button class="say hsay" aria-label="Dinle">${IC}</button></p><div class="kws" aria-label="Kurduğun sözcük">${cs.map(() => "<span></span>").join("")}</div><div class="kwt">${T.map((c, i) => `<button data-i="${i}" data-n="${i + 1}">${jj(c)}</button>`).join("")}</div><p class="cta" style="justify-content:center"><button class="btn ghost kwu">Geri al</button></p>`;
        $$(".kwt button", hg).forEach((b) => (b.onclick = () => tile(b)));
        $(".kwu", hg).onclick = untile;
        $(".kws", hg).onclick = (e) => {
          if (e.target.closest("span")) untile();
        };
        $(".hsay", hg).onclick = (e) => speak([[w[3], e.currentTarget]]);
      }
      function tile(b) {
        if (R.wait || b.disabled) return;
        const cs = [...R.w[5]];
        if (R.fill.length >= cs.length) return;
        R.fill.push(+b.dataset.i);
        b.disabled = true;
        drawW();
        if (R.fill.length == cs.length) checkW();
      }
      function untile() {
        if (R.wait || !R.fill.length) return;
        const i = R.fill.pop();
        $(`.kwt [data-i="${i}"]`, hg).disabled = false;
        drawW();
      }
      function drawW() {
        $$(".kws>span", hg).forEach((s, i) => {
          s.innerHTML = R.fill[i] != null ? jj(R.T[R.fill[i]]) : "";
        });
      }
      function checkW() {
        R.wait = 1;
        R.n++;
        const w = R.w,
          cs = [...w[5]],
          got = R.fill.map((i) => R.T[i]),
          ok = got.join("") == w[5];
        $$(".kws>span", hg).forEach((s, i) => (s.className = got[i] == cs[i] ? "good" : "bad"));
        $$(".kwt button", hg).forEach((b) => (b.disabled = true));
        const f = $(".hgf", hg);
        if (ok) {
          R.ok++;
          cs.forEach(good);
          logA("", 1);
          cs.forEach((c) => {
            if (I[c]) {
              const L = dayLog();
              L.c[c] = (L.c[c] || 0) + 1;
            }
          });
        } else {
          const i = got.findIndex((c, j) => c != cs[j]);
          bad(cs[i], got[i]);
          R.miss.push(cs[i]);
          R.mw.push(R.w);
          again(R.w);
          logA(cs[i], 0);
        }
        prog();
        f.innerHTML = `<div class="hfb ${ok ? "yes" : "no"}"><strong>${ok ? "Doğru" : "Olmadı"}</strong> ${jj(w[5])} = ${w[1]}, ${w[2]}${ok ? "" : `<p class="mtip">${tipOf(cs[got.findIndex((c, j) => c != cs[j])])}</p>`}</div>${ok ? "" : '<button class="btn hgo">Devam</button>'}`;
        if (canPlay()) speak([[w[3]]]);
        if (ok)
          setTimeout(() => {
            if (R && R.wait && R.w == w) next();
          }, 1300);
        else {
          const g = $(".hgo", f);
          g.onclick = next;
          g.focus({ preventScroll: true });
        }
      }
      function fin() {
        if (!R) return;
        clearInterval(window._hz);
        hush();
        const r = R;
        R = null;
        if (r.g == "hz") {
          const rk = r.t ? "hzy" : "hz";
          if (r.ok > (st.hb[rk] || 0)) {
            st.hb[rk] = r.ok;
            if (r.n) toast("Yeni rekor: " + r.ok);
          }
        } else if (r.n && r.g != "ht" && !r.redo) st.hb[r.g] = r.ok + " / " + r.n;
        save();
        const M = [...new Set(r.miss)],
          // turu neredeyse hatasız bitirene sıradaki satırı öner
          ad = r.n >= 6 && r.ok / r.n >= 0.9 && r.g != "ht" && !r.redo ? nextR() : null,
          // yanlışlarla bir tur daha: sözcük oyununda yanlış kurulan sözcükler, ötekilerde karıştırılan harfler
          RD = r.g == "kw" ? [...new Set(r.mw)] : M.filter((k) => I[k]);
        hg.innerHTML = `<div class="hgh"><strong>${GM[r.g][0]}</strong></div><p class="big2">${r.g == "hz" ? `${r.ok} doğru` : `${r.ok} / ${r.n}`}</p><p>${r.g == "hz" ? `${60 - r.left} saniyede ${r.n} soru, ${r.n - r.ok} yanlış. ${r.t ? "Yazarak" : "Şıklı"} rekorun: ${st.hb[r.t ? "hzy" : "hz"] || r.ok}.` : r.clear ? "Seçili satırlardaki hataların hepsi temizlendi." : r.n && r.ok == r.n ? "Hepsi doğru." : ""}</p>${M.length ? `<p>Bu turda karıştırdıkların: ${M.map((k) => `${jj(k)} <b>${I[k] ? I[k].r : ""}</b>`).join(", ")}. Hepsi hata kaydına yazıldı.</p>` : ""}<p class="cta">${RD.length ? `<button class="btn hy">Yanlışlarla bir tur daha <span class="hyn">${RD.length} ${r.g == "kw" ? "sözcük" : "harf"}</span></button>` : ""}<button class="btn ${RD.length ? "ghost " : ""}hn">Yeni tur</button>${errs().length ? '<button class="btn ghost hr">Hatalarımı tekrar et</button>' : ""}${ad ? `<button class="btn ghost hra2">${jj(RWS[ad[0]][ad[1]].join(" "))} ekle, yeni tur</button>` : ""}<button class="btn ghost hb3">Oyunlara dön</button></p>`;
        $(".hn", hg).onclick = () => begin(r.src);
        if ($(".hy", hg)) $(".hy", hg).onclick = () => begin(r.g == "hz" ? "cr" : r.g, RD, r.src);
        const x = $(".hr", hg);
        if (x) x.onclick = () => begin("ht");
        $(".hb3", hg).onclick = back;
        const y = $(".hra2", hg);
        if (y)
          y.onclick = () => {
            addNext();
            begin(r.src);
          };
        setUI();
      }
      function back() {
        clearInterval(window._hz);
        hush();
        R = null;
        hg.hidden = true;
        gl.hidden = false;
        setUI();
      }
      window.addEventListener("hashchange", () => {
        if (cur != "yazma" && R) {
          clearInterval(window._hz);
          R = null;
          hg.hidden = true;
          gl.hidden = false;
        }
      });
      // klavye: 1-9 şık ya da harf, Boşluk/Enter devam, D dinle, ⌫ geri al, Esc bitir
      addEventListener("keydown", (e) => {
        if (cur != "yazma" || yArea != "h" || e.altKey || e.ctrlKey || e.metaKey) return;
        const A = document.activeElement,
          T = A && A.tagName;
        if (T == "INPUT" || T == "SELECT" || T == "TEXTAREA") return;
        const key = e.key.length == 1 ? e.key.toLocaleLowerCase("tr") : e.key;
        if (hg.hidden) return;
        // çizerek: Enter denetle, ⌫ geri al, ↓ ya da R temizle
        if (R && R.pad && !R.wait) {
          const f = { Enter: "check", " ": "check", Backspace: "undo", ArrowDown: "clear", r: "clear" }[key];
          if (f && !(T == "BUTTON" && (key == "Enter" || key == " "))) {
            e.preventDefault();
            if (f == "undo" || !e.repeat) R.pad[f]();
            return;
          }
        }
        if (/^[1-9]$/.test(key)) {
          const b = $$(".hos button, .kwt button", hg)[+key - 1];
          if (b && !b.disabled) {
            e.preventDefault();
            b.click();
          }
          return;
        }
        if (key == " " || key == "Enter") {
          if (T == "BUTTON" && A.closest("#hg") && !A.closest(".hos,.kwt")) return;
          const x = $(".hgo", hg) || $(".hy", hg) || $(".hn", hg);
          if (x) {
            e.preventDefault();
            if (!e.repeat) x.click();
          } else if (R) e.preventDefault();
          return;
        }
        if (key == "d") {
          const s = $(".hsay", hg);
          if (s) {
            e.preventDefault();
            s.click();
          }
          return;
        }
        if (key == "Backspace" && $(".kwu", hg)) {
          e.preventDefault();
          untile();
          return;
        }
        if (key == "Escape" && R) {
          e.preventDefault();
          fin();
        }
      });
      // sıfırlama, yedek yükleme ya da eşitleme sonrası
      hUI = () => {
        const x = st.hx || {};
        H.a = x.a || "h";
        H.l = x.l || "m";
        H.t = x.t || 0;
        H.n = [10, 20, 30].includes(x.n) ? x.n : 10;
        H.r = fixR(x.r);
        setUI();
      };
      // Günün tekrarı da şıkları seçili satırlardan versin
      hPool = (k) => {
        const s = isK(k) ? "k" : "h",
          p = pool(s).filter((x) => !AMB.has(x));
        return H.r[s].some((i) => RWS[s][i].includes(k)) && new Set(p.map((x) => I[x].r)).size >= 4 ? p : null;
      };
      setUI();
    }
  }

  document.addEventListener("click", (e) => {
    const ng = e.target.closest(".ngt");
    if (ng) {
      st.ng = !st.ng;
      save();
      paint();
      if (ng.closest(".wy")) {
        Y.lv = lv0();
        if (Y.q[Y.i]) ystep(0, 1);
      } else {
        const p = ng.closest(".panel");
        if (p && !$(".trace", p)) trace(p);
      }
      return;
    }
    const p = e.target.closest(".playall");
    if (p) {
      const d = $(".dlg", p.closest(".band")),
        ro = d.classList.contains("role");
      speak(
        $$(".say", d).map((b) => [
          ro && b.closest("li").classList.contains("me") ? null : b.dataset.say,
          b,
          Math.max(2500, b.dataset.say.length * 330),
        ]),
      );
      return;
    }
    const gp = e.target.closest("[data-go]");
    if (gp) {
      $("#" + gp.dataset.go).scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
      return;
    }
    const s = e.target.closest("[data-say]");
    if (s) {
      speak([[s.dataset.say, s]]);
      return;
    }
    const k = e.target.closest(".kb");
    if (k) {
      const v = k.closest(".view").dataset.view;
      show(v, k.dataset.k, 1);
      const r = $("#p-" + v).getBoundingClientRect();
      if (r.top < 60 || r.top > innerHeight * 0.5) $("#p-" + v).scrollIntoView({ block: "start" });
    }
  });
  $("#tro").onclick = () => {
    st.ro = !st.ro;
    save();
    paint();
  };
  $$("[data-c]").forEach(
    (c) =>
      (c.onchange = () => {
        if (c.checked) st.chk[c.dataset.c] = 1;
        else delete st.chk[c.dataset.c];
        save();
      }),
  );
  stamps(1);
  paint();
  ymap();
  mk();
  dueP();
  route(1);

  // ---------- İlerleme kaydı: dosyaya kaydet, dosyadan yükle, seçerek sıfırla ----------
  let dl = null;
  const dlP =
    window.claude && claude.use
      ? claude
          .use("downloads")
          .then((d) => (dl = d))
          .catch(() => null)
      : null;
  const isD = (k) => k.startsWith("diyalog."),
    cntK = (o, f = () => 1) => Object.keys(o || {}).filter(f).length,
    drop = (o, f) => Object.keys(o || {}).forEach((k) => f(k) && delete o[k]),
    // [ad, açıklama, sayı, silme]
    RZ = [
      [
        "Duraklar, etkinlikler ve sınavlar",
        () => cntK(st.done) + " durak, " + cntK(st.act, (k) => !isD(k)) + " etkinlik",
        () => {
          st.done = {};
          st.chk = {};
          st.qz = {};
          drop(st.act, (k) => !isD(k));
          drop(st.tr, (k) => !isD(k));
        },
      ],
      [
        "Diyaloglar",
        () => cntK(st.act, isD) + " diyalog",
        () => {
          drop(st.act, isD);
          drop(st.tr, isD);
        },
      ],
      [
        "Sözcük kartları",
        () => cntK(st.known) + " bilinen, " + cntK(st.rp) + " tekrar edilecek",
        () => {
          st.known = {};
          st.rp = {};
          st.ws = {};
        },
      ],
      [
        "Yazma puanları ve harf oyunları",
        () => cntK(st.wr) + " işaret",
        () => {
          for (const k of ["wr", "lk", "he", "hb", "hl", "yz"]) st[k] = {};
          Y.q = [];
          Y.pad = null;
          Y.over = 0;
        },
      ],
      ["Hata defteri", () => cntK(st.err) + " kayıt", () => ((st.err = {}), delete st.sv)],
      [
        "Günlük hat ve gün serisi",
        () => streak() + " gün",
        () => {
          st.dy = {};
          delete st.rvd;
        },
      ],
      [
        "Adın ve ayarların",
        () => (st.me ? st.me.n : "ad yazılmamış"),
        () => {
          for (const k of ["me", "hx", "ng", "rv", "mu", "qt", "rc", "w1"]) delete st[k];
          st.ro = true;
          try {
            localStorage.removeItem(TK);
          } catch (e) {}
          delete document.documentElement.dataset.theme;
        },
      ],
    ];
  function refresh() {
    paint();
    ymap();
    mk();
    dueP();
    hUI();
    thp();
    if (cur == "damga") book();
    if (cur == "tekrar" && !(RV && RV.on)) rvOpen();
    if (location.hash == "#diyalog") dlgList();
  }
  // site iki sekmede açıksa: öteki sekmenin kaydettiğini al, yoksa sonraki kayıt onu ezer
  {
    let w;
    addEventListener("storage", (e) => {
      if (e.key != KEY || !e.newValue) return;
      try {
        const n = JSON.parse(e.newValue);
        if (!n || typeof n != "object" || !n.done || !n.err) return;
        for (const x of Object.keys(st)) delete st[x];
        Object.assign(st, n);
      } catch (_) {
        return;
      }
      clearTimeout(w);
      w = setTimeout(refresh, 200);
    });
    // sayfa gece boyunca açık kaldıysa yeni günün tekrarı, ifadesi ve hattı gelsin
    let dn = day0();
    const wake = () => {
      if (document.hidden || day0() == dn) return;
      dn = day0();
      refresh();
    };
    document.addEventListener("visibilitychange", wake);
    addEventListener("focus", wake);
    addEventListener("pageshow", wake);
    setInterval(wake, 60000);
  }
  $("#bk").onclick = async () => {
    const d = new Date(),
      z = (n) => String(n).padStart(2, "0"),
      name = `ilk-durak-yedek-${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}.json`,
      text = JSON.stringify({ site: "ilk-durak-japonca", surum: 1, veri: st }, null, 1);
    if (dlP) {
      if (!dl) await Promise.race([dlP, new Promise((r) => setTimeout(r, 4000))]);
      if (!dl) return toast("Dosya burada kaydedilemiyor. Sayfayı yenileyip yeniden dene.");
      try {
        await dl.save({ filename: name, data: text });
        toast("Kayıt dosyası hazır: " + name);
      } catch (e) {
        toast(e && e.code == "declined" ? "Kaydetme iptal edildi." : "Dosya kaydedilemedi. Sayfayı tarayıcıda açıp yeniden dene.");
      }
      return;
    }
    // iPhone’da ana ekrandan açılan uygulamada dosya indirme yerine paylaşım sayfası açılır
    const f = typeof File == "function" ? new File([text], name, { type: "application/json" }) : null;
    if (f && navigator.standalone === true && navigator.canShare && navigator.canShare({ files: [f] })) {
      try {
        await navigator.share({ files: [f] });
        toast("Yedek hazır. “Dosyalara Kaydet”i seçtiysen Dosyalar’da durur.");
      } catch (e) {
        if (e.name != "AbortError") toast("Yedek paylaşılamadı.");
      }
      return;
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "application/json" }));
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast("Kayıt dosyası indirildi: " + name);
  };
  $("#rz").onclick = () => {
    const p = $("#rzp");
    p.hidden = !p.hidden;
    $("#rz").setAttribute("aria-expanded", !p.hidden);
    if (p.hidden) return;
    $("#rzl").innerHTML = RZ.map(
      (r, i) =>
        `<li><label><input type="checkbox" checked data-i="${i}"><span><strong>${r[0]}</strong><small>${esc(r[1]())}</small></span></label></li>`,
    ).join("");
    $("#rzy").disabled = false;
    p.scrollIntoView({ block: "nearest" });
  };
  $("#rzl").onchange = () => ($("#rzy").disabled = !$("#rzl :checked"));
  $("#rzn").onclick = () => {
    $("#rzp").hidden = true;
    $("#rz").setAttribute("aria-expanded", false);
    $("#rz").focus();
  };
  $("#rzy").onclick = () => {
    const L = $$("#rzl :checked").map((x) => +x.dataset.i);
    L.forEach((i) => RZ[i][2]());
    // dayanağı kalmayan damgalar da gider
    STP.forEach((x) => !x[4]() && delete st.sp[x[0]]);
    st.rz = Date.now();
    combo = 0;
    if (RV && RV.on) $("#rvq").click();
    save();
    $$(".quiz").forEach(start);
    refresh();
    $("#rzn").click();
    toast(L.length == RZ.length ? "Her şey sıfırlandı. Yeni yolculuğa hazırsın." : "Seçtiklerin sıfırlandı.");
  };
  $("#rs").onclick = () => $("#rf").click();
  $("#rf").onchange = async (e) => {
    const f = e.target.files[0];
    e.target.value = "";
    if (!f) return;
    try {
      const j = JSON.parse(await f.text()),
        d = j.veri;
      if (j.site != "ilk-durak-japonca" || !d || typeof d != "object") throw 0;
      const map = (o, ok) =>
        Object.fromEntries(Object.entries(o && typeof o == "object" ? o : {}).filter(([k, v]) => k.length < 40 && ok(v)));
      for (const k of ["done", "chk", "known", "act", "lk", "ws", "tr", "qz", "rp"])
        Object.assign(
          st[k],
          map(d[k], (v) => v === 1),
        );
      for (const [k, v] of Object.entries(
        map(
          d.wr,
          (v) => Array.isArray(v) && v.length < 5 && v.every((x) => Number.isFinite(x) || (Array.isArray(x) && x.every(Number.isFinite))),
        ),
      )) {
        const w = normW(v),
          a = st.wr[k];
        if (w && (!a || w[3] > a[3])) st.wr[k] = a ? [Math.max(a[0], w[0]), w[1], w[2], w[3]] : w;
      }
      for (const [k, e] of Object.entries(d.err && typeof d.err == "object" ? d.err : {})) {
        if (
          k.length > 300 ||
          !e ||
          !(RD[e.a] || ACT[e.a]) ||
          ![e.n, e.s, e.d, e.t].every(Number.isFinite) ||
          typeof e.u != "string" ||
          /[<>&]/.test(JSON.stringify(e))
        )
          continue;
        if (!st.err[k] || e.t > st.err[k].t) st.err[k] = e;
      }
      // harf oyunları: hata kaydı, rekorlar, günlük sayımlar
      const kana = (k) => k.length < 4 && I[k];
      for (const [k, e] of Object.entries(d.he && typeof d.he == "object" ? d.he : {}))
        if (kana(k) && Array.isArray(e) && Number.isFinite(e[0]) && Number.isFinite(e[2]) && (!e[1] || I[e[1]]) && !st.he[k])
          st.he[k] = [e[0], e[1] || "", e[2], +e[3] || 0];
      for (const [k, v] of Object.entries(d.hb && typeof d.hb == "object" ? d.hb : {}))
        if (/^[\w-]{1,20}$/.test(k) && /^\d{1,4}( \/ \d{1,4})?$/.test(String(v)) && !st.hb[k]) st.hb[k] = v;
      for (const [k, x] of Object.entries(d.hl && typeof d.hl == "object" ? d.hl : {})) {
        const nums = (o) =>
          Object.fromEntries(Object.entries(o && typeof o == "object" ? o : {}).filter(([c, v]) => kana(c) && Number.isFinite(v)));
        if (/^\d{1,6}$/.test(k) && x && [x.o, x.n, x.f].every(Number.isFinite) && !st.hl[k])
          st.hl[k] = { o: x.o, n: x.n, f: x.f, c: nums(x.c), w: nums(x.w) };
      }
      for (const [k, x] of Object.entries(d.yz && typeof d.yz == "object" ? d.yz : {}))
        if (kana(k) && x && Number.isInteger(x.b) && x.b >= 0 && x.b < 6 && Number.isFinite(x.d) && !(st.yz = st.yz || {})[k])
          st.yz[k] = { b: x.b, d: x.d };
      for (const [k, v] of Object.entries(d.sp && typeof d.sp == "object" ? d.sp : {}))
        if (STP.some((x) => x[0] == k) && Number.isFinite(v) && !st.sp[k]) st.sp[k] = v;
      for (const [k, o] of Object.entries(d.dy && typeof d.dy == "object" ? d.dy : {}))
        if (/^\d{1,6}$/.test(k) && o)
          for (const t of ["h", "g", "r"]) if (Number.isFinite(o[t])) (st.dy[k] = st.dy[k] || {})[t] = Math.max(st.dy[k][t] || 0, o[t]);
      const m = d.me;
      if (m && typeof m.n == "string" && typeof m.k == "string" && /^[ぁ-んァ-ヴー・]{1,40}$/.test(m.k))
        st.me = { n: m.n.slice(0, 20), k: m.k, c: +m.c || 0, j: +m.j || 0 };
      save();
      stamps(1);
      refresh();
      toast("Yedek yüklendi. Eski ilerlemenle birleştirildi.");
    } catch (_) {
      toast("Bu dosya bir İlk Durak yedeği değil ya da bozuk.");
    }
  };
  // ---------- Ana ekrana ekleme (yalnızca sitenin kendi adresinde) ----------
  {
    const box = $("#kur"),
      b = $("#kurb"),
      steps = $("#kurs"),
      nk = $("#nkur"),
      txt = $("#kurt"),
      ua = navigator.userAgent,
      ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform == "MacIntel" && navigator.maxTouchPoints > 1),
      android = /Android/.test(ua),
      alone = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true,
      done = () => {
        b.hidden = nk.hidden = steps.hidden = true;
        txt.textContent =
          "Site ana ekranına eklendi. Oradaki simgeden açınca tam ekran çalışır; bir kez açtıktan sonra internet yokken de kullanılır.";
      };
    let ask = null;
    if (/^https?:$/.test(location.protocol) && self == top) {
      box.hidden = false;
      if (alone) done();
      else nk.hidden = false;
    }
    addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      ask = e;
    });
    addEventListener("appinstalled", () => {
      ask = null;
      done();
      toast("Ana ekrana eklendi.");
    });
    const how = () => {
      const L = ios
        ? [
            "Siteyi <b>Safari</b>’de aç ve alttaki <b>Paylaş</b> düğmesine dokun (kareden yukarı çıkan ok).",
            "Açılan listeyi kaydırıp <b>Ana Ekrana Ekle</b>’yi seç.",
            "Sağ üstteki <b>Ekle</b>’ye dokun. Simge ana ekranında belirir.",
            "Safari’deki ilerlemen uygulamaya kendiliğinden geçmez. Önce burada <b>Yedek indir</b>, sonra uygulamayı açıp <b>Yedeği yükle</b> de.",
          ]
        : android
          ? [
              "Tarayıcının sağ üstündeki <b>üç nokta</b> menüsünü aç.",
              "<b>Ana ekrana ekle</b> ya da <b>Uygulamayı yükle</b>’yi seç.",
              "<b>Yükle</b>’ye dokun. Simge ana ekranında belirir.",
            ]
          : [
              "Chrome ya da Edge’de adres çubuğunun sağındaki <b>yükle</b> simgesine tıkla; göremezsen tarayıcı menüsünü aç.",
              "<b>İlk Durak Japonca’yı yükle</b>’yi seç.",
              "Mac’te Safari kullanıyorsan: <b>Dosya</b> menüsünden <b>Dock’a Ekle</b>.",
            ];
      steps.innerHTML = L.map((x) => `<li>${x}</li>`).join("");
      steps.hidden = false;
      box.scrollIntoView({ block: "center" });
    };
    const go = async () => {
      if (!ask) return how();
      const e = ask;
      ask = null;
      e.prompt();
      const r = await e.userChoice.catch(() => null);
      if (!r || r.outcome != "accepted") how();
    };
    b.onclick = go;
    nk.onclick = () => {
      $("#nsheet").hidden = true;
      $("#nmore").setAttribute("aria-expanded", false);
      go();
    };
  }
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register("sw.js").catch(() => {});
}
