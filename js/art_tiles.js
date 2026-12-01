'use strict';
// ============================================================
//  Tiles — every ground tile is painted procedurally, with
//  per-position noise so the ground never looks repeated, and
//  neighbour-aware edges (shorelines, cliff lips, curbs, walls).
// ============================================================
(function () {
  const T = 16, H = G.U.hash;
  const r = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const P = G.pal = {
    sand: '#e9c98d', sand2: '#d9b376', sand3: '#f4dca6', sandD: '#c49a5c',
    dune: '#e3b06a', duneL: '#f0c98a', duneD: '#c58f4f',
    grass: '#6aa84f', grassD: '#4f8a3c', grassL: '#8cc865', grassDD: '#3b6e2e',
    road: '#4b4a55', roadL: '#5a5966', roadD: '#3d3c46', line: '#e9e3cf',
    walk: '#cfc7b4', walkL: '#e0d9c6', walkD: '#aaa18c',
    cob: '#9b8d7b', cobL: '#b6a893', cobD: '#76695a',
    pave: '#dcbf8f', paveL: '#ead3a8', paveD: '#b99766',
    water: '#2f86c0', waterL: '#5fb3e0', waterD: '#1f5f96', foam: '#e8f6ff',
    sea: '#1f6eab', seaL: '#4ea0d8', seaD: '#164f85',
    reef: '#3cc4c4', reefL: '#7fe6df', reefD: '#26989f',
    deep: '#0f2e6e', deepL: '#2a54a0',
    rock: '#a8774e', rockL: '#c99868', rockD: '#7a5235', rockDD: '#5b3b25',
    gran: '#b25a3e', granL: '#d07a58', granD: '#7d3a28',
    mud: '#c99b68', mudL: '#dcb281', mudD: '#a87c4e',
    salt: '#eef1ee', saltD: '#c9d6d8',
    beach: '#f1ddae', beachD: '#dcc38f',
    floor: '#5c4b3c', floorL: '#6e5b49', floorD: '#463729',
    wall: '#3a2d26', wallL: '#56443a', wallD: '#241b16',
    hiero: '#c9a673', hieroD: '#9b7a4d',
    plaza: '#d9d6cf', plazaL: '#ecebe6', plazaD: '#b5b2aa',
    lawn: '#5fae4c', lawnL: '#74c25e',
    wood: '#a0683e', woodL: '#bb8152', woodD: '#7b4c2b',
    ink: '#1b1028',
  };

  const defs = G.tiles = {};
  function def(k, o) { defs[k] = Object.assign({ solid: false }, o); }

  // ---- speckle helper ----
  function speck(c, X, Y, tx, ty, n, cols, seed = 1, size = 1) {
    for (let i = 0; i < n; i++) {
      const a = H(tx * 7 + i, ty * 13 + i * 3, seed);
      const b = H(tx * 11 + i * 5, ty * 3 + i, seed + 9);
      r(c, X + Math.floor(a * (T - size)), Y + Math.floor(b * (T - size)), size, size, cols[i % cols.length]);
    }
  }

  // ======== natural ground ========
  def('sand', { draw(c, X, Y, tx, ty) {
    r(c, X, Y, T, T, P.sand);
    speck(c, X, Y, tx, ty, 5, [P.sand2, P.sand3, P.sand2], 1);
    if (H(tx, ty, 5) > 0.92) { r(c, X + 6, Y + 9, 3, 2, P.sandD); r(c, X + 6, Y + 9, 2, 1, P.sand3); }
  } });
  def('dune', { draw(c, X, Y, tx, ty) {
    r(c, X, Y, T, T, P.dune);
    const o = Math.floor(H(Math.floor(tx / 3), ty, 2) * 6);
    for (let i = 0; i < 3; i++) {
      const yy = (i * 6 + o + ty * 3) % 16;
      for (let x = 0; x < T; x++) { const w = Math.round(Math.sin((x + tx * 16) / 5 + i) * 1.4); r(c, X + x, Y + ((yy + w + 16) % 16), 1, 1, P.duneL); r(c, X + x, Y + ((yy + w + 17) % 16), 1, 1, P.duneD); }
    }
  } });
  def('grass', { draw(c, X, Y, tx, ty) {
    r(c, X, Y, T, T, P.grass);
    for (let i = 0; i < 4; i++) {
      const a = Math.floor(H(tx + i, ty, 3) * 13), b = Math.floor(H(tx, ty + i, 4) * 13) + 2;
      r(c, X + a, Y + b, 1, 2, P.grassD); r(c, X + a + 2, Y + b, 1, 2, P.grassD); r(c, X + a + 1, Y + b - 1, 1, 2, P.grassL);
    }
  } });
  def('lawn', { draw(c, X, Y, tx, ty) {
    r(c, X, Y, T, T, tx % 2 ? P.lawn : U.mix(P.lawn, P.lawnL, .45));
    speck(c, X, Y, tx, ty, 3, [P.grassD], 7);
  } });
  def('flowers', { draw(c, X, Y, tx, ty) {
    defs.grass.draw(c, X, Y, tx, ty);
    const cols = ['#ff7eb6', '#ffd23f', '#ffffff', '#ff5d73', '#c58cff'];
    for (let i = 0; i < 4; i++) {
      const a = 2 + Math.floor(H(tx + i, ty, 8) * 11), b = 2 + Math.floor(H(tx, ty + i, 9) * 11);
      const col = cols[Math.floor(H(tx, ty, i + 20) * cols.length)];
      r(c, X + a, Y + b - 1, 1, 1, col); r(c, X + a - 1, Y + b, 3, 1, col); r(c, X + a, Y + b + 1, 1, 1, col); r(c, X + a, Y + b, 1, 1, '#fff3b0');
    }
  } });
  def('gravel', { draw(c, X, Y, tx, ty) { // Sinai's red-brown desert floor
    r(c, X, Y, T, T, '#c98a62'); speck(c, X, Y, tx, ty, 7, ['#b0714c', '#dca07a', '#9c5f3e'], 6);
    if (H(tx, ty, 2) > .8) { r(c, X + 4, Y + 10, 3, 2, '#8a5236'); r(c, X + 4, Y + 10, 2, 1, '#e0b08c'); }
  } });
  def('mud', { draw(c, X, Y, tx, ty) {
    r(c, X, Y, T, T, P.mud); speck(c, X, Y, tx, ty, 6, [P.mudD, P.mudL], 3);
  } });
  def('salt', { draw(c, X, Y, tx, ty) {
    r(c, X, Y, T, T, P.salt);
    // hexagonal crust cracks
    c.fillStyle = P.saltD;
    const o = Math.floor(H(tx, ty, 1) * 4);
    for (let i = 0; i < T; i++) { c.fillRect(X + i, Y + ((i + o) % 8 < 4 ? 4 : 12), 1, 1); }
    c.fillRect(X + 4 + o, Y, 1, 4); c.fillRect(X + 11 - o, Y + 8, 1, 4);
    speck(c, X, Y, tx, ty, 2, ['#ffffff'], 4);
  } });
  def('beach', { draw(c, X, Y, tx, ty) {
    r(c, X, Y, T, T, P.beach); speck(c, X, Y, tx, ty, 4, [P.beachD, '#fff6dd'], 6);
    if (H(tx, ty, 12) > 0.9) { r(c, X + 5, Y + 6, 2, 2, '#ffd6d6'); r(c, X + 5, Y + 6, 1, 1, '#fff'); }
  } });

  // ======== tall (encounter) grasses: draw base + "over" layer covering feet ========
  function blades(c, X, Y, tx, ty, colA, colB, colC, h = 9, t = 0) {
    for (let i = 0; i < 6; i++) {
      const bx = X + 1 + i * 2.5 + Math.floor(H(tx, ty, i) * 2);
      const sway = Math.round(Math.sin(t * 2 + tx * 0.7 + i) * 0.6);
      const bh = h - Math.floor(H(tx + i, ty, 3) * 3);
      r(c, Math.floor(bx), Y + T - bh, 1, bh, colA);
      r(c, Math.floor(bx) + 1 + sway, Y + T - bh - 1, 1, Math.max(2, bh - 3), colB);
      r(c, Math.floor(bx) + sway, Y + T - bh - 1, 1, 1, colC);
    }
  }
  def('papyrus', { tall: true,
    draw(c, X, Y, tx, ty) { r(c, X, Y, T, T, '#4d8f3d'); speck(c, X, Y, tx, ty, 5, ['#3e7631', '#5ea24a'], 2); },
    over(c, X, Y, tx, ty, t) {
      // tall stalks with umbrella heads (Cyperus papyrus)
      for (let i = 0; i < 3; i++) {
        const bx = X + 2 + i * 5 + Math.floor(H(tx, ty, i) * 2);
        const sway = Math.round(Math.sin(t * 1.6 + tx + i) * 1);
        r(c, bx, Y + 4, 1, 12, '#3c7a2e');
        const hx = bx + sway, hy = Y + 2 + Math.floor(H(tx, ty + i, 5) * 3);
        r(c, hx - 2, hy, 5, 1, '#9fd45a'); r(c, hx - 3, hy + 1, 7, 1, '#7fbf46'); r(c, hx - 1, hy - 1, 3, 1, '#c3e77a');
      }
      blades(c, X, Y, tx, ty, '#3c7a2e', '#5aa544', '#8fd060', 7, t);
    } });
  def('halfa', { tall: true,
    draw(c, X, Y, tx, ty) { defs.sand.draw(c, X, Y, tx, ty); },
    over(c, X, Y, tx, ty, t) { blades(c, X, Y, tx, ty, '#a7a04a', '#cbc067', '#e9dd8a', 10, t); } });
  def('garden', { tall: true,
    draw(c, X, Y, tx, ty) { r(c, X, Y, T, T, P.grassD); speck(c, X, Y, tx, ty, 5, [P.grassDD, P.grass], 5); },
    over(c, X, Y, tx, ty, t) { blades(c, X, Y, tx, ty, '#2f6a2a', '#4f9a3c', '#7cc35a', 10, t); } });
  def('dunegrass', { tall: true,
    draw(c, X, Y, tx, ty) { defs.beach.draw(c, X, Y, tx, ty); },
    over(c, X, Y, tx, ty, t) { blades(c, X, Y, tx, ty, '#8ea65a', '#b4c87a', '#dfe9a6', 9, t); } });
  def('shrub', { tall: true,
    draw(c, X, Y, tx, ty) { r(c, X, Y, T, T, '#d6a07a'); speck(c, X, Y, tx, ty, 6, ['#bd8763', '#e7b994'], 4); },
    over(c, X, Y, tx, ty, t) { blades(c, X, Y, tx, ty, '#6f7f3c', '#95a456', '#c2cb7d', 8, t); } });
  def('alley', { tall: true, // haunted dark alley in old Cairo – wisps rise from cracks
    draw(c, X, Y, tx, ty) { defs.cobble.draw(c, X, Y, tx, ty); r(c, X, Y, T, T, 'rgba(60,20,90,.16)'); if (H(tx, ty, 4) > .5) { r(c, X + 3, Y + 8, 5, 1, '#3a2a40'); r(c, X + 7, Y + 9, 4, 1, '#3a2a40'); } if (H(tx, ty, 6) > .7) r(c, X + 10, Y + 4, 2, 2, 'rgba(196,155,255,.5)'); },
    over(c, X, Y, tx, ty, t) {
      for (let i = 0; i < 3; i++) {
        const ph = (t * 0.8 + H(tx, ty, i)) % 1;
        const x = X + 3 + i * 5, y = Y + T - ph * 12;
        c.globalAlpha = 1 - ph; r(c, x + Math.round(Math.sin(ph * 6 + i) * 1.5), Math.floor(y), 2, 2, '#c49bff'); c.globalAlpha = 1;
      }
      r(c, X + 1, Y + 13, 14, 3, 'rgba(90,40,140,.35)');
    } });

  // ======== built ground ========
  def('road', { draw(c, X, Y, tx, ty) { r(c, X, Y, T, T, P.road); speck(c, X, Y, tx, ty, 6, [P.roadL, P.roadD], 2); } });
  def('roadh', { draw(c, X, Y, tx, ty) { defs.road.draw(c, X, Y, tx, ty); if (tx % 2 === 0) r(c, X + 2, Y + 7, 12, 2, P.line); } });
  def('roadv', { draw(c, X, Y, tx, ty) { defs.road.draw(c, X, Y, tx, ty); if (ty % 2 === 0) r(c, X + 7, Y + 2, 2, 12, P.line); } });
  def('zebra', { draw(c, X, Y, tx, ty) { defs.road.draw(c, X, Y, tx, ty); for (let i = 0; i < 4; i++) r(c, X + 1 + i * 4, Y + 1, 2, 14, P.line); } });
  def('rail', { draw(c, X, Y, tx, ty) { defs.road.draw(c, X, Y, tx, ty); r(c, X, Y + 4, T, 1, '#9aa0a8'); r(c, X, Y + 11, T, 1, '#9aa0a8'); r(c, X, Y + 5, T, 1, '#2d2c33'); r(c, X, Y + 12, T, 1, '#2d2c33'); } });
  def('sidewalk', { draw(c, X, Y, tx, ty, nb) {
    r(c, X, Y, T, T, P.walk);
    r(c, X, Y + 7, T, 1, P.walkD); r(c, X + ((ty % 2) ? 4 : 11), Y, 1, 7, P.walkD); r(c, X + ((ty % 2) ? 11 : 4), Y + 8, 1, 8, P.walkD);
    r(c, X + 1, Y + 1, 3, 1, P.walkL);
    const b = nb(0, 1); if (b && b.startsWith('road') || b === 'zebra' || b === 'rail') { r(c, X, Y + 14, T, 2, '#8d8573'); r(c, X, Y + 14, T, 1, '#efe9d8'); }
    const a = nb(0, -1); if (a && a.startsWith('road') || a === 'zebra' || a === 'rail') { r(c, X, Y, T, 1, '#8d8573'); }
  } });
  def('cobble', { draw(c, X, Y, tx, ty) {
    r(c, X, Y, T, T, P.cobD);
    const off = (ty % 2) * 4;
    for (let row = 0; row < 3; row++) for (let i = -1; i < 3; i++) {
      const sx = X + i * 7 + off + (row % 2) * 3, sy = Y + row * 5 + 1;
      const w = 6, h = 4, x0 = Math.max(X, sx), x1 = Math.min(X + T, sx + w);
      if (x1 <= x0) continue;
      const v = H(tx * 3 + i, ty * 3 + row, 1);
      r(c, x0, sy, x1 - x0, Math.min(h, Y + T - sy), v > .5 ? P.cob : U.mix(P.cob, P.cobL, .4));
      r(c, x0, sy, x1 - x0, 1, P.cobL);
    }
  } });
  def('pave', { draw(c, X, Y, tx, ty) {
    r(c, X, Y, T, T, P.pave);
    r(c, X, Y + 15, T, 1, P.paveD); r(c, X + 15, Y, 1, T, P.paveD); r(c, X, Y, T, 1, P.paveL); r(c, X, Y, 1, T, P.paveL);
    if (H(tx, ty, 3) > .7) { r(c, X + 4, Y + 5, 1, 4, P.paveD); r(c, X + 5, Y + 8, 3, 1, P.paveD); }
    speck(c, X, Y, tx, ty, 2, [P.paveD], 2);
  } });
  def('plaza', { draw(c, X, Y, tx, ty) {
    r(c, X, Y, T, T, P.plaza); r(c, X, Y, T, 1, P.plazaL); r(c, X, Y, 1, T, P.plazaL); r(c, X + 15, Y, 1, T, P.plazaD); r(c, X, Y + 15, T, 1, P.plazaD);
    if ((tx + ty) % 4 === 0) { r(c, X + 6, Y + 6, 4, 4, '#c9b27a'); r(c, X + 7, Y + 7, 2, 2, '#efe0a8'); }
  } });
  def('wood', { draw(c, X, Y, tx, ty) {
    r(c, X, Y, T, T, P.wood);
    for (let i = 0; i < 4; i++) { r(c, X, Y + i * 4 + 3, T, 1, P.woodD); r(c, X, Y + i * 4, T, 1, P.woodL); }
    r(c, X + ((tx * 5 + ty * 3) % 13), Y + 1, 1, 2, P.woodD);
  } });
  def('carpet', { draw(c, X, Y, tx, ty, nb) {
    r(c, X, Y, T, T, '#9c2a2a');
    r(c, X + 3, Y + 3, 10, 10, '#c2432f'); r(c, X + 6, Y + 6, 4, 4, '#e8b64c'); r(c, X + 7, Y + 4, 2, 8, '#e8b64c'); r(c, X + 4, Y + 7, 8, 2, '#e8b64c');
    r(c, X + 7, Y + 7, 2, 2, '#1d3f8f');
    if (nb(0, -1) !== 'carpet') r(c, X, Y, T, 2, '#e8b64c');
    if (nb(0, 1) !== 'carpet') r(c, X, Y + 14, T, 2, '#e8b64c');
  } });
  def('bridge', { draw(c, X, Y, tx, ty) {
    r(c, X, Y, T, T, P.water);
    r(c, X, Y + 1, T, 14, P.wood);
    for (let i = 0; i < 4; i++) r(c, X + i * 4 + 3, Y + 1, 1, 14, P.woodD);
    r(c, X, Y + 1, T, 1, P.woodL); r(c, X, Y + 14, T, 2, '#5a3820');
  } });
  def('mat', { draw(c, X, Y) { r(c, X, Y, T, T, '#6e5b49'); r(c, X + 2, Y + 4, 12, 9, '#b2443a'); r(c, X + 3, Y + 5, 10, 7, '#d8a24a'); r(c, X + 4, Y + 6, 8, 5, '#b2443a'); } });
  def('stairs', { draw(c, X, Y) { for (let i = 0; i < 4; i++) { r(c, X, Y + i * 4, T, 4, i % 2 ? '#8a7a68' : '#a89580'); r(c, X, Y + i * 4, T, 1, '#c8b49a'); } } });
  def('floor', { draw(c, X, Y, tx, ty) {
    r(c, X, Y, T, T, P.floor);
    r(c, X, Y + 7, T, 1, P.floorD); r(c, X + (ty % 2 ? 3 : 10), Y, 1, 7, P.floorD); r(c, X + (ty % 2 ? 10 : 3), Y + 8, 1, 8, P.floorD);
    speck(c, X, Y, tx, ty, 3, [P.floorL], 5);
  } });

  // ======== water family (animated, solid) ========
  const WATER = new Set(['water', 'sea', 'reef', 'deep', 'bridge']);
  G.isWater = k => WATER.has(k);
  function waterTile(k, base, light, dark) {
    def(k, { solid: true, water: true, anim: 4,
      draw(c, X, Y, tx, ty, nb, f = 0) {
        r(c, X, Y, T, T, base);
        // drifting wave crests
        for (let i = 0; i < 3; i++) {
          const yy = (i * 5 + 2 + Math.floor(H(tx, ty, i) * 3)) % 15;
          const xx = (Math.floor(H(tx, ty, i + 5) * 10) + f * 2 + tx * 3) % 16;
          r(c, X + xx % 13, Y + yy, 3, 1, light);
          r(c, X + (xx + 1) % 13, Y + yy + 1, 2, 1, dark);
        }
        if (k === 'reef') { // coral heads
          if (H(tx, ty, 9) > .55) { r(c, X + 3, Y + 9, 4, 3, '#f08a7b'); r(c, X + 4, Y + 8, 2, 1, '#ffb6a6'); }
          if (H(tx, ty, 10) > .6) { r(c, X + 10, Y + 3, 3, 3, '#e9d36a'); }
        }
        // shoreline foam against land
        const land = (dx, dy) => { const n = nb(dx, dy); return n && !WATER.has(n); };
        const fo = (f % 2) ? 1 : 0;
        if (land(0, -1)) { r(c, X, Y, T, 2 + fo, P.foam); r(c, X, Y + 2 + fo, T, 1, light); }
        if (land(0, 1)) { r(c, X, Y + 14 - fo, T, 2 + fo, P.foam); }
        if (land(-1, 0)) { r(c, X, Y, 2 + fo, T, P.foam); }
        if (land(1, 0)) { r(c, X + 14 - fo, Y, 2 + fo, T, P.foam); }
        if (k === 'deep') { // blue hole rim gradient to reef
          const n = (dx, dy) => nb(dx, dy) === 'reef';
          if (n(0, -1)) r(c, X, Y, T, 3, '#1f4f99'); if (n(0, 1)) r(c, X, Y + 13, T, 3, '#1f4f99'); if (n(-1, 0)) r(c, X, Y, 3, T, '#1f4f99'); if (n(1, 0)) r(c, X + 13, Y, 3, T, '#1f4f99');
        }
      } });
  }
  waterTile('water', P.water, P.waterL, P.waterD);
  waterTile('sea', P.sea, P.seaL, P.seaD);
  waterTile('reef', P.reef, P.reefL, P.reefD);
  waterTile('deep', P.deep, P.deepL, '#081c48');

  // ======== solid: cliffs, walls ========
  function cliff(k, base, light, dark, darker) {
    def(k, { solid: true, draw(c, X, Y, tx, ty, nb) {
      r(c, X, Y, T, T, base);
      // strata
      for (let i = 0; i < 3; i++) { const yy = 3 + i * 5 + Math.floor(H(tx, ty, i) * 2); r(c, X, Y + yy, T, 1, dark); r(c, X + Math.floor(H(tx, i, ty) * 10), Y + yy - 1, 5, 1, light); }
      if (nb(0, -1) !== k) { r(c, X, Y, T, 3, light); r(c, X, Y + 3, T, 1, dark); speck(c, X, Y, tx, ty, 2, [U.shade(light, .3)], 3); }
      if (nb(0, 1) !== k) { r(c, X, Y + 12, T, 4, darker); r(c, X, Y + 12, T, 1, dark); }
      if (nb(-1, 0) !== k) r(c, X, Y, 1, T, dark);
      if (nb(1, 0) !== k) r(c, X + 15, Y, 1, T, darker);
    } });
  }
  cliff('rock', P.rock, P.rockL, P.rockD, P.rockDD);
  cliff('granite', P.gran, P.granL, P.granD, '#5a2618');
  def('wall', { solid: true, draw(c, X, Y, tx, ty, nb) {
    const below = nb(0, 1);
    if (below && below !== 'wall' && below !== 'hiero') {
      // front face – big stone blocks
      r(c, X, Y, T, T, P.wallL);
      for (let i = 0; i < 2; i++) { r(c, X, Y + i * 8 + 7, T, 1, P.wallD); r(c, X + ((ty + i) % 2 ? 4 : 11), Y + i * 8, 1, 7, P.wallD); }
      r(c, X, Y, T, 1, '#6d584b');
    } else { r(c, X, Y, T, T, P.wallD); speck(c, X, Y, tx, ty, 2, [P.wall], 1); }
  } });
  def('hiero', { solid: true, draw(c, X, Y, tx, ty, nb) {
    const below = nb(0, 1);
    if (below && below !== 'wall' && below !== 'hiero') {
      r(c, X, Y, T, T, P.hiero); r(c, X, Y, T, 1, '#e2c592'); r(c, X, Y + 15, T, 1, P.hieroD);
      G.art.glyph(c, X + 2, Y + 3, Math.floor(H(tx, ty, 1) * 8), H(tx, ty, 2) > .5 ? '#2c4fa8' : '#a8392b');
      G.art.glyph(c, X + 9, Y + 8, Math.floor(H(tx, ty, 3) * 8), H(tx, ty, 4) > .5 ? '#1b1028' : '#2f8a6a');
    } else { r(c, X, Y, T, T, P.wallD); }
  } });
  def('iwall', { solid: true, draw(c, X, Y, tx, ty, nb) { // interior wall with wallpaper + wainscot
    const below = nb(0, 1);
    if (below && below !== 'iwall') {
      r(c, X, Y, T, T, '#e9d6b0'); for (let i = 0; i < 4; i++) r(c, X + i * 4 + 1, Y, 1, 10, '#dcc497');
      r(c, X, Y + 10, T, 6, '#7b4c2b'); r(c, X, Y + 10, T, 1, '#bb8152');
    } else r(c, X, Y, T, T, '#3a2a20');
  } });
  def('void', { solid: true, draw(c, X, Y) { r(c, X, Y, T, T, '#07040d'); } });
  def('hedge', { solid: true, draw(c, X, Y, tx, ty, nb) {
    r(c, X, Y, T, T, P.grassDD); r(c, X, Y, T, 12, '#3f8a35');
    speck(c, X, Y, tx, ty, 6, ['#5aa648', '#2f6a2a'], 7);
    if (nb(0, -1) !== 'hedge') r(c, X, Y, T, 2, '#6cbf58');
  } });
  def('fence', { solid: true, draw(c, X, Y, tx, ty) {
    defs.sand.draw(c, X, Y, tx, ty);
    r(c, X, Y + 5, T, 2, '#5b4636'); r(c, X, Y + 10, T, 2, '#5b4636');
    for (let i = 0; i < 2; i++) { r(c, X + 2 + i * 8, Y + 2, 3, 12, '#7a5c45'); r(c, X + 2 + i * 8, Y + 2, 3, 1, '#9c7a5e'); }
  } });
  def('railing', { solid: true, draw(c, X, Y, tx, ty) { // corniche sea wall
    r(c, X, Y, T, T, P.walk); r(c, X, Y + 8, T, 8, '#b9b3a6'); r(c, X, Y + 8, T, 1, '#efe9d8');
    r(c, X, Y + 3, T, 2, '#2a5f7d'); for (let i = 0; i < 4; i++) r(c, X + i * 4 + 1, Y + 3, 1, 6, '#2a5f7d');
  } });

  // ---- glyph library (tiny hieroglyphs 5x6) for walls/props ----
  G.art = G.art || {};
  G.art.glyph = function (c, x, y, n, col) {
    c.fillStyle = col;
    const g = [
      [[2, 0, 1, 2], [0, 2, 5, 1], [2, 3, 1, 3], [1, 0, 3, 1]],              // ankh-ish
      [[0, 2, 5, 1], [1, 1, 3, 1], [2, 2, 1, 1], [1, 3, 1, 2], [3, 3, 2, 1]], // eye of horus
      [[1, 0, 2, 1], [0, 1, 3, 2], [3, 2, 2, 1], [1, 3, 1, 3]],              // bird
      [[0, 0, 5, 1], [0, 5, 5, 1], [0, 0, 1, 6], [4, 0, 1, 6]],              // cartouche box
      [[0, 4, 5, 2], [1, 2, 3, 2], [2, 0, 1, 2]],                            // pyramid / mound
      [[0, 1, 5, 1], [0, 3, 5, 1], [0, 5, 5, 1]],                            // water ripples
      [[2, 0, 1, 6], [0, 1, 2, 1], [3, 1, 2, 1], [1, 3, 3, 1]],              // djed / was
      [[1, 0, 3, 3], [0, 3, 5, 1], [2, 4, 1, 2]],                            // sun disc
    ][n % 8];
    for (const [a, b, w, h] of g) c.fillRect(x + a, y + b, w, h);
  };
})();
