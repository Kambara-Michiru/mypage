/* 動く関係図：依存なし。使い方は SKILL.md */
(function (root) {
  'use strict';
  var CSS = '.rg{--i:var(--rg-ink,#2B2520);--s:var(--rg-soft,#5A5147);--p:var(--rg-paper,#FAF6F0);--k:var(--rg-card,#FFFCF8);--l:var(--rg-line,#E0D7CA);--a:var(--rg-accent,#B25C39);color:var(--i);font-family:var(--rg-font,inherit)}' +
    '.rg-stage{position:relative;margin:0 auto}.rg-stage svg{position:absolute;inset:0;overflow:visible}' +
    '.rg-stage path{fill:none;stroke:var(--i);stroke-opacity:.16;stroke-width:1.2;transition:stroke-opacity .2s}.rg-f path{stroke-opacity:.05}.rg-f path.on{stroke:var(--a);stroke-opacity:.75;stroke-width:1.8}' +
    '.rg-n{position:absolute;left:0;top:0;box-sizing:border-box;padding:0;border:0;background:none;display:flex;flex-direction:column;align-items:center;gap:4px;font:inherit;line-height:1.35;color:inherit;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;transition:opacity .2s;z-index:2}' +
    '.rg-n:focus-visible{outline:2px solid var(--a);outline-offset:4px;border-radius:8px}.rg-n.held{cursor:grabbing;z-index:5}.rg-n.main{font-weight:700}.rg-f .rg-n:not(.on){opacity:.22}' +
    '.rg-c{flex:none;box-sizing:border-box;border-radius:50%;border:1.5px solid var(--c);background:color-mix(in srgb,var(--c) 18%,var(--k))}.main .rg-c{border-width:2.5px;background:color-mix(in srgb,var(--c) 34%,var(--k))}[aria-pressed=true] .rg-c{border-width:2.5px;background:color-mix(in srgb,var(--c) 70%,var(--k))}' +
    '.rg-t{white-space:pre;text-align:center;text-shadow:0 0 3px var(--p),0 0 3px var(--p),0 0 5px var(--p)}' +
    '.rg-w{position:absolute;transform:translate(-50%,-50%);white-space:nowrap;font-size:12px;line-height:20px;padding:0 4px;border-radius:4px;background:var(--p);color:var(--a);pointer-events:none;z-index:3}' +
    '.rg-g{display:flex;flex-wrap:wrap;gap:6px 20px;margin:20px 0;font-size:13px;color:var(--s)}.rg-g span{display:flex;align-items:center;gap:8px}.rg-g i{width:10px;height:10px;border-radius:50%;background:var(--c)}' +
    '.rg-p{box-sizing:border-box;min-height:190px;border:1px solid var(--l);border-radius:16px;background:var(--k);padding:20px 28px;display:flex;flex-direction:column;justify-content:center;line-height:1.8}.rg-narrow .rg-p{min-height:250px;padding:18px 20px}.rg-p b{font-size:20px;line-height:1.5}.rg-p small{font-size:13px;color:var(--s)}.rg-r{list-style:none;margin:10px 0 0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:2px 24px;font-size:14px}.rg-r li{display:flex;flex-wrap:wrap;gap:0 10px}.rg-r b{font-size:14px;line-height:1.8}.rg-r span{color:var(--s)}.rg-p small.k{font-weight:700;color:var(--a)}';

  // 1コマ分の計算。rは丸の半径、w/hは「丸＋名前」の大きさ
  function step(N, L, P) {
    var i, j, k, a, b, dx, dy, d, f, ke = 0;
    for (i = 0; i < N.length; i++) for (j = i + 1; j < N.length; j++) {           // 反発
      a = N[i]; b = N[j]; dx = a.x - b.x; dy = a.y - b.y; d = Math.hypot(dx, dy) || 0.01; f = P.rep / Math.pow(Math.max(d, 20), 2);
      a.vx += dx / d * f; a.vy += dy / d * f; b.vx -= dx / d * f; b.vy -= dy / d * f;
    }
    L.forEach(function (l) {                                                      // ばね
      dx = l.b.x - l.a.x; dy = l.b.y - l.a.y; d = Math.hypot(dx, dy) || 0.01; f = 0.02 * (d - (P.len + (1 - l.k) * 120));
      l.a.vx += dx / d * f; l.a.vy += dy / d * f; l.b.vx -= dx / d * f; l.b.vy -= dy / d * f;
    });
    N.forEach(function (n) {                                                      // 種類ごとの中心へ
      var c = P.centers[n.cat]; n.vx += (c[0] * P.W - n.x) * P.pull; n.vy += (c[1] * P.H - n.y) * P.pull;
      if (n.held) { n.x = n.fx; n.y = n.fy; n.vx = n.vy = 0; return; }
      n.vx *= 0.85; n.vy *= 0.85; n.x += n.vx; n.y += n.vy;
    });
    for (k = 0; k < 6; k++) {                                                     // 名前ごと重なりをほどく
      for (i = 0; i < N.length; i++) for (j = i + 1; j < N.length; j++) {
        a = N[i]; b = N[j];
        var ay = a.y + a.h / 2 - a.r, by = b.y + b.h / 2 - b.r, ox = (a.w + b.w) / 2 + P.gap - Math.abs(a.x - b.x), oy = (a.h + b.h) / 2 + P.gap - Math.abs(ay - by);
        if (ox <= 0 || oy <= 0) continue;
        var ma = a.held ? 0 : b.held ? 1 : 0.5, s;
        if (ox < oy) { s = a.x < b.x ? -1 : 1; a.x += s * ox * ma; b.x -= s * ox * (1 - ma); } else { s = ay < by ? -1 : 1; a.y += s * oy * ma; b.y -= s * oy * (1 - ma); }
      }
      N.forEach(function (n) { if (n.held) return; n.x = Math.max(n.w / 2 + 2, Math.min(P.W - n.w / 2 - 2, n.x)); n.y = Math.max(n.r + 2, Math.min(P.H - n.h + n.r - 2, n.y)); });
    }
    N.forEach(function (n) { ke += n.px === undefined ? 1 : Math.pow(n.x - n.px, 2) + Math.pow(n.y - n.py, 2); n.px = n.x; n.py = n.y; });
    return ke;
  }
  function overlap(N) {
    var t = 0; N.forEach(function (a, i) { N.slice(i + 1).forEach(function (b) {
      var ox = (a.w + b.w) / 2 - Math.abs(a.x - b.x), oy = (a.h + b.h) / 2 - Math.abs(a.y + a.h / 2 - a.r - b.y - b.h / 2 + b.r); if (ox > 1 && oy > 1) t += ox * oy;
    }); }); return t;
  }
  function crossings(L) {
    function cc(a, b, c) { return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x); }
    var t = 0; L.forEach(function (p, i) { L.slice(i + 1).forEach(function (q) {
      if (p.a === q.a || p.a === q.b || p.b === q.a || p.b === q.b) return;
      if (cc(p.a, p.b, q.a) * cc(p.a, p.b, q.b) < 0 && cc(q.a, q.b, p.a) * cc(q.a, q.b, p.b) < 0) t++;
    }); }); return t;
  }
  // 何通りか試し、重なり・交差の少ない配置を選ぶ。毎回同じ結果になる
  function layout(N, L, P, tries) {
    var best = null;
    for (var s = 1; s <= tries; s++) {
      var q = s * 7919, rnd = function () { q = (q * 16807) % 2147483647; return q / 2147483647 - 0.5; };
      N.forEach(function (n) { var c = P.centers[n.cat]; n.x = c[0] * P.W + rnd() * 160; n.y = c[1] * P.H + rnd() * 160; n.vx = n.vy = 0; n.px = undefined; });
      for (var i = 0; i < 600; i++) if (step(N, L, P) < 0.01 && i > 60) break;
      var score = overlap(N) * 10 + crossings(L) * 60 + L.reduce(function (t, l) { return t + Math.hypot(l.a.x - l.b.x, l.a.y - l.b.y) * 0.15; }, 0);
      if (!best || score < best.score) best = { score: score, at: N.map(function (n) { return [n.x, n.y]; }) };
    }
    N.forEach(function (n, i) { n.x = n.px = best.at[i][0]; n.y = n.py = best.at[i][1]; n.vx = n.vy = 0; });
  }
  function ring(cats) {                                                           // 中心の種類を真ん中、ほかを周りに
    var o = {}, rest = cats.slice(1); o[cats[0]] = [0.5, 0.5];
    rest.forEach(function (c, i) { var t = -Math.PI / 2 + i / rest.length * 2 * Math.PI; o[c] = [0.5 + Math.cos(t) * 0.34, 0.5 + Math.sin(t) * 0.34]; });
    return o;
  }
  function el(tag, cls, parent, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; if (parent) parent.appendChild(e); return e; }

  function mount(box, data) {
    if (!document.getElementById('rg-css')) { var st = el('style', '', document.head, CSS); st.id = 'rg-css'; }
    var lang = data.lang || 'ja', sel = null, hov = null, drag = null, skip = false, raf = 0, N, L, P, ui = {}, narrow, width;
    var M = Object.assign({ ja: { hint: '気になる丸を押すと、説明が出ます。', rel: 'つながり：', sep: '、' }, en: { hint: 'Press a circle to read about it.', rel: 'Connected to: ', sep: ', ' } }, data.messages);
    var t = function (v) { return v && typeof v === 'object' ? v[lang] || v.ja || v.en || '' : v || ''; };
    var calm = { matches: matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('still') };
    var cats = Object.keys(data.categories);

    function build() {
      cancelAnimationFrame(raf); raf = 0; drag = null; skip = false; hov = null;
      width = box.clientWidth; narrow = width < 600;
      P = Object.assign(narrow ? { H: 590, rep: 900, len: 40, pull: 0.012, gap: 5 } : { H: 540, rep: 4200, len: 95, pull: 0.0095, gap: 14 }, { centers: {} }, narrow ? data.narrow : data.wide);
      P.W = narrow ? width : Math.min(width, 1000); P.centers = Object.assign(ring(cats), P.centers);
      box.textContent = ''; box.classList.add('rg'); box.classList.toggle('rg-narrow', narrow);
      var stage = ui.stage = el('div', 'rg-stage', box); stage.style.cssText = 'width:' + P.W + 'px;height:' + P.H + 'px';
      var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('width', P.W); svg.setAttribute('height', P.H); svg.setAttribute('aria-hidden', 'true'); stage.appendChild(svg);
      N = data.nodes.map(function (d) {
        if (!data.categories[d.cat]) throw new Error('relation-graph: 種類が見つかりません: ' + d.cat);
        var n = { id: d.id, cat: d.cat, d: d, r: Math.round((d.size || 14) * (narrow ? 1 : 1.3)), vx: 0, vy: 0 };
        var b = n.b = el('button', 'rg-n' + (d.main ? ' main' : ''), stage); b.type = 'button'; b.style.setProperty('--c', data.categories[d.cat].color); b.style.fontSize = (narrow ? 13 : 14) + (d.main ? 3 : 0) + 'px';
        var c = el('span', 'rg-c', b); c.style.width = c.style.height = n.r * 2 + 'px';
        el('span', 'rg-t', b, t(narrow && d.short ? d.short : d.label));
        b.style.minWidth = '44px'; b.style.minHeight = '44px';
        n.w = b.offsetWidth + 2; n.h = b.offsetHeight; bind(n); return n;
      });
      var by = {}; N.forEach(function (n) { by[n.id] = n; });
      L = data.links.map(function (l) {
        if (!by[l[0]] || !by[l[1]]) throw new Error('relation-graph: 要素が見つかりません: ' + l[0] + ' → ' + l[1]);
        var p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); svg.appendChild(p);
        return { a: by[l[0]], b: by[l[1]], t: l[2], k: l[3] === undefined ? 0.6 : l[3], p: p };
      });
      ui.words = el('div', '', stage); ui.words.setAttribute('aria-hidden', 'true');
      var g = el('div', 'rg-g', box); cats.forEach(function (k) { var s = el('span', '', g), i = el('i', '', s); i.style.setProperty('--c', data.categories[k].color); s.appendChild(document.createTextNode(t(data.categories[k].label))); });
      ui.panel = el('div', 'rg-p', box); ui.panel.setAttribute('aria-live', 'polite');
      layout(N, L, P, data.tries || 12); panel(); draw();
    }
    function near(n) { return L.filter(function (l) { return l.a === n || l.b === n; }).map(function (l) { return l.a === n ? l.b : l.a; }); }
    function draw() {
      var s = N.find(function (n) { return n.id === sel; }), f = hov || s, hot = f ? [f].concat(near(f)) : [], on = [];
      ui.stage.classList.toggle('rg-f', !!f);
      N.forEach(function (n) {
        n.b.style.transform = 'translate(' + (n.x - n.w / 2) + 'px,' + (n.y - n.r) + 'px)';
        n.b.classList.toggle('on', hot.indexOf(n) >= 0); n.b.classList.toggle('held', !!n.held); n.b.setAttribute('aria-pressed', n === s ? 'true' : 'false');
      });
      L.forEach(function (l) {
        var a = l.a, b = l.b, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1; l.cx = (a.x + b.x) / 2 - dy / d * 16; l.cy = (a.y + b.y) / 2 + dx / d * 16;
        l.p.setAttribute('d', 'M' + a.x + ' ' + a.y + ' Q' + l.cx + ' ' + l.cy + ' ' + b.x + ' ' + b.y);
        var h = a === f || b === f; l.p.classList.toggle('on', h); if (h && t(l.t)) on.push(l);
      });
      words(narrow && on.length > 4 ? [] : on, hot);
    }
    // 線の言葉は、名前やほかの言葉と重ならない場所を探して置く
    function words(on, hot) {
      ui.words.textContent = ''; var used = hot.map(function (n) { return [n.x - n.w / 2, n.y - n.r, n.x + n.w / 2, n.y - n.r + n.h]; });
      on.forEach(function (l) {
        var e = el('span', 'rg-w', ui.words, t(l.t)), w = e.offsetWidth, best = null;
        [0.5, 0.42, 0.58, 0.34, 0.66, 0.26, 0.74].forEach(function (p) { [0, -12, 12, -24, 24].forEach(function (o) {
          var u = 1 - p, x = Math.max(w / 2, Math.min(P.W - w / 2, u * u * l.a.x + 2 * u * p * l.cx + p * p * l.b.x)), y = u * u * l.a.y + 2 * u * p * l.cy + p * p * l.b.y + o, r = [x - w / 2, y - 10, x + w / 2, y + 10];
          var c = used.reduce(function (s, b) { return s + Math.max(0, Math.min(r[2], b[2]) - Math.max(r[0], b[0])) * Math.max(0, Math.min(r[3], b[3]) - Math.max(r[1], b[1])); }, 0) + Math.abs(p - 0.5) * 60 + Math.abs(o) * 2;
          var hit = c - Math.abs(p - 0.5) * 60 - Math.abs(o) * 2; if (!best || c < best.c) best = { c: c, hit: hit, x: x, y: y, r: r };
        }); });
        if (best.hit > 60) { e.remove(); return; } used.push(best.r); e.style.left = best.x + 'px'; e.style.top = best.y + 'px';
      });
    }
    function panel() {
      var s = N.find(function (n) { return n.id === sel; }), p = ui.panel; p.textContent = '';
      if (!s) { el('span', '', p, t(data.hint) || M[lang].hint); return; }
      el('small', 'k', p, t(data.categories[s.cat].label)); el('b', '', p, t(s.d.label)); el('span', '', p, t(s.d.desc));
      var u = el('ul', 'rg-r', p); L.forEach(function (l) { if (l.a !== s && l.b !== s) return; var li = el('li', '', u); el('b', '', li, t((l.a === s ? l.b : l.a).d.label)); el('span', '', li, t(l.t)); });
    }
    function loop() {
      var ke = 0; if (calm.matches) for (var i = 0; i < 200; i++) ke = step(N, L, P); else ke = step(N, L, P);
      draw(); raf = drag || ke > 0.05 ? requestAnimationFrame(loop) : 0;
    }
    function wake() { if (!raf) raf = requestAnimationFrame(loop); }
    function at(e) { var r = ui.stage.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * P.W, y: (e.clientY - r.top) / r.height * P.H }; }
    function bind(n) {
      var b = n.b;
      b.addEventListener('pointerenter', function (e) { if (!drag && e.pointerType !== 'touch') { hov = n; draw(); } });
      b.addEventListener('pointerleave', function () { if (!drag) { hov = null; draw(); } });
      b.addEventListener('focus', function () { if (b.matches(':focus-visible')) { hov = n; draw(); } });
      b.addEventListener('blur', function () { hov = null; draw(); });
      b.addEventListener('pointerdown', function (e) {
        if (e.button) return; var p = at(e); skip = false; drag = { n: n, dx: n.x - p.x, dy: n.y - p.y, sx: p.x, sy: p.y, moved: false };
        n.held = true; n.fx = n.x; n.fy = n.y; try { b.setPointerCapture(e.pointerId); } catch (err) { /* 合成イベント */ } hov = n; draw();
      });
      b.addEventListener('pointermove', function (e) {
        if (!drag || drag.n !== n) return; var p = at(e);
        if (!drag.moved && Math.hypot(p.x - drag.sx, p.y - drag.sy) < 5) return;
        drag.moved = true; n.fx = Math.max(n.r, Math.min(P.W - n.r, p.x + drag.dx)); n.fy = Math.max(n.r, Math.min(P.H - n.r, p.y + drag.dy)); wake();
      });
      var up = function () { if (!drag || drag.n !== n) return; skip = drag.moved; drag = null; n.held = false; if (skip) { hov = null; wake(); } draw(); };
      b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
      b.addEventListener('click', function () { if (skip) { skip = false; return; } sel = sel === n.id ? null : n.id; hov = null; panel(); draw(); });
    }
    var ro = new ResizeObserver(function () { if (Math.abs(box.clientWidth - width) > 1) build(); });
    build(); ro.observe(box);
    if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(function () { if (box.isConnected) build(); }); // 書体が届くと名前の幅が変わる
    return { setLang: function (l) { lang = l; build(); }, select: function (id) { sel = id; panel(); draw(); }, overlap: function () { return overlap(N); }, destroy: function () { ro.disconnect(); cancelAnimationFrame(raf); box.textContent = ''; box.classList.remove('rg', 'rg-narrow'); } };
  }
  root.RelationGraph = { mount: mount };
})(typeof window !== 'undefined' ? window : globalThis);
