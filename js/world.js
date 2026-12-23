'use strict';
// ============================================================
//  World — overworld engine
//  maps are built from G.maps[id].build(B) via a small builder API
// ============================================================
(function () {
  const T = G.T;
  const DIRS = [[0, 1], [0, -1], [-1, 0], [1, 0]]; // down, up, left, right
  const DNAME = { down: 0, up: 1, left: 2, right: 3, d: 0, u: 1, l: 2, r: 3 };
  G.DIRS = DIRS; G.DNAME = DNAME;

  const W = G.world = {
    m: null, player: null, cat: null, cam: { x: 0, y: 0 }, particles: [], clouds: [], birds: [], t: 0,
    walkT: 0.2, runT: 0.12, lockInput: false,
  };

  // ---------------------------------------------------------- map build
  const LEGEND = {
    '.': 'sand', ':': 'dune', ',': 'grass', '"': 'papyrus', ';': 'halfa', 'g': 'garden', 'u': 'dunegrass', 'y': 'shrub', 'a': 'alley',
    '=': 'road', 'h': 'roadh', 'v': 'roadv', 'z': 'zebra', 'l': 'rail', '_': 'sidewalk', 'o': 'cobble', 'p': 'pave', 'q': 'plaza',
    'm': 'mud', 's': 'salt', 'b': 'beach', 'w': 'water', 'S': 'sea', 'r': 'reef', 'd': 'deep', 'R': 'rock', 'X': 'granite',
    '#': 'wall', 'H': 'hiero', 'I': 'iwall', 'f': 'flowers', 'n': 'lawn', 'k': 'wood', 'c': 'carpet', 'B': 'bridge', 'M': 'mat',
    'e': 'stairs', 'F': 'floor', 'j': 'gravel', '%': 'hedge', '|': 'fence', 'K': 'railing', ' ': 'void', 'x': 'void',
  };
  function buildMap(id) {
    const def = G.maps[id];
    const w = def.w, h = def.h;
    const m = { id, def, w, h, tiles: new Array(w * h).fill(def.base || 'sand'), props: [], npcs: [], hots: [], warps: [], trigs: [], solid: new Uint8Array(w * h) };
    const inb = (x, y) => x >= 0 && y >= 0 && x < w && y < h;
    const B = {
      m,
      set(x, y, t) { if (inb(x, y)) m.tiles[y * w + x] = LEGEND[t] || t; },
      rect(x, y, ww, hh, t) { for (let j = 0; j < hh; j++) for (let i = 0; i < ww; i++) B.set(x + i, y + j, t); },
      frame(x, y, ww, hh, t) { for (let i = 0; i < ww; i++) { B.set(x + i, y, t); B.set(x + i, y + hh - 1, t); } for (let j = 0; j < hh; j++) { B.set(x, y + j, t); B.set(x + ww - 1, y + j, t); } },
      rows(x, y, arr) { arr.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== '?') B.set(x + i, y + j, row[i]); }); },
      circle(cx, cy, rad, t) { for (let j = -rad; j <= rad; j++) for (let i = -rad; i <= rad; i++) if (i * i + j * j <= rad * rad + rad * .6) B.set(cx + i, cy + j, t); },
      scatter(t, n, x, y, ww, hh, onlyOn, seed = 3) { const r = U.rng(seed); for (let k = 0; k < n; k++) { const xx = x + Math.floor(r() * ww), yy = y + Math.floor(r() * hh); if (!onlyOn || onlyOn.includes(B.get(xx, yy))) B.set(xx, yy, t); } },
      get(x, y) { return inb(x, y) ? m.tiles[y * w + x] : null; },
      prop(type, x, y, o = {}) { m.props.push({ type, x, y, o, p: G.props[type] }); return B; },
      props(type, list, o) { list.forEach(([x, y]) => B.prop(type, x, y, o)); return B; },
      npc(n) { m.npcs.push(n); return B; },
      warp(x, y, to, tx, ty, dir = 0, o = {}) { m.warps.push(Object.assign({ x, y, to, tx, ty, dir }, o)); return B; },
      hot(x, y, run, o = {}) { m.hots.push(Object.assign({ x, y, run }, o)); return B; },
      lore(x, y, id) { B.prop('plaque', x, y); B.hot(x, y, () => G.ui.lore(id)); return B; },
      trig(x, y, ww, hh, run, o = {}) { m.trigs.push(Object.assign({ x, y, w: ww, h: hh, run }, o)); return B; },
      shop(x, y, region) { B.hot(x, y, () => G.ui.shop(G.data.shops[region || def.region])); return B; },
    };
    def.build(B);
    return m;
  }

  function visible(o) { return !o.if || o.if(); }
  W.refresh = function () {
    const m = W.m; if (!m) return;
    m.solid.fill(0);
    for (let i = 0; i < m.tiles.length; i++) { const d = G.tiles[m.tiles[i]]; if (!d || d.solid) m.solid[i] = 1; }
    for (const pr of m.props) {
      pr.vis = visible(pr.o);
      if (!pr.vis || !pr.p) continue;
      const sol = pr.o.solid !== undefined ? pr.o.solid : pr.p.solid;
      if (sol) for (const [sx, sy, sw, sh] of sol) for (let j = 0; j < sh; j++) for (let i = 0; i < sw; i++) { const X = pr.x + sx + i, Y = pr.y + sy + j; if (X >= 0 && Y >= 0 && X < m.w && Y < m.h) m.solid[Y * m.w + X] = 1; }
    }
    for (const e of m.ents) e.hidden = e.def ? !visible(e.def) : false;
    if (W.player) W.player.hidden = false;
  };
  W.tileAt = (x, y) => (x < 0 || y < 0 || x >= W.m.w || y >= W.m.h) ? null : W.m.tiles[y * W.m.w + x];
  W.blocked = function (x, y, ignore) {
    const m = W.m;
    if (x < 0 || y < 0 || x >= m.w || y >= m.h) return true;
    if (m.solid[y * m.w + x]) return true;
    for (const e of m.ents) if (e !== ignore && !e.hidden && e.solid && ((e.x === x && e.y === y) || (e.moving && e.tx === x && e.ty === y))) return true;
    return false;
  };

  // ---------------------------------------------------------- render layers
  function prerender(m) {
    const w = m.w * T, h = m.h * T;
    const nbFn = (tx, ty) => (dx, dy) => W.tileAt(tx + dx, ty + dy);
    const layers = [];
    const [c0, x0] = U.canvas(w, h);
    const anim = [];
    for (let ty = 0; ty < m.h; ty++) for (let tx = 0; tx < m.w; tx++) {
      const k = m.tiles[ty * m.w + tx], d = G.tiles[k] || G.tiles.void;
      d.draw(x0, tx * T, ty * T, tx, ty, nbFn(tx, ty), 0);
      if (d.anim) anim.push([tx, ty, d]);
      if (d.tall) d.over(x0, tx * T, ty * T, tx, ty, 0);
    }
    layers.push(c0);
    if (anim.length) for (let f = 1; f < 4; f++) {
      const [c, x] = U.canvas(w, h); x.drawImage(c0, 0, 0);
      for (const [tx, ty, d] of anim) d.draw(x, tx * T, ty * T, tx, ty, nbFn(tx, ty), f);
      layers.push(c);
    }
    for (const c of layers) decorate(c.getContext('2d'), m);
    m.layers = layers;
    m.tallTiles = new Set();
    for (let i = 0; i < m.tiles.length; i++) if (G.tiles[m.tiles[i]] && G.tiles[m.tiles[i]].tall) m.tallTiles.add(i);
  }
  // painterly pass over the ground: big soft light/shade patches break up tiling,
  // and ambient occlusion darkens the ground where it meets walls and buildings
  function decorate(x, m) {
    const w = m.w * T, h = m.h * T, rnd = U.rng(m.id.length * 977 + m.w * 31 + m.h);
    if (!m.def.dark) {
      x.save(); x.globalCompositeOperation = 'soft-light';
      const n = Math.floor(m.w * m.h / 9);
      for (let i = 0; i < n; i++) {
        const px = rnd() * w, py = rnd() * h, r = 20 + rnd() * 56, light = rnd() > .5;
        const g = x.createRadialGradient(px, py, 0, px, py, r);
        g.addColorStop(0, light ? 'rgba(255,245,215,.22)' : 'rgba(30,15,50,.22)'); g.addColorStop(1, 'rgba(0,0,0,0)');
        x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2);
      }
      x.restore();
    }
    // water depth: turquoise shallows along the shore, deep blue in the channel, soft specular streaks
    const isW = (tx, ty) => tx >= 0 && ty >= 0 && tx < m.w && ty < m.h && G.isWater(m.tiles[ty * m.w + tx]) && m.tiles[ty * m.w + tx] !== 'bridge';
    x.save(); x.beginPath(); let any = false;
    for (let ty = 0; ty < m.h; ty++) for (let tx = 0; tx < m.w; tx++) if (isW(tx, ty)) { x.rect(tx * T, ty * T, T, T); any = true; }
    if (any) {
      x.clip();
      for (let ty = 0; ty < m.h; ty++) for (let tx = 0; tx < m.w; tx++) {
        if (!isW(tx, ty)) continue;
        let d = 9; for (let r = 1; r <= 1 && d === 9; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const X2 = tx + i, Y2 = ty + j; if (X2 >= 0 && Y2 >= 0 && X2 < m.w && Y2 < m.h && !isW(X2, Y2)) d = Math.min(d, r); }
        const cx2 = tx * T + 8, cy2 = ty * T + 8;
        if (d === 1) { const g = x.createRadialGradient(cx2, cy2, 0, cx2, cy2, 20); g.addColorStop(0, 'rgba(140,235,225,.20)'); g.addColorStop(1, 'rgba(140,235,225,0)'); x.fillStyle = g; x.fillRect(cx2 - 20, cy2 - 20, 40, 40); }
      }
      const rr2 = U.rng(7);
      for (let i = 0; i < m.w * m.h / 14; i++) { const sx3 = rr2() * w, sy3 = rr2() * h, L2 = 6 + rr2() * 14; x.fillStyle = 'rgba(255,255,255,.10)'; x.fillRect(sx3, sy3, L2, 1); }
    }
    x.restore();
    const solidTile = (tx, ty) => { const k = m.tiles[ty * m.w + tx], d = G.tiles[k]; return !d || (d.solid && !d.water); };
    const band = (bx, by, bw, bh, dir, a) => {
      const g = dir === 'down' ? x.createLinearGradient(0, by, 0, by + bh) : dir === 'left' ? x.createLinearGradient(bx + bw, 0, bx, 0) : x.createLinearGradient(bx, 0, bx + bw, 0);
      g.addColorStop(0, `rgba(25,10,35,${a})`); g.addColorStop(1, 'rgba(25,10,35,0)');
      x.fillStyle = g; x.fillRect(bx, by, bw, bh);
    };
    for (let ty = 0; ty < m.h - 1; ty++) for (let tx = 0; tx < m.w; tx++) {
      if (solidTile(tx, ty) && !solidTile(tx, ty + 1)) band(tx * T, (ty + 1) * T, T, 7, 'down', .38);
    }
    for (const pr of m.props) {
      const p = pr.p; if (!p || p.sky || p.flat) continue;
      const sol = pr.o.solid !== undefined ? pr.o.solid : p.solid; if (!sol) continue;
      let x0 = 1e9, x1 = -1e9;
      for (const [sx2, , sw] of sol) { x0 = Math.min(x0, sx2); x1 = Math.max(x1, sx2 + sw); }
      const cxp = (pr.x + (x0 + x1) / 2) * T, by = (pr.y + p.h) * T - 2, rx = (x1 - x0) * T / 2 + 5;
      x.save(); x.translate(cxp, by); x.scale(1, 6 / rx);
      const g = x.createRadialGradient(0, 0, rx * .3, 0, 0, rx);
      g.addColorStop(0, 'rgba(25,10,35,.34)'); g.addColorStop(1, 'rgba(25,10,35,0)');
      x.fillStyle = g; x.fillRect(-rx, -rx, rx * 2, rx * 2); x.restore();
    }
  }
  const propCache = new Map();
  function propFrames(pr) {
    const key = pr.type + JSON.stringify(pr.o, (k, v) => typeof v === 'function' ? undefined : v);
    if (propCache.has(key)) return propCache.get(key);
    const p = pr.p, frames = [];
    // repainted props (js/art_build.js) carry DN pixels per unit and a margin for domes, flags and crescents; lw, lh, px, py are game units
    const hd = p.hd, D = hd ? 3 : 1, px = hd ? p.mx || 4 : 0, py = hd ? 14 : 0;
    for (let f = 0; f < (p.frames || 1); f++) {
      const [c, x] = U.canvas((p.w * T + px * 2) * D, (p.h * T + py) * D);
      if (hd) { x.setTransform(D, 0, 0, D, px * D, py * D); if (!f) x.wins = []; }
      p.draw.call(p, x, f, pr.o); if (hd) U.outline(c, '#2a1626', 110, { shade: false });
      if (x.wins && x.wins.length) { // windows that light up after dark
        const [g, y] = U.canvas(c.width, c.height); y.setTransform(D, 0, 0, D, px * D, py * D);
        x.wins.forEach(([a, b, w, h], i) => { if (x.wins.length > 5 && U.hash(i, pr.o.seed || 1, 5) > .68) return; const big = w >= 8 || h >= 11, q = y.createLinearGradient(0, b, 0, b + h); // big openings glow from the floor up and keep what is inside visible
          q.addColorStop(0, big ? 'rgba(255,190,100,.16)' : '#ffe9a8'); q.addColorStop(1, big ? 'rgba(255,196,104,.66)' : '#ffb04d'); y.fillStyle = q; y.fillRect(a, b, w, h);
          if (w > 3 && !big) { y.fillStyle = 'rgba(120,60,30,.55)'; y.fillRect(a + w / 2 - .25, b, .5, h); } });
        frames.glow = g;
      }
      c.lw = p.w * T + px * 2; c.lh = p.h * T + py; c.px = px; c.py = py; frames.push(c);
    }
    if (!p.sky && !p.flat) frames.sil = G.art.silhouette(frames[0]);
    propCache.set(key, frames);
    return frames;
  }

  // ---------------------------------------------------------- entities
  function makeEnt(o) {
    return Object.assign({ x: 0, y: 0, px: 0, py: 0, dir: 0, moving: false, mt: 0, dur: W.walkT, fx: 0, fy: 0, tx: 0, ty: 0, frame: 0, step: 0, solid: true, hidden: false, emote: null }, o);
  }
  W.place = function (e, x, y) { e.x = x; e.y = y; e.px = x * T; e.py = y * T; e.moving = false; };

  W.load = function (id, x, y, dir = 0, opts = {}) {
    const m = buildMap(id);
    if (propCache.size > 40) propCache.clear(); // keeps memory low on phones
    W.m = m; m.ents = [];
    prerender(m);
    for (const pr of m.props) if (pr.p) pr.frames = propFrames(pr); else console.warn('missing prop', pr.type);
    const P = W.player = makeEnt({ id: 'player', isPlayer: true, look: G.heroLook() });
    W.place(P, x, y); P.dir = dir;
    m.ents.push(P);
    G.life.reset();
    for (const n of m.npcs) {
      const e = makeEnt({ id: n.id, def: n, look: n.look, sprite: n.sprite, dir: n.dir || 0, home: [n.x, n.y], move: n.move || 'static', timer: U.rnd(1, 3), range: n.range || 4 });
      if (n.solid === false) e.solid = false;
      W.place(e, n.x, n.y); m.ents.push(e);
    }
    W.refresh();
    G.life.populate(m, makeEnt);
    // follower cat
    W.cat = null;
    if (!m.def.noCat) W.spawnCat();
    W.refresh();
    W.particles = []; W.clouds = []; W.birds = [];
    if (m.def.clouds) for (let i = 0; i < 3; i++) W.clouds.push({ x: U.rnd(0, m.w * T), y: U.rnd(0, m.h * T), r: U.rnd(36, 60), s: U.rnd(4, 9) });
    W.snapCam();
    G.state.map = id; G.state.x = x; G.state.y = y; G.state.dir = dir;
    if (m.def.music) G.audio.play(m.def.music);
    if (!opts.silent) G.ui.banner(m.def.name, m.def.sub);
    W.encCooldown = 3;
    if (m.def.onEnter) setTimeout(() => { if (W.m === m) G.run(m.def.onEnter); }, 60);
  };
  W.spawnCat = function () {
    const m = W.m, P = W.player;
    if (W.cat || !G.flag('cat')) return;
    const c = W.cat = makeEnt({ id: 'cat', isCat: true, solid: false, dir: P.dir });
    let placed = false;
    for (const [dx, dy] of [DIRS[P.dir].map(v => -v), [1, 0], [-1, 0], [0, 1], [0, -1]]) { if (!W.blocked(P.x + dx, P.y + dy)) { W.place(c, P.x + dx, P.y + dy); placed = true; break; } }
    if (!placed) W.place(c, P.x, P.y);
    m.ents.push(c); W.lightCat();
  };
  // in Bastet's form Meshmesh lights up dark places
  W.lightCat = () => { if (W.cat) W.cat.def = { ...(W.cat.def || {}), glow: G.catStage() === 2 ? 34 : 0 }; };
  W.ent = function (who) {
    if (!who || who === 'player') return W.player;
    if (typeof who === 'object') return who;
    if (who === 'cat') return W.cat;
    return W.m.ents.find(e => e.id === who);
  };

  // ---------------------------------------------------------- movement
  function startMove(e, dir, run) {
    e.dir = dir; e.run = !!run;
    if (!e.sprite) G.life.step(e, run);
    const [dx, dy] = DIRS[dir];
    e.fx = e.x; e.fy = e.y; e.tx = e.x + dx; e.ty = e.y + dy;
    e.moving = true; e.mt = e.over || 0; e.over = 0; e.dur = run ? W.runT : (e.speed || W.walkT);
    e.step = (e.step + 1) % 4;
  }
  function finishMove(e) {
    e.x = e.tx; e.y = e.ty; e.px = e.x * T; e.py = e.y * T; e.moving = false;
  }
  function updateEnt(e, dt) {
    e.over = 0;
    if (!e.moving) return false;
    e.mt += dt;
    const k = Math.min(1, e.mt / e.dur);
    e.px = (e.fx + (e.tx - e.fx) * k) * T; e.py = (e.fy + (e.ty - e.fy) * k) * T;
    const o = e.step % 2; // half step, full stride, half step, feet together
    e.frame = k > .72 ? 0 : k < .16 || k > .54 ? (o ? 7 : 8) : e.run ? (o ? 10 : 11) : (o ? 1 : 2);
    if (k >= 1) { e.over = Math.min(.03, e.mt - e.dur); finishMove(e); return true; } // time left over goes into the next step: no hitch between tiles
    return false;
  }
  // scripted walk: path like 'uuurr' or array of dirs; returns promise
  W.walk = function (who, path, opts = {}) {
    const e = W.ent(who);
    const seq = typeof path === 'string' ? path.split('').map(ch => DNAME[ch]) : path;
    return new Promise(res => {
      let i = 0;
      const next = () => {
        if (i >= seq.length) { e.onArrive = null; return res(); }
        const d = seq[i++];
        if (opts.force || !W.blocked(e.x + DIRS[d][0], e.y + DIRS[d][1], e)) {
          if (e.isPlayer) moveCatBehind();
          startMove(e, d, opts.run); e.onArrive = next;
        } else { e.dir = d; setTimeout(next, 120); }
      };
      next();
    });
  };
  W.face = function (who, d) { const e = W.ent(who); if (e) e.dir = typeof d === 'string' ? DNAME[d] : d; };
  W.faceTo = function (a, b) {
    const A = W.ent(a), Bb = W.ent(b); const dx = Bb.x - A.x, dy = Bb.y - A.y;
    A.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 2 : 3) : (dy < 0 ? 1 : 0);
  };
  W.emote = function (who, kind, ms = 800) { const e = W.ent(who); if (!e) return U.wait(0); e.emote = { kind, t: 0 }; return U.wait(ms).then(() => { e.emote = null; }); };

  function moveCatBehind() {
    const c = W.cat, P = W.player; if (!c) return;
    if (c.moving) finishMove(c);
    if (c.x === P.x && c.y === P.y) return;
    const dx = P.x - c.x, dy = P.y - c.y;
    if (Math.abs(dx) + Math.abs(dy) === 1) startMove(c, dx < 0 ? 2 : dx > 0 ? 3 : dy < 0 ? 1 : 0, false), c.dur = P.dur || W.walkT;
    else W.place(c, P.x, P.y);
  }

  // ---------------------------------------------------------- interaction helpers
  function warpAt(x, y) { return W.m.warps.find(w => w.x === x && w.y === y && visible(w)); }
  function hotAt(x, y) { return W.m.hots.find(h => h.x === x && h.y === y && visible(h)); }
  async function doWarp(w) {
    if (w.locked && w.locked()) { if (w.lockedMsg) await G.run(w.lockedMsg); return; }
    G.busy++;
    G.audio.sfx('door');
    await G.fadeTo(1, 220);
    W.load(w.to, w.tx, w.ty, w.dir, { silent: W.m.def.region === G.maps[w.to].region && !w.banner });
    await G.fadeTo(0, 260);
    G.busy--;
  }
  W.warpTo = async function (to, x, y, dir = 0, opts = {}) {
    G.busy++;
    await G.fadeTo(1, opts.ms || 300, opts.color || '#000');
    W.load(to, x, y, dir, opts);
    await G.fadeTo(0, opts.ms || 300, opts.color || '#000');
    G.busy--;
  };
  async function interact() {
    const P = W.player, [dx, dy] = DIRS[P.dir];
    const tx = P.x + dx, ty = P.y + dy;
    const e = W.m.ents.find(n => !n.hidden && !n.isPlayer && n.x === tx && n.y === ty && !n.moving && !n.walker);
    if (!e || e.isCat) { // a passer-by on the move stops for a word
      const w = (m => m.walkers && m.walkers.find(n => (n.x === tx && n.y === ty) || (n.moving && n.tx === tx && n.ty === ty)))(W.m);
      if (w) { await G.run(async () => { while (w.moving) await U.wait(30); W.faceTo(P, w); W.faceTo(w, P); await w.def.talk(); w.timer = 1.2; }); return; }
    }
    if (e && e.isCat) { await G.run('catTalk'); return; }
    if (e && e.def) {
      const d = e.def;
      if (!d.noFace) W.faceTo(e, P);
      if (d.trainer && !G.flag(d.trainer.flag)) { await G.run(() => trainerBattle(e)); return; }
      if (d.talk) await G.run(d.talk, e);
      return;
    }
    // reach over counters
    const h = hotAt(tx, ty) || (W.tileAt(tx, ty) && W.m.solid[ty * W.m.w + tx] && hotAt(tx + dx, ty + dy));
    if (h && (h.face === undefined || h.face === P.dir)) { await G.run(h.run); return; }
    const wp = warpAt(tx, ty);
    if (wp && W.m.solid[ty * W.m.w + tx]) await doWarp(wp);
  }

  // ---------------------------------------------------------- trainers
  async function trainerBattle(e) {
    const t = e.def.trainer;
    G.audio.play(t.music || 'battle');
    if (t.before) await G.S.lines(t.before, e);
    const res = await G.S.battle({ foes: t.team, trainer: { name: t.name || e.def.name, look: e.look, money: t.money || 80 }, bg: t.bg, music: t.bossMusic ? 'boss' : 'battle' });
    if (res === 'win') {
      G.flag(t.flag, true);
      if (t.after) await G.S.lines(t.after, e);
      if (t.onWin) await G.run(t.onWin, e);
      // beaten rivals who step aside must really leave, or they keep blocking the way
      if (W.m && W.m.ents.includes(e) && !e.hidden && !visible(e.def)) {
        await G.fadeTo(1, 250); W.refresh(); await G.fadeTo(0, 250);
      } else W.refresh();
    }
    if (W.m && W.m.def.music) G.audio.play(W.m.def.music);
  }
  function checkTrainers() {
    const P = W.player;
    for (const e of W.m.ents) {
      if (e.hidden || !e.def || !e.def.trainer || G.flag(e.def.trainer.flag) || e.moving) continue;
      if (e.def.trainer.noSight) continue;
      const [dx, dy] = DIRS[e.dir];
      for (let i = 1; i <= e.range; i++) {
        const x = e.x + dx * i, y = e.y + dy * i;
        if (x === P.x && y === P.y) { G.run(() => spotted(e, i)); return true; }
        if (W.blocked(x, y, P)) break;
      }
    }
    return false;
  }
  async function spotted(e, dist) {
    G.audio.sfx('alert');
    await W.emote(e, '!', 700);
    const [dx, dy] = DIRS[e.dir];
    const path = []; for (let i = 1; i < dist; i++) path.push(e.dir);
    await W.walk(e, path);
    W.faceTo('player', e);
    await trainerBattle(e);
  }

  // ---------------------------------------------------------- arrival logic
  async function onPlayerArrive() {
    const P = W.player;
    G.state.x = P.x; G.state.y = P.y; G.state.dir = P.dir; G.state.steps++;
    if (G.state.repel > 0) { G.state.repel--; if (G.state.repel === 0) G.ui.toast('الخرزة الزرقا خلص مفعولها'); }
    const wp = warpAt(P.x, P.y);
    if (wp) { await doWarp(wp); return; }
    for (const t of W.m.trigs) if (visible(t) && P.x >= t.x && P.y >= t.y && P.x < t.x + t.w && P.y < t.y + t.h && !(t.once && G.flag(t.once))) {
      if (t.once) G.flag(t.once, true);
      await G.run(t.run); return;
    }
    if (checkTrainers()) return;
    // random encounter
    const idx = P.y * W.m.w + P.x;
    const enc = W.m.def.enc;
    if (enc && W.encCooldown <= 0) {
      const tall = W.m.tallTiles.has(idx), all = W.m.def.encAll && !W.m.solid[idx];
      const rate = tall ? 0.11 : all ? 0.045 : 0;
      if (rate && Math.random() < rate) {
        const E = G.data.encounters[enc];
        let tot = 0; for (const [, w] of E.list) tot += w;
        let r = Math.random() * tot, id = E.list[0][0];
        for (const [k, w] of E.list) { r -= w; if (r <= 0) { id = k; break; } }
        const lv = U.irnd(E.lv[0], E.lv[1]);
        if (G.state.repel > 0 && lv < G.state.lvl) return;
        W.encCooldown = 4;
        await G.run(async () => {
          const res = await G.S.battle({ foes: [[id, lv]], wild: true });
          if (W.m.def.music) G.audio.play(W.m.def.music);
          return res;
        });
      }
    }
    if (W.encCooldown > 0) W.encCooldown--;
  }

  // ---------------------------------------------------------- update
  let bumpT = 0;
  W.update = function (dt) {
    W.t += dt;
    const m = W.m; if (!m) return;
    if (!G.busy) G.life.tick(dt);
    const P = W.player, I = G.input;
    bumpT -= dt;
    // player
    if (updateEnt(P, dt)) {
      if (P.onArrive) P.onArrive();
      else if (!G.busy) { onPlayerArrive(); }
    }
    if (!P.moving && !G.busy && !G.ui.active()) {
      if (W.cat && G.fx.fade <= 0 && G.catReady()) { P.moving = false; G.run('catEvolve'); return; }
      if (I.pressed('start')) { G.audio.sfx('select'); G.run(() => G.ui.pause()); }
      else if (I.pressed('a')) { interact(); }
      else {
        const dn = I.dir();
        if (dn) {
          const d = DNAME[dn];
          const tapped = performance.now() - I.since(dn) < 90 && P.dir !== d;
          if (tapped) P.dir = d;
          else {
            const [dx, dy] = DIRS[d];
            const tx = P.x + dx, ty = P.y + dy;
            const wp = warpAt(tx, ty);
            if (wp && W.m.solid[ty * m.w + tx]) { P.dir = d; doWarp(wp); }
            else if (!W.blocked(tx, ty, P)) {
              moveCatBehind();
              startMove(P, d, I.held('b')); G.life.giveWay(P, tx, ty, startMove);
              if (W.cat) W.cat.dur = P.dur;
              if (m.tallTiles.has(ty * m.w + tx)) { G.audio.sfx('grass'); W.puff(tx * T + 8, ty * T + 14, 'leaf'); }
            } else {
              P.dir = d;
              if (bumpT <= 0) { G.audio.sfx('bump'); bumpT = 0.35; }
            }
          }
        }
      }
    }
    // npcs
    for (const e of m.ents) {
      if (e === P) continue;
      if (updateEnt(e, dt) && e.onArrive) e.onArrive();
      if (e.isCat || e.hidden || e.moving || G.busy) continue;
      if (e.walker) { G.life.walker(e, dt, startMove); continue; }
      e.timer -= dt;
      if (e.timer <= 0) {
        e.timer = U.rnd(1.5, 4);
        if (e.move === 'wander') {
          const d = U.irnd(0, 3), [dx, dy] = DIRS[d];
          const nx = e.x + dx, ny = e.y + dy;
          if (Math.abs(nx - e.home[0]) <= 2 && Math.abs(ny - e.home[1]) <= 2 && !W.blocked(nx, ny, e) && !(P.x === nx && P.y === ny)) { e.speed = 0.3; startMove(e, d); }
          else e.dir = d;
        } else if (e.move === 'look') e.dir = U.irnd(0, 3);
      }
    }
    if (!G.busy && !P.moving && W._checkT === undefined) { }
    updateFx(dt);
    W.updateCam(dt);
  };

  // ---------------------------------------------------------- camera
  W.snapCam = function () { W.updateCam(1, true); };
  W.updateCam = function (dt, snap) {
    const m = W.m, P = W.player;
    let tx = P.px + 8 - G.W / 2, ty = P.py + 8 - (G.H - G.inset) / 2; // the hero stays centred above the floating controls
    const mw = m.w * T, mh = m.h * T;
    tx = mw <= G.W ? (mw - G.W) / 2 : U.clamp(tx, 0, mw - G.W);
    const vh = G.H - G.inset; ty = mh <= vh ? (mh - vh) / 2 : U.clamp(ty, 0, mh - vh);
    W.cam.x = tx; W.cam.y = ty;
  };

  // ---------------------------------------------------------- fx & ambience
  W.puff = function (x, y, kind) {
    const n = kind === 'leaf' ? 3 : 2;
    for (let i = 0; i < n; i++) W.particles.push({ x: x + U.rnd(-3, 3), y, vx: U.rnd(-12, 12), vy: U.rnd(-20, -6), life: .5, max: .5, kind });
  };
  function updateFx(dt) {
    const m = W.m, def = m.def, cam = W.cam;
    const dark = G.life.sky(def) ? G.life.grade(def, GRADE[def.light]).dark : 0;
    const amb = def.ambient === 'fireflies' && dark < .6 ? 'dust' : def.ambient;
    if (amb && W.particles.length < 70 && Math.random() < dt * (amb === 'sand' ? 40 : 14)) {
      const x = cam.x + U.rnd(-20, G.W + 20), y = cam.y + U.rnd(-10, G.H + 10);
      if (amb === 'dust') W.particles.push({ x, y, vx: U.rnd(-3, 3), vy: U.rnd(-4, -1), life: 4, max: 4, kind: 'mote' });
      if (amb === 'sand') W.particles.push({ x: cam.x - 10, y, vx: U.rnd(60, 110), vy: U.rnd(-4, 6), life: 4, max: 4, kind: 'sand' });
      if (amb === 'sea') W.particles.push({ x, y, vx: U.rnd(-2, 2), vy: U.rnd(-3, -1), life: 2.5, max: 2.5, kind: 'spark' });
      if (amb === 'fireflies') W.particles.push({ x, y, vx: U.rnd(-6, 6), vy: U.rnd(-6, 6), life: 5, max: 5, kind: 'fly', ph: U.rnd(0, 6) });
      if (amb === 'embers') W.particles.push({ x, y: cam.y + G.H + 4, vx: U.rnd(-3, 3), vy: U.rnd(-14, -6), life: 6, max: 6, kind: 'ember' });
      if (amb === 'eclipse') W.particles.push({ x, y: cam.y + G.H + 4, vx: U.rnd(-5, 5), vy: U.rnd(-22, -10), life: 6, max: 6, kind: 'wisp' });
      if (amb === 'snow') W.particles.push({ x, y: cam.y - 4, vx: U.rnd(-5, 5), vy: U.rnd(8, 16), life: 8, max: 8, kind: 'mote' });
    }
    for (const p of W.particles) {
      p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.kind === 'leaf' || p.kind === 'dust' || p.kind === 'dustS') p.vy += 50 * dt;
      if (p.kind === 'drop') p.vy += 210 * dt;
      if (p.kind === 'orb') { p.vx += (p.tx - p.x) * dt * 6; p.vy += (p.ty - p.y) * dt * 6; p.vx *= .96; p.vy *= .96; }
      if (p.kind === 'fly') { p.vx += Math.sin(W.t * 2 + p.ph) * 10 * dt; p.vy += Math.cos(W.t * 1.7 + p.ph) * 10 * dt; }
    }
    W.particles = W.particles.filter(p => p.life > 0);
    for (const c of W.clouds) { c.x += c.s * dt; if (c.x - c.r > m.w * T) { c.x = -c.r; c.y = U.rnd(0, m.h * T); } }
    if (def.birds && dark < .7 && Math.random() < dt * .05 && W.birds.length < 2) {
      const y = cam.y + U.rnd(10, G.H * .6), n = U.irnd(3, 6), list = [];
      for (let i = 0; i < n; i++) list.push({ dx: -i * 7, dy: (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 4 });
      W.birds.push({ x: cam.x - 20, y, vx: U.rnd(28, 40), list, ph: 0 });
    }
    for (const b of W.birds) { b.x += b.vx * dt; b.ph += dt * 8; }
    W.birds = W.birds.filter(b => b.x < cam.x + G.W + 80);
  }

  // ---------------------------------------------------------- draw (HD-2D pipeline)
  // per-mood colour grade: warm key light from the top, cool fill at the bottom,
  // vignette strength, sun-ray strength and cast-shadow opacity
  const GRADE = {
    day: { top: 'rgba(255,240,200,.16)', bot: 'rgba(50,90,170,.12)', vig: .30, rays: .07, shadow: .30 },
    warm: { top: 'rgba(255,205,130,.22)', bot: 'rgba(110,50,90,.16)', vig: .36, rays: .09, shadow: .32 },
    sea: { top: 'rgba(225,245,255,.22)', bot: 'rgba(20,70,150,.16)', vig: .30, rays: .07, shadow: .28 },
    dusk: { top: 'rgba(255,150,110,.20)', bot: 'rgba(50,20,110,.34)', vig: .48, rays: 0, shadow: .20, tint: 'rgba(110,60,150,.16)' },
    night: { top: 'rgba(80,90,200,.10)', bot: 'rgba(10,10,50,.40)', vig: .55, rays: 0, shadow: .12, tint: 'rgba(20,20,80,.35)' },
    eclipse: { top: 'rgba(170,60,210,.18)', bot: 'rgba(15,0,35,.42)', vig: .58, rays: 0, shadow: .14, tint: 'rgba(50,10,80,.32)' },
  };
  const buf = {}; // reusable screen-sized buffers
  function getBuf(name, w, h) {
    let b = buf[name];
    if (!b || b.c.width !== w || b.c.height !== h) { const [c, x] = U.canvas(w, h); b = buf[name] = { c, x }; }
    return b;
  }
  const silCache = new WeakMap();
  G.art.silhouette = function (src) {
    let s = silCache.get(src); if (s) return s;
    const [c, x] = U.canvas(src.width, src.height);
    x.drawImage(src, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#1a0c2a'; x.fillRect(0, 0, c.width, c.height);
    silCache.set(src, c); return c;
  };
  let SK = .42; const SY = .2; // SK follows the sun through the day · shadow shear: sun top-left (STYLE.md) → shadows fall down-right
  function castShadow(sx, img, x0, baseY, hPx, R, w) {
    sx.setTransform(R, 0, -SK * R, -SY * R, (x0 + SK * hPx) * R, (baseY + SY * hPx) * R);
    sx.drawImage(img, 0, 0, w || img.width, hPx);
  }

  W.draw = function (ctx) {
    const m = W.m; if (!m) return;
    const R = G.R, cam = W.cam;
    const cx = Math.round(cam.x * R) / R, cy = Math.round(cam.y * R) / R;
    const def = m.def, gr = def.dark ? null : G.life.grade(def, GRADE[def.light] || GRADE.day);
    SK = gr && gr.sk !== undefined ? gr.sk : .42;
    ctx.fillStyle = def.bg || '#07040d'; ctx.fillRect(0, 0, G.W, G.H);
    const lt = W.t * 2.4, li = Math.floor(lt);
    ctx.drawImage(m.layers[li % m.layers.length], -cx, -cy);
    if (m.layers.length > 1 && G.quality > 0) { ctx.globalAlpha = lt - li; ctx.drawImage(m.layers[(li + 1) % m.layers.length], -cx, -cy); ctx.globalAlpha = 1; } // water flows from one frame into the next
    G.life.water(ctx, m, cx, cy, gr);
    G.life.ground(ctx, cx, cy);
    const t = W.t;
    // gather drawables
    const list = [];
    for (const pr of m.props) {
      if (!pr.vis || !pr.frames) continue;
      const p = pr.p, X = pr.x * T - cx, Y = pr.y * T - cy, hp = p.h * T;
      if (X > G.W + hp * Math.max(0, -SK) || Y > G.H + hp * SY || X + p.w * T + hp * Math.max(0, SK) < 0 || X + hp * Math.min(0, SK) > G.W || Y + hp < 0) continue;
      list.push({ y: p.sky ? 1e9 : (pr.y + p.h) * T - 1 + (pr.o.z || 0), kind: 'prop', pr, X, Y });
    }
    for (const e of m.ents) if (!e.hidden) list.push({ y: e.py + T - (e.isCat ? .5 : 0), kind: 'ent', e });
    list.sort((a, b) => a.y - b.y);
    // ---- cast shadows (one buffer so overlaps don't double-darken)
    if (gr && gr.shadow) {
      const sb = getBuf('shadow', G.W * R, G.H * R), sx = sb.x;
      sx.setTransform(1, 0, 0, 1, 0, 0); sx.clearRect(0, 0, sb.c.width, sb.c.height);
      sx.imageSmoothingEnabled = false;
      for (const d of list) {
        if (d.kind === 'prop') {
          const fr = d.pr.frames; if (!fr.sil) continue;
          const p = d.pr.p, hp = p.h * T;
          const im = fr[0], k = im.lh || hp; castShadow(sx, fr.sil, d.X - (im.px || 0), d.Y + hp, k, R, im.lw);
        } else {
          const e = d.e; if (!e.look || e.isCat) continue;
          const img = G.art.person(e.look, e.dir, e.frame);
          castShadow(sx, G.art.silhouette(img), e.px - cx - .5, e.py - cy + 15, img.lh, R, img.lw);
        }
      }
      // drifting cloud shadows
      sx.setTransform(R, 0, 0, R, 0, 0);
      sx.fillStyle = 'rgba(26,12,42,.35)';
      for (const c of W.clouds) { sx.beginPath(); sx.ellipse(c.x - cx, c.y - cy, c.r, c.r * .5, 0, 0, 7); sx.ellipse(c.x - cx + c.r * .6, c.y - cy + 6, c.r * .6, c.r * .4, 0, 0, 7); sx.fill(); }
      ctx.save(); ctx.globalAlpha = gr.shadow; ctx.imageSmoothingEnabled = true;
      ctx.drawImage(sb.c, 0, 0, G.W, G.H); ctx.restore();
    }
    // ---- sprites & props
    for (const d of list) {
      if (d.kind === 'prop') {
        const fr = d.pr.frames, i = fr.length > 1 ? Math.floor(t * (d.pr.p.fps || 3) + d.pr.x * .7) % fr.length : 0;
        let y = d.Y;
        if (d.pr.p.sky) y += Math.sin(t * .6 + d.pr.x) * 3;
        if (!G.life.sway(ctx, d.pr, d.X, y)) { const im = fr[i]; if (im.lw) ctx.drawImage(im, d.X - im.px, y - im.py, im.lw, im.lh); else ctx.drawImage(im, d.X, y); }
        if (fr.glow && gr && gr.dark > .25) { ctx.globalAlpha = U.clamp((gr.dark - .25) / .4, 0, 1); ctx.drawImage(fr.glow, d.X - fr[0].px, y - fr[0].py, fr[0].lw, fr[0].lh); ctx.globalAlpha = 1; }
      } else drawEnt(ctx, d.e, cx, cy);
    }
    // tall-grass overlays above standing entities
    for (const e of m.ents) {
      if (e.hidden) continue;
      const ex = Math.round(e.px / T), ey = Math.round(e.py / T), idx = ey * m.w + ex;
      if (m.tallTiles.has(idx)) { const td = G.tiles[m.tiles[idx]]; ctx.save(); ctx.beginPath(); ctx.rect(ex * T - cx - 2, ey * T - cy + 7, T + 4, 12); ctx.clip(); td.over(ctx, ex * T - cx, ey * T - cy, ex, ey, t); ctx.restore(); }
    }
    // particles (smooth, glowing)
    for (const p of W.particles) {
      const a = Math.min(1, p.life / p.max * 2), X = p.x - cx, Y = p.y - cy;
      ctx.globalAlpha = a;
      if (p.kind === 'leaf') { ctx.fillStyle = '#7cc35a'; ctx.fillRect(X, Y, 2, 1); }
      else if (p.kind === 'dust') { ctx.fillStyle = 'rgba(230,210,170,.7)'; ctx.beginPath(); ctx.arc(X, Y, 1.3, 0, 7); ctx.fill(); }
      else if (p.kind === 'dustS') { ctx.fillStyle = 'rgba(230,210,170,.5)'; ctx.beginPath(); ctx.arc(X, Y, .8, 0, 7); ctx.fill(); }
      else if (p.kind === 'drop') { ctx.fillStyle = '#d8f3ff'; ctx.fillRect(X, Y, 1.2, 1.6); }
      else if (p.kind === 'ripple') { const q = 1 - p.life / p.max; ctx.strokeStyle = `rgba(225,247,255,${.8 * (1 - q)})`; ctx.lineWidth = .7; ctx.beginPath(); ctx.ellipse(X, Y, 2 + q * 7, 1 + q * 3, 0, 0, 7); ctx.stroke(); }
      else if (p.kind === 'mote') { glowDot(ctx, X, Y, .8, '255,241,196', a * .7); }
      else if (p.kind === 'sand') { ctx.fillStyle = 'rgba(240,205,150,.55)'; ctx.fillRect(X, Y, 5, .6); }
      else if (p.kind === 'spark') { glowDot(ctx, X, Y, .9 + Math.sin(t * 9 + p.x) * .5, '255,255,255', a); }
      else if (p.kind === 'fly') { glowDot(ctx, X, Y, 1.6, '220,255,120', a * (0.4 + 0.6 * Math.sin(t * 6 + p.ph))); }
      else if (p.kind === 'ember') { glowDot(ctx, X, Y, 1.4, '255,170,80', a); }
      else if (p.kind === 'orb') { glowDot(ctx, X, Y, 9, U.hex2rgb(p.col).join(','), a); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(X, Y, 1.6, 0, 7); ctx.fill(); }
      else if (p.kind === 'wisp') { glowDot(ctx, X + Math.sin(t * 3 + p.x) * 2, Y, 1.1, '196,155,255', a * .8); }
      ctx.globalAlpha = 1;
    }
    // birds
    ctx.fillStyle = '#2a2030';
    for (const b of W.birds) for (const s2 of b.list) { const X = Math.round(b.x + s2.dx - cx), Y = Math.round(b.y + s2.dy - cy), w = Math.sin(b.ph + s2.dx) > 0 ? 1 : 0; ctx.fillRect(X - 2, Y - w, 2, 1); ctx.fillRect(X, Y, 1, 1); ctx.fillRect(X + 1, Y - w, 2, 1); }
    drawFraming(ctx, def, t);
    // ---- light & colour
    drawLighting(ctx, cx, cy, gr);
    if (gr && !G.lowFx) tiltShift(ctx, def.light === 'sea' || def.light === 'day' ? .17 : .14);
    // emotes on top
    for (const e of m.ents) if (e.emote && !e.hidden) G.art.emote(ctx, Math.round(e.px - cx + 8), Math.round(e.py - cy - 10), e.emote.kind, t);
  };
  // foreground framing props that crop off the screen edges — depth without 3D (never interactive)
  const FRAMES = { giza: 'frond', siwa: 'frond', luxor: 'frond', aswan: 'frond', cairo: 'garland', pyramid: 'cobweb', tomb: 'cobweb' };
  function drawFraming(ctx, def, t) {
    const kind = FRAMES[W.m.id]; if (!kind || !G.scenery) return;
    const img = G.scenery.piece(kind, 0, 0, '0,0,0', false), Wd = G.W;
    ctx.save();
    if (kind === 'garland') {
      const w = Math.max(Wd * .9, img.lw), h = img.lh * w / img.lw, sway = Math.sin(t * .8) * 1.5;
      ctx.globalAlpha = .95; ctx.drawImage(img, (Wd - w) / 2, -6 + sway, w, h);
    } else {
      const sc = kind === 'frond' ? .9 : 1, w = img.lw * sc, h = img.lh * sc, sway = Math.sin(t * .9) * 2;
      if ('filter' in ctx && kind === 'frond') ctx.filter = 'blur(1.2px)';
      ctx.globalAlpha = kind === 'frond' ? .92 : .55;
      // top-left corner (hanging down from off-screen), mirrored at top-right
      ctx.save(); ctx.translate(-w * .28 + sway, -h * .42); ctx.scale(1, -1); ctx.drawImage(img, 0, -h, w, h); ctx.restore();
      if (kind === 'frond' || kind === 'cobweb') { ctx.save(); ctx.translate(Wd + w * .28 - sway, -h * .42); ctx.scale(-1, -1); ctx.drawImage(img, 0, -h, w, h); ctx.restore(); }
    }
    ctx.restore();
  }
  function glowDot(ctx, x, y, r, rgb, a) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.4);
    g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(.35, `rgba(${rgb},${a * .55})`); g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(x - r * 2.4, y - r * 2.4, r * 4.8, r * 4.8);
  }

  const KW = () => Math.max(1, Math.round(G.R / 2));
  function drawEnt(ctx, e, cx, cy) {
    const X = Math.round((e.px - cx) * G.R) / G.R, Y = Math.round((e.py - cy) * G.R) / G.R;
    // soft contact shadow
    const g = ctx.createRadialGradient(X + 8, Y + 14.5, 0, X + 8, Y + 14.5, 7);
    g.addColorStop(0, 'rgba(20,8,30,.42)'); g.addColorStop(1, 'rgba(20,8,30,0)');
    ctx.save(); ctx.translate(X + 8, Y + 14.5); ctx.scale(1, .45); ctx.translate(-(X + 8), -(Y + 14.5)); ctx.fillStyle = g; ctx.fillRect(X, Y + 7, 16, 15); ctx.restore();
    if (e.isCat) {
      if (G.catStage() === 2) glowDot(ctx, X + 8, Y + 8, 15, '255,212,110', .42 + Math.sin(W.t * 2.4) * .08);
      const s = G.art.cat(e.dir, e.moving ? (e.frame ? 1 : 0) : (Math.floor(W.t * 1.5) % 4 === 0 ? 1 : 0), G.catLook(), KW()); ctx.drawImage(s, X - .5, Y - 1.5 - (e.moving ? Math.sin(Math.min(1, e.mt / e.dur) * Math.PI) * (e.dur < .15 ? 2.2 : 1) : 0), 17, 17); return; }
    if (e.sprite) { const sp = G.entSprites[e.sprite]; if (sp) sp(ctx, X, Y, e, W.t); return; }
    if (!e.look) return;
    // idle "breathing": 1px bob every couple of seconds for standing characters
    const ph = e.home ? e.home[0] * 1.7 + e.home[1] : 0;
    if (e.shown === undefined) e.shown = e.dir;
    if (e.shown !== e.dir) { e.turn = W.t; e.from = e.shown; e.shown = e.dir; }
    const tq = (W.t - (e.turn === undefined ? -9 : e.turn)) / .13, turning = tq < 1; // turning round passes through the side view
    const about = turning && tq < .5 && (e.from ^ 1) === e.dir, dir = about ? (e.dir < 2 ? 3 : 0) : e.dir;
    const blink = !e.moving && (W.t + ph) % 3.7 < .12, img = G.art.person(e.look, dir, e.moving ? e.frame : blink ? 9 : 0, KW());
    ctx.save(); ctx.translate(X + 8, Y + 15);
    if (e.moving && e.run) { if (dir > 1) ctx.rotate(dir === 2 ? -.09 : .09); ctx.translate(0, -Math.abs(Math.sin(e.mt / e.dur * Math.PI)) * 1.1); }
    if (turning) ctx.scale(.88 + .12 * tq, 1);
    ctx.drawImage(img, -8.5, -25, 17, 25);
    // breathing: head and shoulders rise and settle, the feet stay put
    if (!e.moving) { const b = Math.round((.5 + .5 * Math.sin(W.t * 2.1 + ph)) * .75 * G.R) / G.R, hh = img.height * .68; if (b) ctx.drawImage(img, 0, 0, img.width, hh, -8.5, -25 - b, 17, 25 * .68); }
    ctx.restore();
  }

  function drawLighting(ctx, cx, cy, gr) {
    const def = W.m.def, W2 = G.W, H2 = G.H, R = G.R, t = W.t;
    if (gr) {
      if (gr.mul) G.life.night(ctx, cx, cy, gr, getBuf('sky', Math.ceil(W2 / 2), Math.ceil(H2 / 2)));
      if (gr.tint) { ctx.fillStyle = gr.tint; ctx.fillRect(0, 0, W2, H2); }
      // key light from above, cool fill from below
      const lg = ctx.createLinearGradient(0, 0, 0, H2);
      lg.addColorStop(0, gr.top); lg.addColorStop(.45, 'rgba(0,0,0,0)'); lg.addColorStop(1, gr.bot);
      ctx.fillStyle = lg; ctx.fillRect(0, 0, W2, H2);
      // crepuscular sun rays drifting across
      if (gr.rays && !G.lowFx) {
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 4; i++) {
          const w = 16 + i * 9, x = ((i * 131 + t * (4 + i)) % (W2 + 260)) - 80, sk = H2 * .55;
          const rg = ctx.createLinearGradient(0, 0, 0, H2);
          rg.addColorStop(0, `rgba(255,240,200,${gr.rays * (1 - i * .18)})`); rg.addColorStop(1, 'rgba(255,240,200,0)');
          ctx.fillStyle = rg; ctx.beginPath(); ctx.moveTo(x, -4); ctx.lineTo(x + w, -4); ctx.lineTo(x + w - sk, H2 + 4); ctx.lineTo(x - sk, H2 + 4); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';
      }
      glowLights(ctx, cx, cy, gr.dark !== undefined ? .25 + gr.dark * .85 : def.light === 'dusk' || def.light === 'eclipse' || def.light === 'night' ? .9 : .25);
    }
    if (def.dark) {
      const lb = getBuf('light', W2 * R, H2 * R), L = lb.x;
      L.setTransform(1, 0, 0, 1, 0, 0); L.globalCompositeOperation = 'source-over';
      L.clearRect(0, 0, lb.c.width, lb.c.height);
      L.fillStyle = `rgba(6,3,14,${def.dark})`; L.fillRect(0, 0, lb.c.width, lb.c.height);
      L.setTransform(R, 0, 0, R, 0, 0); L.globalCompositeOperation = 'destination-out';
      const hole = (x, y, r) => { const g = L.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.55, 'rgba(0,0,0,.75)'); g.addColorStop(1, 'rgba(0,0,0,0)'); L.fillStyle = g; L.fillRect(x - r, y - r, r * 2, r * 2); };
      const P = W.player;
      hole(P.px - cx + 8, P.py - cy + 6, (G.state.seals.includes(1) ? 64 : 40) + Math.sin(t * 3) * 1.5);
      for (const p of W.m.props) if (p.vis && p.p && p.p.light) { const l = p.p.light; hole(p.x * T + l.x - cx, p.y * T + l.y - cy, l.r * (1 + Math.sin(t * 9 + p.x) * .04)); }
      for (const e of W.m.ents) if (e.def && e.def.glow && !e.hidden) hole(e.px - cx + 8, e.py - cy + 4, e.def.glow);
      ctx.save(); ctx.imageSmoothingEnabled = true; ctx.drawImage(lb.c, 0, 0, W2, H2); ctx.restore();
      glowLights(ctx, cx, cy, .9);
    }
    // vignette
    const vg = ctx.createRadialGradient(W2 / 2, H2 * .48, Math.min(W2, H2) * .35, W2 / 2, H2 * .5, Math.hypot(W2, H2) * .62);
    vg.addColorStop(0, 'rgba(10,4,20,0)'); vg.addColorStop(1, `rgba(10,4,20,${gr ? gr.vig : .6})`);
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W2, H2);
  }
  function glowLights(ctx, cx, cy, a) {
    ctx.globalCompositeOperation = 'lighter';
    for (const p of W.m.props) if (p.vis && p.p && p.p.light) {
      const l = p.p.light, x = p.x * T + l.x - cx, y = p.y * T + l.y - cy;
      if (x < -l.r || y < -l.r || x > G.W + l.r || y > G.H + l.r) continue;
      const fl = 1 + Math.sin(W.t * 7 + p.x) * .06;
      const g = ctx.createRadialGradient(x, y, 0, x, y, l.r * .8 * fl);
      g.addColorStop(0, `rgba(${l.col},${.34 * a})`); g.addColorStop(.25, `rgba(${l.col},${.16 * a})`); g.addColorStop(1, `rgba(${l.col},0)`);
      ctx.fillStyle = g; ctx.fillRect(x - l.r, y - l.r, l.r * 2, l.r * 2);
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  // HD-2D depth of field: blur the top & bottom of the screen (miniature/diorama look)
  function tiltShift(ctx, band) {
    const cv = G.cv, sw = Math.max(1, Math.ceil(cv.width / 5)), sh = Math.max(1, Math.ceil(cv.height / 5));
    const small = getBuf('tiltS', sw, sh), full = getBuf('tiltF', cv.width, cv.height);
    small.x.imageSmoothingEnabled = true; small.x.clearRect(0, 0, sw, sh); small.x.drawImage(cv, 0, 0, sw, sh);
    const f = full.x; f.globalCompositeOperation = 'source-over'; f.clearRect(0, 0, cv.width, cv.height);
    f.imageSmoothingEnabled = true; f.drawImage(small.c, 0, 0, cv.width, cv.height);
    f.globalCompositeOperation = 'destination-in';
    const g = f.createLinearGradient(0, 0, 0, cv.height);
    g.addColorStop(0, 'rgba(0,0,0,.85)'); g.addColorStop(band, 'rgba(0,0,0,0)'); g.addColorStop(1 - band, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.95)');
    f.fillStyle = g; f.fillRect(0, 0, cv.width, cv.height);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(full.c, 0, 0); ctx.restore();
  }

  // custom entity sprites (non-person NPCs drawn in the world)
  G.entSprites = {
    // a hovering spirit (boss before battle) — uses battle art scaled down
    spirit(ctx, X, Y, e, t) {
      const id = e.def.spirit, img = G.art.battler(id, Math.floor(t * 2) % 2);
      const s = e.def.scale || (G.art.isBig(id) ? .42 : .5);
      const w = img.lw * s, h = img.lh * s;
      const bob = Math.sin(t * 2.5) * 2;
      ctx.globalAlpha = .25; ctx.fillStyle = '#7a3aff'; ctx.beginPath(); ctx.ellipse(X + 8, Y + 14, w * .35, 3, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      ctx.drawImage(img, X + 8 - w / 2, Y + 14 - h + bob, w, h);
    },
    cat(ctx, X, Y, e, t) { ctx.drawImage(G.art.cat(e.dir, Math.floor(t * 1.2) % 5 === 0 ? 1 : 0, e.def.catLook), X - .5, Y - 1.5, 17, 17); },
    sleepcat(ctx, X, Y, e, t) {
      ctx.fillStyle = '#e8963c'; ctx.fillRect(X + 3, Y + 9, 10, 5); ctx.fillRect(X + 2, Y + 8, 4, 4); ctx.fillStyle = '#b86a22'; ctx.fillRect(X + 6, Y + 10, 6, 1); ctx.fillStyle = '#1b1028'; ctx.fillRect(X + 3, Y + 10, 2, 1);
      ctx.fillStyle = '#fff'; const z = Math.floor(t * 1.5) % 3; ctx.fillRect(X + 10 + z, Y + 2 - z * 2, 2, 1); ctx.fillRect(X + 11 + z, Y + 3 - z * 2, 1, 1); ctx.fillRect(X + 10 + z, Y + 4 - z * 2, 2, 1);
    },
    camel(ctx, X, Y, e, t) { const im = propFrames({ type: 'camel', p: G.props.camel, o: {} })[Math.floor(t * 2) % 2]; ctx.drawImage(im, X - 8 - im.px, Y - 16 - im.py, im.lw, im.lh); },
    item(ctx, X, Y, e, t) { // sparkling pickup
      const b = Math.round(Math.sin(t * 4) * 1);
      ctx.fillStyle = '#1b1028'; ctx.fillRect(X + 4, Y + 6 + b, 8, 7); ctx.fillStyle = '#e8b64c'; ctx.fillRect(X + 5, Y + 7 + b, 6, 5); ctx.fillStyle = '#ffe39a'; ctx.fillRect(X + 5, Y + 7 + b, 6, 1);
      if (Math.floor(t * 3) % 3 === 0) { ctx.fillStyle = '#fff'; ctx.fillRect(X + 11, Y + 4 + b, 1, 3); ctx.fillRect(X + 10, Y + 5 + b, 3, 1); }
    },
    none() { },
  };
})();
