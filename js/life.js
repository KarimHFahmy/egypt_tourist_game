'use strict';
// ============================================================
//  Life — what makes the streets feel lived in: the time of day,
//  passers-by, footprints and splashes, wind and moving water
// ============================================================
(function () {
  const T = G.T, DIRS = [[0, 1], [0, -1], [-1, 0], [1, 0]];
  const Lf = G.life = {};
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // ---------------------------------------------------------- the clock
  const HOUR = 42; // seconds of walking around per game hour (nights pass faster)
  // the capital and the tower roof stay under the eclipse; rooms and tombs have no sky
  Lf.sky = def => !!def && !def.dark && def.birds === true;
  const hour = () => { const h = G.state && G.state.clock; return Number.isFinite(h) ? ((h % 24) + 24) % 24 : 8.5; };
  Lf.hour = hour;
  Lf.tick = dt => { const h = hour(); G.state.clock = (h + dt / HOUR * (h > 20.5 || h < 4.5 ? 1.7 : 1)) % 24; };
  Lf.label = () => { const h = hour(); return h < 4.5 || h >= 19.5 ? '🌙 الليل' : h < 7 ? '🌅 الفجر' : h < 12 ? '☀️ الصبح' : h < 17 ? '🌤️ بعد الضهر' : '🌇 المغرب'; };

  // mul: colour everything is multiplied by · dark: how brightly lamps glow
  // day: how much of the place's own daylight is left · sk: lean of the shadows (the sun crosses the sky)
  const KEYS = [
    [0, { mul: [72, 88, 178], day: 0, dark: 1, sh: .13, sk: .35, top: [90, 120, 235, .08], bot: [10, 12, 70, .12], vig: .5 }],
    [4.4, { mul: [72, 88, 178], day: 0, dark: 1, sh: .13, sk: .35, top: [90, 120, 235, .08], bot: [10, 12, 70, .12], vig: .5 }],
    [5.6, { mul: [226, 186, 206], day: .2, dark: .6, sh: .08, sk: .7, top: [255, 170, 150, .24], bot: [70, 60, 140, .22], vig: .42 }],
    [7.4, { mul: [255, 246, 234], day: .9, dark: .15, sh: .28, sk: .62, top: [255, 214, 160, .2], bot: [80, 90, 170, .12], vig: .33 }],
    [9, { mul: [255, 255, 255], day: 1, dark: 0, sh: .31, sk: .45, top: [255, 235, 195, .16], bot: [70, 80, 160, .12], vig: .31 }],
    [15.5, { mul: [255, 255, 255], day: 1, dark: 0, sh: .31, sk: -.3, top: [255, 235, 195, .16], bot: [70, 80, 160, .12], vig: .31 }],
    [17.6, { mul: [255, 206, 158], day: .5, dark: .35, sh: .26, sk: -.75, top: [255, 150, 80, .28], bot: [110, 40, 110, .2], vig: .4 }],
    [19, { mul: [190, 150, 206], day: .1, dark: .85, sh: .07, sk: -.8, top: [250, 110, 120, .2], bot: [50, 25, 110, .26], vig: .47 }],
    [20.4, { mul: [72, 88, 178], day: 0, dark: 1, sh: .13, sk: .35, top: [90, 120, 235, .08], bot: [10, 12, 70, .12], vig: .5 }],
    [24, { mul: [72, 88, 178], day: 0, dark: 1, sh: .13, sk: .35, top: [90, 120, 235, .08], bot: [10, 12, 70, .12], vig: .5 }],
  ];
  const mix = (a, b, k) => Array.isArray(a) ? a.map((v, i) => U.lerp(v, b[i], k)) : U.lerp(a, b, k);
  const rgba = s => s.match(/[\d.]+/g).map(Number), css = a => `rgba(${a.slice(0, 3).map(Math.round)},${a[3].toFixed(3)})`;
  Lf.now = function () {
    const h = hour(); let i = 0; while (i < KEYS.length - 2 && h >= KEYS[i + 1][0]) i++;
    const [h0, a] = KEYS[i], [h1, b] = KEYS[i + 1], k = U.clamp((h - h0) / (h1 - h0), 0, 1), o = {};
    for (const p in a) o[p] = mix(a[p], b[p], k);
    return o;
  };
  // blend a place's own daylight with the hour
  let memo = { k: '' };
  Lf.grade = function (def, base) {
    if (!Lf.sky(def)) return base;
    const key = def.name + Math.round(hour() * 60); if (memo.k === key) return memo.g;
    const n = Lf.now(), d = n.day;
    memo = { k: key, g: { top: css(mix(n.top, rgba(base.top), d)), bot: css(mix(n.bot, rgba(base.bot), d)), vig: U.lerp(n.vig, base.vig, d), rays: (base.rays || .07) * d, shadow: n.sh, sk: n.sk, dark: n.dark, mul: n.mul.some(v => v < 254) ? `rgb(${n.mul.map(Math.round)})` : null } };
    return memo.g;
  };
  // colour for battle backdrops: the fight happens at the same hour, the fighters stay bright
  Lf.battleMul = () => { const m = G.world.m; return m && Lf.sky(m.def) ? Lf.grade(m.def, { top: 'rgba(0,0,0,0)', bot: 'rgba(0,0,0,0)', vig: 0 }).mul : null; };

  // the hour's colour over the whole scene, with pools of light where lamps, doorways and the amulet shine
  const NIGHT = new Set(['house', 'tower_block', 'microbus', 'kiosk', 'tuktuk', 'nubian', 'cart', 'cruise', 'tram']);
  const FLOOD = new Set(['pyramid', 'pyramidL', 'pyramidM', 'pyramidS', 'sphinx', 'gem', 'biblio', 'pylon', 'obelisk', 'colossus', 'philae', 'abusimbel', 'mosque', 'minaret', 'babzuweila', 'shali', 'oracle', 'monastery']); // lit from below, as at the sound-and-light shows
  Lf.night = function (ctx, cx, cy, gr, b) {
    const x = b.x, W = G.world, m = W.m, dk = U.clamp((gr.dark - .25) / .5, 0, 1);
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.fillStyle = gr.mul; x.fillRect(0, 0, b.c.width, b.c.height);
    if (dk > 0) {
      x.setTransform(b.c.width / G.W, 0, 0, b.c.height / G.H, 0, 0); x.globalCompositeOperation = 'lighter';
      const pool = (X, Y, r, col, a) => { if (X < -r || Y < -r || X > G.W + r || Y > G.H + r) return; const g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, `rgba(${col},${a * dk})`); g.addColorStop(.45, `rgba(${col},${a * dk * .55})`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.fillRect(X - r, Y - r, r * 2, r * 2); };
      for (const p of m.props) if (p.vis && p.p) {
        const l = p.p.light, X = p.x * T - cx, Y = p.y * T - cy;
        if (l) pool(X + l.x, Y + l.y + 6, l.r * 1.25, l.col, .75);
        else if (FLOOD.has(p.type)) pool(X + p.p.w * 8, Y + p.p.h * T * .72, Math.min(110, Math.max(p.p.w, p.p.h) * 9 + 14), '255,190,105', .72);
        else if (NIGHT.has(p.type)) pool(X + p.p.w * 8, Y + p.p.h * T - 6, p.p.w * 8 + 16, '255,196,110', .62);
        const gl = p.frames && p.frames.glow, im = gl && p.frames[0]; // lit windows keep their own light
        if (gl && X < G.W && Y < G.H && X + im.lw > 0 && Y + im.lh > 0) { x.globalAlpha = dk; x.drawImage(gl, X - im.px, Y - im.py, im.lw, im.lh); x.globalAlpha = 1; }
      }
      for (const e of m.ents) if (!e.hidden && e.def && e.def.trainer) pool(e.px - cx + 8, e.py - cy + 4, 26, '190,150,255', .4);
      const P = W.player; pool(P.px - cx + 8, P.py - cy + 4, 62, '255,214,160', .85);
    }
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.imageSmoothingEnabled = true; ctx.drawImage(b.c, 0, 0, G.W, G.H); ctx.restore();
  };

  // ---------------------------------------------------------- wind
  const SWAY = { palm: [3.4, 0], tree: [1.3, 0] }; // [push at the top in px, still frame]
  const wind = x => Math.sin(G.world.t * .9 + x * .55) * .65 + Math.sin(G.world.t * 2.3 + x * 1.7) * .25 + .15;
  // draws a prop bending in the wind, more the higher up; false if this prop stands still
  Lf.sway = function (ctx, pr, X, Y) {
    const s = SWAY[pr.type]; if (!s || G.quality === 0) return false;
    const im = pr.frames[s[1]], D = im.lw ? im.width / im.lw : 1, h = im.height / D, w = im.width / D, a = wind(pr.x) * s[0], n = im.lw ? 2 : 4;
    X -= im.px || 0; Y -= im.py || 0;
    for (let y = 0; y < h; y += n) { const up = 1 - y / h; ctx.drawImage(im, 0, y * D, w * D, n * D, X + a * up * up, Y + y, w, n); }
    return true;
  };

  // ---------------------------------------------------------- water
  const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  Lf.water = function (ctx, m, cx, cy, g) {
    if (!m.water) { m.water = []; for (let i = 0; i < m.tiles.length; i++) if (G.isWater(m.tiles[i]) && m.tiles[i] !== 'bridge') m.water.push([i % m.w, Math.floor(i / m.w)]); }
    if (!m.water.length || G.quality === 0) return;
    const t = G.world.t, dk = g && g.dark || 0;
    ctx.save();
    for (const [tx, ty] of m.water) {
      const X = tx * T - cx, Y = ty * T - cy; if (X < -T || Y < -T || X > G.W || Y > G.H) continue;
      const r = hash(tx, ty);
      // slow swell
      ctx.globalAlpha = .10 + .07 * Math.sin(t * .8 + ty * .9 + r * 2); ctx.fillStyle = '#eafcff';
      ctx.fillRect(X + 3 + Math.sin(t * .55 + ty * 1.1 + tx * .3) * 4, Y + 3 + r * 9, 8 + r * 5, .75);
      // sun (or moon) glints
      const s = Math.sin(t * (1 + r) + r * 40);
      if (r > .45 && s > .8) { const k = (s - .8) * 5, gx = X + 3 + hash(ty, tx) * 10, gy = Y + 3 + hash(tx + 9, ty) * 10; ctx.globalAlpha = k * .9; ctx.fillStyle = dk > .8 ? '#cfdcff' : dk > .2 ? '#ffd9a0' : '#ffffff'; ctx.fillRect(gx - 1.5 * k, gy, 3 * k + .5, .5); ctx.fillRect(gx, gy - 1.5 * k, .5, 3 * k + .5); }
    }
    ctx.restore();
  };

  // ---------------------------------------------------------- feet: prints, dust, splashes
  const SOFT = new Set(['sand', 'dune', 'beach', 'dunegrass', 'mud', 'salt']), HARD = new Set(['wood', 'carpet', 'floor', 'mat']);
  let prints = [];
  Lf.reset = () => { prints = []; };
  // called as someone leaves a tile
  Lf.step = function (e, run) {
    const W = G.world, k = W.tileAt(e.x, e.y); if (!k || e.sprite) return;
    const x = e.x * T + 8, y = e.y * T + 14;
    const seen = x > W.cam.x - T && y > W.cam.y - T && x < W.cam.x + G.W + T && y < W.cam.y + G.H + T; if (!seen) return;
    if (SOFT.has(k)) { prints.push({ x, y, d: e.dir, s: e.step % 2, t: W.t, cat: e.isCat }); if (prints.length > 90) prints.shift(); }
    if (e.isCat) return;
    const wet = (k === 'mud' || k === 'beach') && DIRS.some(([a, b]) => { const n = W.tileAt(e.x + a, e.y + b); return n && G.isWater(n) && n !== 'bridge'; });
    if (wet) { for (let i = 0; i < 6; i++) W.particles.push({ x: x + U.rnd(-3, 3), y, vx: U.rnd(-22, 22), vy: U.rnd(-42, -18), life: .42, max: .42, kind: 'drop' }); W.particles.push({ x, y, vx: 0, vy: 0, life: .5, max: .5, kind: 'ripple' }); }
    else if (e.isPlayer && !HARD.has(k) && (run || SOFT.has(k))) W.puff(x - DIRS[e.dir][0] * 4, y + 1, run ? 'dust' : 'dustS');
  };
  Lf.ground = function (ctx, cx, cy) {
    const t = G.world.t; prints = prints.filter(p => t - p.t < 9);
    ctx.save(); ctx.fillStyle = '#5a3418';
    for (const p of prints) {
      ctx.globalAlpha = .26 * Math.min(1, (9 - (t - p.t)) / 4);
      const v = p.d < 2, r = p.cat ? .8 : 1.5;
      for (const s of [-1, 1]) { const al = s * (p.s ? 3 : -3), sd = s * (p.cat ? 1.6 : 2.6); ctx.beginPath(); ctx.ellipse(p.x - cx + (v ? sd : al), p.y - cy + (v ? al : sd * .6), v ? r * .75 : r * 1.2, v ? r * 1.2 : r * .7, 0, 0, 7); ctx.fill(); }
    }
    ctx.restore();
  };

  // ---------------------------------------------------------- passers-by
  // They never block anyone: people can walk through them and they step around everyone else.
  const man = (skin, top, o) => Object.assign({ skin, hair: '#221610', style: 'short', top, bottom: '#34384a' }, o);
  const FOLK = {
    city: [man('b', '#4f8a6b', { wear: 'shirt', nose: 'long' }), man('c', '#b5553c', { mustache: true, build: 'stout', nose: 'round', wear: 'jacket', inner: '#e8dcc0' }), man('a', '#5b6fae', { glasses: true, bag: '#7a4a2a', style: 'side', build: 'slim', satchel: true }), { skin: 'b', head: 'hijab', scarf: '#5fa8a0', pat: 'flowers', lash: true, build: 'slim', top: '#d9c7a4', wear: 'coat', inner: '#5fa8a0', bottom: '#4a4f74' }, { skin: 'c', head: 'hijab', scarf: '#c9596b', build: 'stout', top: '#454a6e', robe: true, trim: '#c9596b', hold: 'basket' }, { skin: 'a', hair: '#3b2416', style: 'wavy', lash: true, eyes: 'big', lips: '#c2505a', top: '#d98a4a', bottom: '#39506e', hold: 'phone' }, { age: 'kid', skin: 'c', hair: '#1a1008', style: 'curly', blush: true, top: '#4aa3c9', stripe: '#f4f0e8', bottom: '#5a4636' }, { age: 'old', skin: 'd', head: 'turban', hair: '#cfcac2', top: '#8fa3b5', robe: true, mustache: '#e0dcd4', hold: 'cane' }, { age: 'kid', skin: 'b', hair: '#3a2216', style: 'braids', blush: true, lash: true, top: '#8f6fc4', bottom: '#4a3a6a', skirt: '#8f6fc4', bag: '#f2c230' }],
    village: [{ skin: 'd', head: 'emma', build: 'broad', top: '#7d93a8', stripe: '#91a6ba', robe: true, mustache: true }, { age: 'old', skin: 'c', head: 'emma', nose: 'long', top: '#a58f6a', robe: true, hair: '#c9c4bc', beard: '#e0dcd4', hold: 'cane' }, { skin: 'd', head: 'hijab', scarf: '#d08a3a', pat: 'dots', top: '#4a2f52', robe: true, trim: '#d08a3a', hold: 'basket' }, { skin: 'c', head: 'hijab', scarf: '#4a8f7a', build: 'slim', lash: true, top: '#2f3a5a', robe: true }, { age: 'kid', skin: 'd', hair: '#1a1008', style: 'curly', blush: true, top: '#d9b23f', bottom: '#5a4636' }, { age: 'kid', skin: 'd', hair: '#1a1008', style: 'pony', blush: true, lash: true, top: '#c96a8a', bottom: '#4a3a6a', skirt: '#c96a8a' }],
    visitor: [{ skin: 'a', hair: '#a5662f', style: 'short', head: 'cap', cap: '#e8dcc0', nose: 'round', build: 'broad', beard: '#a5662f', top: '#7fae8a', wear: 'shirt', bottom: '#c9b48a', bag: '#4a6a8a', camera: true }, { skin: 'a', hair: '#e0b060', style: 'pony', head: 'cap', cap: '#d9596b', eyes: 'big', eye: '#3a7ab0', lash: true, blush: true, top: '#f0ead8', bottom: '#5a7a9a', bag: '#a5562f' }, { skin: 'e', hair: '#1a1210', style: 'afro', eyes: 'big', lash: true, build: 'slim', earring: true, top: '#e0703a', bottom: '#4a6a8a', bag: '#3a5a4a' }],
  };
  const WHO = { cairo: ['city', 6], giza: ['visitor,village', 5], alex: ['city', 6], siwa: ['village', 4], luxor: ['village,visitor', 5], aswan: ['village,visitor', 5], sinai: ['visitor', 3] };
  const AVOID = new Set(['road', 'roadh', 'roadv', 'rail', 'papyrus', 'halfa', 'dunegrass', 'shrub', 'garden', 'flowers', 'stairs', 'mat']);
  const HELLO = ['نورت يا باشا!', 'ربنا يسهل طريقك.', 'القطة دي زي القمر!', 'خلي بالك من نفسك، فيه أرواح تايهة اليومين دول.', 'رايح أجيب عيش سخن. تيجي معايا؟', 'الجو النهارده حكاية!'];
  const greet = () => { const h = hour(); return h < 4.5 || h >= 19.5 ? 'مساء الورد! الليل هنا أحلى من النهار.' : h < 12 ? 'صباح الفل!' : 'مساء النور!'; };

  Lf.populate = function (m, makeEnt) {
    prints = []; m.walkers = [];
    const w = WHO[m.id]; if (!w || !Lf.sky(m.def)) return;
    const P = G.world.player, off = new Set();
    for (const o of [...m.warps, ...m.hots]) off.add(o.y * m.w + o.x);
    for (const t of m.trigs) for (let j = 0; j < t.h; j++) for (let i = 0; i < t.w; i++) off.add((t.y + j) * m.w + t.x + i);
    // only streets the hero can reach too
    const seen = new Set([P.y * m.w + P.x]), q = [[P.x, P.y]];
    for (let i = 0; i < q.length; i++) for (const [dx, dy] of DIRS) { const x = q[i][0] + dx, y = q[i][1] + dy, k = y * m.w + x; if (x < 0 || y < 0 || x >= m.w || y >= m.h || seen.has(k) || m.solid[k]) continue; seen.add(k); q.push([x, y]); }
    m.street = new Set([...seen].filter(k => !off.has(k) && !AVOID.has(m.tiles[k])));
    const spots = [...m.street].filter(k => Math.abs(k % m.w - P.x) + Math.abs(Math.floor(k / m.w) - P.y) > 3);
    if (spots.length < 60) return;
    const looks = shuffle(w[0].split(',').flatMap(k => FOLK[k]));
    for (let i = 0; i < Math.min(w[1], looks.length); i++) {
      const k = U.pick(spots), x = k % m.w, y = Math.floor(k / m.w);
      const e = makeEnt({ id: 'walker' + i, def: { stroll: true, talk: () => G.S.lines([['من أهل البلد', Math.random() < .5 ? greet() : U.pick(HELLO)]]) }, look: looks[i], dir: U.irnd(0, 3), solid: false, walker: true, home: [x, y], timer: U.rnd(0, 3), speed: U.rnd(.3, .42), path: [], range: 0 });
      G.world.place(e, x, y); m.ents.push(e); m.walkers.push(e);
    }
  };
  function route(m, e) { // a stroll of 6–18 tiles along the street
    const from = new Map([[e.y * m.w + e.x, null]]), q = [[e.x, e.y, 0]], far = U.irnd(6, 18), order = shuffle([0, 1, 2, 3]); let ends = [];
    for (let i = 0; i < q.length; i++) {
      const [x, y, n] = q[i]; if (n === far) { ends.push(q[i]); continue; }
      for (const d of order) { const X = x + DIRS[d][0], Y = y + DIRS[d][1], k = Y * m.w + X; if (X < 0 || Y < 0 || X >= m.w || Y >= m.h || from.has(k) || !m.street.has(k) || m.solid[k]) continue; from.set(k, [y * m.w + x, d]); q.push([X, Y, n + 1]); }
    }
    if (!ends.length) ends = [q[q.length - 1]];
    const path = []; let k = (([x, y]) => y * m.w + x)(U.pick(ends));
    while (from.get(k)) { const [p, d] = from.get(k); path.unshift(d); k = p; }
    return path;
  }
  Lf.walker = function (e, dt, startMove) {
    const W = G.world, m = W.m, P = W.player;
    e.timer -= dt; if (e.timer > 0) return;
    if (!e.path.length) { if (Math.random() < .35) e.dir = U.irnd(0, 3); e.path = route(m, e); e.timer = e.path.length ? U.rnd(1, 4) : 5; return; }
    const d = e.path[0], x = e.x + DIRS[d][0], y = e.y + DIRS[d][1];
    const taken = W.blocked(x, y, e) || (P.moving && P.tx === x && P.ty === y) || m.walkers.some(o => o !== e && ((o.x === x && o.y === y) || (o.moving && o.tx === x && o.ty === y)));
    if (taken) { e.wait = (e.wait || 0) + 1; e.timer = .4; if (e.wait > 3) { e.wait = 0; e.path = []; } return; }
    e.wait = 0; e.path.shift(); startMove(e, d);
  };
  // the hero walks into a passer-by: they swap places
  Lf.giveWay = function (P, x, y, startMove) {
    const e = G.world.m.walkers && G.world.m.walkers.find(o => !o.moving && o.x === x && o.y === y); if (!e) return;
    const d = DIRS.findIndex(([a, b]) => x + a === P.x && y + b === P.y); if (d < 0) return;
    e.path = []; e.timer = U.rnd(.6, 1.5); startMove(e, d); e.dur = P.dur;
  };
})();
