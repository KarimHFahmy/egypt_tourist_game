'use strict';
// ============================================================
//  Props — multi-tile objects & landmarks, painted procedurally
//  Each prop: w,h (tiles, visual box), solid: [[x,y,w,h]] in tiles,
//  frames (animation), light (for night/dungeon), draw(c, f, o)
// ============================================================
(function () {
  const T = 16, H = G.U.hash;
  const r = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  // crisp filled triangle (apex at top)
  function tri(c, cx, y0, y1, halfBase, col, colR) {
    for (let y = y0; y <= y1; y++) {
      const k = (y - y0) / Math.max(1, (y1 - y0)), hw = Math.round(halfBase * k);
      r(c, cx - hw, y, hw, 1, col); r(c, cx, y, hw + 1, 1, colR || col);
    }
  }
  function circ(c, cx, cy, rad, col) {
    for (let y = -rad; y <= rad; y++) { const hw = Math.round(Math.sqrt(rad * rad - y * y)); r(c, cx - hw, cy + y, hw * 2 + 1, 1, col); }
  }
  function ell(c, cx, cy, rx, ry, col) {
    for (let y = -ry; y <= ry; y++) { const hw = Math.round(rx * Math.sqrt(1 - (y * y) / (ry * ry))); r(c, cx - hw, cy + y, hw * 2 + 1, 1, col); }
  }
  function dome(c, cx, by, rad, col, colL, colD) { // half circle
    for (let y = -rad; y <= 0; y++) { const hw = Math.round(Math.sqrt(rad * rad - y * y)); r(c, cx - hw, by + y, hw * 2 + 1, 1, col); r(c, cx - hw, by + y, Math.max(1, Math.round(hw * .5)), 1, colL); r(c, cx + Math.round(hw * .55), by + y, Math.max(1, hw - Math.round(hw * .55) + 1), 1, colD); }
  }
  function shadow(c, x, y, w, h) { c.fillStyle = 'rgba(30,15,40,.28)'; ell(c, x + w / 2, y, w / 2, h, 'rgba(30,15,40,.25)'); }
  const PR = G.props = {};
  function prop(k, o) { PR[k] = Object.assign({ w: 1, h: 1, frames: 1, solid: null }, o); }

  // ---------------- Cairo street life ----------------
  const WALLS = ['#d9b07a', '#e3c79a', '#c99466', '#e8d3b0', '#b9875e', '#d7a184'];
  prop('house', { w: 3, h: 4, solid: [[0, 1, 3, 3]], draw(c, f, o) {
    const seed = o.seed || 1, col = o.color || WALLS[Math.floor(H(seed, 1) * WALLS.length)];
    const D = U.shade(col, -.22), L = U.shade(col, .18);
    if (o.mud) { // Siwan kershef house: rounded parapet, palm-log beams, tiny windows
      for (let x = 1; x < 47; x++) { const top = 14 + Math.round(Math.sin(x / 6 + seed) * 2 + (x < 4 || x > 43 ? 3 : 0)); r(c, x, top, 1, 64 - top, col); r(c, x, top, 1, 1, L); }
      r(c, 43, 18, 3, 46, D); for (let i = 0; i < 6; i++) r(c, 4 + i * 8, 20, 4, 2, '#5b371d');
      r(c, 8, 28, 6, 5, '#3a2814'); r(c, 34, 28, 6, 5, '#3a2814'); r(c, 22, 30, 4, 4, '#3a2814');
      r(c, 18, 44, 12, 20, '#3a2814'); dome(c, 24, 45, 6, '#3a2814', '#3a2814', '#3a2814'); r(c, 19, 50, 10, 14, '#6b4a2a'); r(c, 23, 50, 1, 14, '#4a2f1f');
      r(c, 0, 62, 48, 2, 'rgba(0,0,0,.2)');
      return;
    }
    r(c, 1, 8, 46, 56, col); r(c, 1, 8, 46, 2, L); r(c, 44, 8, 3, 56, D);
    // roof stuff: water tank, satellite dish, laundry
    r(c, 0, 6, 48, 3, D);
    r(c, 6, 0, 8, 6, '#8d9aa3'); r(c, 6, 0, 8, 1, '#c6d0d6'); r(c, 7, 6, 1, 1, '#555'); r(c, 12, 6, 1, 1, '#555');
    if (H(seed, 3) > .3) { circ(c, 36, 3, 3, '#e8e8e8'); r(c, 36, 3, 1, 4, '#888'); }
    // upper floor: mashrabiya (wooden lattice bay window)
    r(c, 14, 14, 20, 18, '#6b3f22'); r(c, 13, 13, 22, 2, '#8b5a33'); r(c, 13, 31, 22, 2, '#4a2a15');
    for (let y = 16; y < 30; y += 3) for (let x = 15 + (y % 2); x < 33; x += 3) r(c, x, y, 1, 1, '#d9a35f');
    // side windows with shutters
    r(c, 4, 16, 6, 10, '#3e6b7a'); r(c, 4, 16, 6, 1, L); r(c, 3, 16, 1, 10, '#2e5560'); r(c, 10, 16, 1, 10, '#2e5560');
    r(c, 38, 16, 6, 10, '#3e6b7a'); r(c, 37, 16, 1, 10, '#2e5560'); r(c, 44, 16, 1, 10, '#2e5560');
    // ground floor shop: rolling shutter / arched door
    r(c, 3, 40, 42, 2, D);
    const door = o.door !== false;
    if (door) { r(c, 18, 44, 12, 20, '#4a2f1f'); dome(c, 24, 45, 6, '#4a2f1f', '#5c3b27', '#3a2316'); r(c, 19, 50, 10, 14, '#6e4a2f'); r(c, 23, 50, 1, 14, '#4a2f1f'); r(c, 27, 56, 1, 2, '#e8b64c'); }
    r(c, 4, 46, 10, 12, '#2d3138'); for (let y = 47; y < 58; y += 2) r(c, 4, y, 10, 1, '#4a505a');
    r(c, 34, 46, 10, 12, '#2d3138'); for (let y = 47; y < 58; y += 2) r(c, 34, y, 10, 1, '#4a505a');
    // shop sign
    if (o.sign) { r(c, 3, 36, 42, 6, o.sign); r(c, 6, 38, 10, 1, '#fff'); r(c, 20, 38, 18, 1, '#fff'); }
    // laundry line
    if (H(seed, 7) > .5) { r(c, 2, 34, 44, 1, '#555'); ['#e44', '#4ae', '#fd5', '#fff'].forEach((cc, i) => r(c, 6 + i * 10, 35, 5, 4, cc)); }
    r(c, 0, 62, 48, 2, 'rgba(0,0,0,.25)');
  } });
  prop('tower_block', { w: 3, h: 5, solid: [[0, 1, 3, 4]], draw(c, f, o) { // 70s apartment block
    const col = o.color || '#c9a483', D = U.shade(col, -.25);
    r(c, 1, 4, 46, 76, col); r(c, 44, 4, 3, 76, D); r(c, 0, 2, 48, 3, D);
    for (let fl = 0; fl < 5; fl++) for (let i = 0; i < 3; i++) {
      const x = 4 + i * 14, y = 9 + fl * 12;
      r(c, x, y, 10, 7, H(fl, i, o.seed || 2) > .7 ? '#ffd98a' : '#2f4a5c'); r(c, x - 1, y + 7, 12, 2, D);
      if (H(fl, i, 4 + (o.seed || 0)) > .6) { r(c, x + 1, y + 1, 5, 3, '#e6e6e6'); r(c, x + 1, y + 3, 5, 1, '#aaa'); } // AC unit
    }
    circ(c, 10, 0, 2, '#ddd'); circ(c, 36, 0, 2, '#ddd');
    r(c, 18, 66, 12, 14, '#3a2a20'); r(c, 19, 67, 10, 13, '#5a4030');
  } });
  prop('stall', { w: 2, h: 2, solid: [[0, 1, 2, 1]], frames: 2, light: { x: 16, y: 8, r: 34, col: '255,190,110' }, draw(c, f, o) {
    const a = o.color || '#c0392b';
    r(c, 2, 8, 28, 22, '#7b4c2b'); r(c, 3, 9, 26, 20, '#5b371d');
    // goods: brass lamps, spices, scarves
    const goods = o.goods || 'lamps';
    if (goods === 'spice') { ['#d35400', '#f1c40f', '#8e3b1f', '#27ae60', '#c0392b'].forEach((cc, i) => { r(c, 4 + i * 5, 22, 5, 5, '#8b5a33'); ell(c, 6 + i * 5, 21, 2, 2, cc); }); }
    else if (goods === 'cloth') { ['#2c4fa8', '#e8b64c', '#9b2a6a', '#3fc1b0'].forEach((cc, i) => r(c, 5 + i * 6, 12, 5, 14, cc)); }
    else if (goods === 'papyrus') { r(c, 5, 11, 10, 13, '#e9d39b'); G.art.glyph(c, 7, 14, 1, '#2c4fa8'); r(c, 17, 11, 10, 13, '#e9d39b'); G.art.glyph(c, 19, 14, 7, '#a8392b'); }
    else { for (let i = 0; i < 4; i++) { const lx = 6 + i * 7; r(c, lx, 10, 1, 3, '#333'); r(c, lx - 2, 13, 5, 6, ['#e8b64c', '#c0392b', '#3fc1b0', '#9b59b6'][i]); r(c, lx - 1, 19, 3, 1, '#e8b64c'); if ((f + i) % 2) r(c, lx - 1, 14, 3, 4, '#fff4c2'); } }
    r(c, 0, 24, 32, 8, '#8b5a33'); r(c, 0, 24, 32, 2, '#b07a4a');
    // striped awning
    for (let i = 0; i < 8; i++) r(c, i * 4, 2, 4, 7, i % 2 ? a : '#f4e9d4');
    for (let i = 0; i < 8; i++) r(c, i * 4 + 1, 9, 2, 1, i % 2 ? a : '#f4e9d4');
    r(c, 0, 1, 32, 1, U.shade(a, -.3));
  } });
  prop('fanous', { w: 1, h: 2, solid: [[0, 1, 1, 1]], frames: 2, light: { x: 8, y: 7, r: 40, col: '255,200,120' }, draw(c, f) {
    r(c, 7, 8, 2, 23, '#2a2230'); r(c, 5, 29, 6, 3, '#2a2230');
    r(c, 4, 2, 8, 1, '#c99a3a'); r(c, 5, 3, 6, 7, f ? '#ffe7a0' : '#ffd36b'); r(c, 4, 10, 8, 1, '#c99a3a'); r(c, 7, 0, 2, 2, '#c99a3a');
    r(c, 6, 4, 1, 5, '#e85d3b'); r(c, 9, 4, 1, 5, '#3fa1c1');
  } });
  prop('minaret', { w: 1, h: 6, solid: [[0, 5, 1, 1]], draw(c) {
    const s = '#e2cfa8', D = '#b59a6e';
    r(c, 3, 40, 10, 56, s); r(c, 11, 40, 2, 56, D);
    r(c, 2, 38, 12, 3, D); r(c, 4, 22, 8, 17, s); r(c, 10, 22, 2, 17, D); r(c, 3, 20, 10, 2, D);
    r(c, 5, 10, 6, 10, s); r(c, 4, 9, 8, 1, D); dome(c, 8, 9, 3, '#d8c59c', '#efe0bb', '#a88f62');
    r(c, 7, 0, 2, 6, '#c9a94a'); r(c, 6, 1, 4, 1, '#c9a94a');
    for (let y = 46; y < 90; y += 10) r(c, 6, y, 4, 5, '#5a4632');
    r(c, 6, 26, 4, 5, '#5a4632');
  } });
  prop('mosque', { w: 6, h: 6, solid: [[0, 3, 6, 3]], draw(c) { // Ottoman-style (Muhammad Ali, Citadel)
    const s = '#e9dcc0', D = '#bfa983', L = '#fbf3df';
    r(c, 6, 50, 84, 46, s); r(c, 86, 50, 4, 46, D); r(c, 6, 50, 84, 2, L);
    for (let i = 0; i < 6; i++) { const x = 10 + i * 13; r(c, x, 70, 8, 16, '#4c5a6e'); dome(c, x + 4, 70, 4, '#4c5a6e', '#4c5a6e', '#4c5a6e'); }
    r(c, 40, 74, 16, 22, '#3a2a20'); dome(c, 48, 74, 8, '#3a2a20', '#3a2a20', '#3a2a20');
    dome(c, 48, 50, 26, '#a8b4bf', '#d3dbe1', '#7d8893'); r(c, 47, 18, 2, 6, '#e8b64c'); circ(c, 48, 18, 2, '#e8b64c');
    dome(c, 20, 50, 10, '#a8b4bf', '#d3dbe1', '#7d8893'); dome(c, 76, 50, 10, '#a8b4bf', '#d3dbe1', '#7d8893');
    for (const mx of [2, 90]) { r(c, mx, 6, 5, 90, s); r(c, mx + 4, 6, 1, 90, D); r(c, mx - 1, 30, 7, 2, D); tri(c, mx + 2, -4, 8, 3, '#7d8893', '#5d6873'); }
  } });
  prop('babzuweila', { w: 6, h: 6, solid: [[0, 2, 2, 4], [4, 2, 2, 4], [2, 2, 2, 1]], draw(c) { // Fatimid gate (1092) with Mamluk twin minarets
    const s = '#c9ab7c', D = '#9d8158', L = '#e0c798';
    // two massive round-ish towers
    for (const tx of [0, 64]) { r(c, tx, 34, 32, 62, s); r(c, tx, 34, 32, 3, L); r(c, tx + 28, 34, 4, 62, D); for (let y = 42; y < 92; y += 8) r(c, tx, y, 32, 1, D); r(c, tx + 12, 50, 8, 12, '#3a2a20'); }
    // arch & passage
    r(c, 30, 34, 36, 30, s); r(c, 30, 34, 36, 3, L);
    r(c, 36, 54, 24, 42, '#2b1f17'); dome(c, 48, 55, 12, '#2b1f17', '#2b1f17', '#2b1f17');
    r(c, 34, 44, 28, 2, D); for (let i = 0; i < 9; i++) r(c, 34 + i * 3, 40, 2, 4, D);
    // minarets on top of towers
    for (const mx of [12, 76]) { r(c, mx, 8, 8, 26, '#d8bf92'); r(c, mx + 6, 8, 2, 26, D); r(c, mx - 1, 18, 10, 2, D); dome(c, mx + 4, 8, 4, '#d8bf92', L, D); r(c, mx + 3, 0, 2, 4, '#c9a94a'); r(c, mx + 2, 12, 4, 4, '#3a2a20'); }
  } });
  prop('ahwa', { w: 4, h: 3, solid: [[0, 1, 4, 1]], frames: 2, light: { x: 32, y: 20, r: 46, col: '255,200,130' }, draw(c, f) { // traditional coffeehouse
    r(c, 0, 8, 64, 10, '#6b3f22'); r(c, 0, 8, 64, 2, '#8b5a33');
    for (let i = 0; i < 16; i++) r(c, i * 4, 0, 4, 9, i % 2 ? '#1f7a5a' : '#f2e6cc');
    r(c, 2, 11, 60, 1, '#e8b64c');
    // mirror & teapot shelf
    r(c, 6, 12, 14, 5, '#d8d8d8'); r(c, 26, 12, 30, 5, '#4a2a15'); for (let i = 0; i < 6; i++) r(c, 28 + i * 5, 13, 2, 3, '#e8c46a');
    // tables + chairs
    for (const tx of [8, 34]) {
      r(c, tx + 4, 26, 12, 3, '#b8b8b8'); r(c, tx + 9, 29, 2, 8, '#888'); r(c, tx + 6, 24, 2, 2, '#c0392b'); r(c, tx + 11, 24, 2, 3, '#f2e6cc'); r(c, tx + 11, 24, 2, 1, '#7a3f12');
      r(c, tx, 30, 4, 2, '#8b5a33'); r(c, tx, 32, 1, 6, '#5b371d'); r(c, tx + 3, 32, 1, 6, '#5b371d');
      r(c, tx + 16, 30, 4, 2, '#8b5a33'); r(c, tx + 16, 32, 1, 6, '#5b371d'); r(c, tx + 19, 32, 1, 6, '#5b371d');
    }
    // shisha
    r(c, 58, 32, 4, 8, '#3fa1c1'); r(c, 59, 24, 2, 8, '#c99a3a'); r(c, 57, 22, 6, 2, '#888'); if (f) r(c, 58, 18, 3, 3, 'rgba(255,255,255,.6)'); else r(c, 59, 16, 3, 3, 'rgba(255,255,255,.45)');
  } });
  prop('kiosk', { w: 2, h: 2, solid: [[0, 1, 2, 1]], draw(c) {
    r(c, 1, 6, 30, 26, '#2d6c9e'); r(c, 1, 6, 30, 2, '#4a8fc4'); r(c, 0, 2, 32, 5, '#e74c3c'); r(c, 4, 3, 24, 2, '#fff');
    r(c, 4, 10, 24, 11, '#1b2a3a'); ['#e74c3c', '#f1c40f', '#2ecc71', '#e67e22', '#9b59b6'].forEach((cc, i) => { r(c, 5 + i * 5, 12, 3, 4, cc); r(c, 5 + i * 5, 17, 3, 3, U.shade(cc, -.3)); });
    r(c, 2, 22, 28, 4, '#c8c8c8'); r(c, 22, 24, 7, 8, '#e0e8f0'); r(c, 23, 25, 5, 6, '#b0d8ff');
  } });
  prop('cart', { w: 2, h: 2, solid: [[0, 1, 2, 1]], draw(c) { // عربية فول
    r(c, 2, 12, 28, 12, '#2e7d4f'); r(c, 2, 12, 28, 2, '#48a56c'); r(c, 4, 15, 24, 1, '#e8b64c'); r(c, 6, 17, 4, 4, '#fff'); r(c, 14, 17, 12, 4, '#e8b64c');
    r(c, 6, 4, 8, 8, '#c0c0c0'); r(c, 6, 4, 8, 2, '#e8e8e8'); r(c, 9, 1, 2, 3, '#999'); // قدرة الفول
    r(c, 18, 6, 10, 6, '#d18b47'); r(c, 18, 6, 10, 1, '#e8a868');
    circ(c, 8, 27, 3, '#333'); circ(c, 24, 27, 3, '#333'); circ(c, 8, 27, 1, '#999'); circ(c, 24, 27, 1, '#999');
  } });
  prop('microbus', { w: 3, h: 2, solid: [[0, 0, 3, 2]], draw(c) { // white Toyota microbus with blue stripe
    r(c, 2, 4, 44, 22, '#f2f2ee'); r(c, 2, 4, 44, 2, '#ffffff'); r(c, 44, 6, 2, 20, '#c8c8c4');
    r(c, 5, 7, 36, 7, '#2a3f55'); for (let i = 0; i < 5; i++) r(c, 5 + i * 8, 7, 1, 7, '#cfd8e0');
    r(c, 2, 16, 44, 3, '#2f6fbf'); r(c, 40, 20, 5, 3, '#ffd23f'); r(c, 3, 20, 4, 3, '#e74c3c');
    circ(c, 11, 27, 4, '#222'); circ(c, 37, 27, 4, '#222'); circ(c, 11, 27, 1, '#aaa'); circ(c, 37, 27, 1, '#aaa');
  } });
  prop('tuktuk', { w: 2, h: 2, solid: [[0, 1, 2, 1]], draw(c) {
    r(c, 4, 6, 24, 18, '#c0392b'); r(c, 4, 6, 24, 3, '#e05a49'); r(c, 6, 10, 9, 8, '#2a3f55'); r(c, 17, 10, 9, 8, '#2a3f55');
    r(c, 2, 4, 28, 3, '#222'); r(c, 6, 20, 20, 2, '#e8b64c'); circ(c, 8, 26, 3, '#222'); circ(c, 24, 26, 3, '#222'); circ(c, 16, 26, 3, '#222');
  } });
  prop('palm', { w: 1, h: 3, solid: [[0, 2, 1, 1]], frames: 3, draw(c, f) {
    const sw = [-1, 0, 1][f];
    for (let y = 14; y < 46; y++) { const x = 7 + Math.round(Math.sin(y / 9) * 1.2) + (y < 24 ? sw : 0); r(c, x, y, 3, 1, (y % 3) ? '#8b5a33' : '#6b3f22'); }
    const cx = 8 + sw, cy = 13;
    const fr = (dx, dy, len, col) => { for (let i = 0; i < len; i++) { const k = i / len; r(c, cx + Math.round(dx * i), cy + Math.round(dy * i + k * k * 6), 2, 2, col); } };
    fr(-1.1, -0.3, 9, '#2f7d32'); fr(1.1, -0.3, 9, '#2f7d32'); fr(-0.9, 0.2, 8, '#3f9a40'); fr(0.9, 0.2, 8, '#3f9a40'); fr(-0.3, -0.8, 7, '#4cae4c'); fr(0.4, -0.7, 7, '#2f7d32');
    r(c, cx - 2, cy + 1, 2, 3, '#a0522d'); r(c, cx + 1, cy + 2, 2, 3, '#8b4513'); // dates
  } });
  prop('tree', { w: 2, h: 3, solid: [[0, 2, 2, 1]], frames: 2, draw(c, f) {
    r(c, 13, 28, 6, 18, '#6b4226'); r(c, 13, 28, 2, 18, '#8b5a33');
    const o = f;
    circ(c, 16, 18, 13, '#2f6a2a'); circ(c, 10 + o, 14, 8, '#3f8a35'); circ(c, 22 - o, 15, 8, '#3f8a35'); circ(c, 16, 9, 8, '#4f9a40'); circ(c, 12, 8, 4, '#6cbf58');
    shadow(c, 4, 45, 24, 2);
  } });
  prop('bench', { w: 2, h: 1, solid: [[0, 0, 2, 1]], draw(c) { r(c, 2, 4, 28, 3, '#8b5a33'); r(c, 2, 8, 28, 3, '#a0683e'); r(c, 4, 11, 2, 5, '#333'); r(c, 26, 11, 2, 5, '#333'); } });
  prop('lamp', { w: 1, h: 3, solid: [[0, 2, 1, 1]], light: { x: 8, y: 5, r: 48, col: '255,236,180' }, draw(c) {
    r(c, 7, 6, 2, 40, '#3a3f48'); r(c, 5, 44, 6, 3, '#3a3f48'); r(c, 3, 2, 10, 3, '#3a3f48'); r(c, 4, 5, 8, 2, '#fff7c9');
  } });
  prop('sign', { w: 1, h: 1, solid: [[0, 0, 1, 1]], draw(c) { r(c, 7, 8, 2, 8, '#6b4226'); r(c, 1, 2, 14, 8, '#a0683e'); r(c, 1, 2, 14, 1, '#c98b55'); r(c, 3, 5, 10, 1, '#5b371d'); r(c, 3, 7, 7, 1, '#5b371d'); } });
  prop('plaque', { w: 1, h: 1, solid: [[0, 0, 1, 1]], frames: 2, draw(c, f) { // historical marker (gold glint)
    r(c, 6, 9, 4, 7, '#4a4a55'); r(c, 1, 1, 14, 10, '#2a2a40'); r(c, 2, 2, 12, 8, '#3f3f60'); r(c, 3, 3, 10, 1, '#e8b64c'); r(c, 3, 5, 8, 1, '#cfc7b4'); r(c, 3, 7, 9, 1, '#cfc7b4');
    if (f) r(c, 12, 2, 2, 2, '#fff');
  } });
  prop('rockb', { w: 2, h: 2, solid: [[0, 1, 2, 1]], draw(c, f, o) {
    const col = o.color || '#a8774e';
    ell(c, 16, 20, 14, 10, U.shade(col, -.25)); ell(c, 15, 18, 13, 9, col); ell(c, 11, 14, 6, 4, U.shade(col, .2));
  } });
  prop('cactus', { w: 1, h: 2, solid: [[0, 1, 1, 1]], draw(c) { r(c, 6, 6, 4, 26, '#4f8a3c'); r(c, 6, 6, 1, 26, '#6aa84f'); r(c, 2, 12, 3, 8, '#4f8a3c'); r(c, 2, 18, 4, 2, '#4f8a3c'); r(c, 11, 10, 3, 7, '#4f8a3c'); r(c, 10, 15, 3, 2, '#4f8a3c'); } });
  prop('umbrella', { w: 2, h: 2, solid: [[0, 1, 1, 1]], draw(c, f, o) {
    const col = o.color || '#e74c3c';
    r(c, 15, 8, 2, 22, '#ddd'); for (let i = 0; i < 6; i++) { const w = 2 + i * 2.4; r(c, 16 - w, 2 + i, w * 2, 1, (i % 2) ? col : '#fff'); }
    r(c, 2, 8, 28, 2, col); r(c, 20, 24, 10, 5, '#2c7fb8'); r(c, 20, 24, 10, 1, '#5fb3e0');
  } });

  // ---------------- Giza ----------------
  prop('pyramid', { solid: null, draw(c, f, o) {
    const W = this.w * T, Hh = this.h * T, cx = Math.floor(W / 2);
    const lit = o.lit || '#e8c47f', dark = o.dark || '#b98a4e';
    tri(c, cx, 0, Hh - 2, cx - 1, lit, dark);
    // courses of stone
    for (let y = 4; y < Hh - 2; y += 3) { const hw = Math.round((cx - 1) * y / (Hh - 2)); r(c, cx - hw, y, hw, 1, U.shade(lit, -.08)); r(c, cx, y, hw, 1, U.shade(dark, -.1)); }
    if (o.cap) tri(c, cx, 0, Math.floor(Hh * .14), Math.floor(cx * .14), '#f6e8c4', '#d8c08c'); // Khafre's casing cap
    // shadow on sand
    c.fillStyle = 'rgba(80,40,20,.25)'; r(c, cx, Hh - 3, cx, 3, 'rgba(80,40,20,.25)');
    if (o.door) { r(c, cx - 3, Hh - 14, 6, 8, '#3a2214'); r(c, cx - 4, Hh - 15, 8, 1, '#7a5530'); }
  } });
  // pyramid variants with sizes
  PR.pyramidL = Object.assign({}, PR.pyramid, { w: 13, h: 8, solid: [[2, 3, 9, 5], [1, 5, 11, 3], [0, 7, 13, 1]] });
  PR.pyramidM = Object.assign({}, PR.pyramid, { w: 11, h: 7, solid: [[2, 3, 7, 4], [1, 5, 9, 2], [0, 6, 11, 1]] });
  PR.pyramidS = Object.assign({}, PR.pyramid, { w: 5, h: 3, solid: [[1, 1, 3, 2], [0, 2, 5, 1]] });
  prop('sphinx', { w: 7, h: 4, solid: [[0, 2, 7, 2]], draw(c) {
    const s = '#d9b27a', D = '#a67f4c', L = '#efd29e';
    // body
    r(c, 4, 34, 104, 22, s); r(c, 4, 34, 104, 2, L); r(c, 4, 54, 104, 2, D);
    for (let x = 10; x < 104; x += 9) r(c, x, 36, 1, 18, D);
    // paws forward (to the right / east)
    r(c, 74, 48, 36, 8, s); r(c, 74, 48, 36, 1, L); r(c, 106, 48, 4, 8, D);
    // haunch
    ell(c, 14, 38, 12, 10, s); r(c, 2, 46, 24, 10, s);
    // head with nemes
    r(c, 66, 6, 22, 28, '#c8a56c'); tri(c, 77, 4, 34, 15, '#e2c48a', '#b08c56');
    for (let y = 12; y < 34; y += 3) r(c, 63, y, 28, 1, 'rgba(90,60,30,.35)');
    r(c, 70, 10, 14, 18, '#cfa86e'); r(c, 72, 15, 3, 2, '#3a2214'); r(c, 79, 15, 3, 2, '#3a2214'); r(c, 76, 19, 2, 4, D); r(c, 73, 24, 8, 1, D);
    r(c, 74, 28, 6, 6, '#b08c56'); // beard area (lost)
  } });
  prop('gem', { w: 12, h: 4, solid: [[0, 2, 12, 2]], frames: 2, draw(c, f) { // Grand Egyptian Museum: translucent alabaster triangulated facade
    const W = 192;
    r(c, 0, 14, W, 50, '#cdbb98');
    for (let i = 0; i < 24; i++) for (let j = 0; j < 3; j++) {
      const x = i * 8, y = 16 + j * 14;
      const up = (i + j) % 2 === 0;
      for (let k = 0; k < 12; k++) { const hw = up ? Math.round(k / 3) : Math.round((12 - k) / 3); r(c, x + 4 - hw, y + k, hw * 2, 1, H(i, j, 3) > .6 ? '#f2e6cc' : '#e0cfab'); }
    }
    r(c, 0, 10, W, 4, '#8f7d5d'); r(c, 0, 10, W, 1, '#bba87f');
    // giant entrance + glass
    r(c, 76, 34, 40, 30, '#3d4f5c'); for (let x = 78; x < 116; x += 6) r(c, x, 34, 1, 30, '#7fa6b8');
    r(c, 70, 30, 52, 4, '#5a4a36');
    // hieroglyph band (cartouche of the Museum)
    for (let i = 0; i < 22; i++) G.art.glyph(c, 4 + i * 8.6, 2, i, '#6b5636');
    if (f) r(c, 92, 36, 8, 2, '#fff'); // glint
  } });
  prop('camel', { w: 2, h: 2, solid: [[0, 1, 2, 1]], frames: 2, draw(c, f) {
    const s = '#c69a5c', D = '#9b723e';
    r(c, 6, 14, 16, 8, s); ell(c, 13, 13, 5, 4, s); ell(c, 13, 11, 3, 2, '#d8ac6c');
    r(c, 7, 21, 2, 10, D); r(c, 11, 21, 2, 10, s); r(c, 17, 21, 2, 10, D); r(c, 20, 21, 2, 10, s);
    r(c, 21, 8, 3, 10, s); r(c, 22, 5, 7, 4, s); r(c, 27, 7 + f, 3, 2, '#d8ac6c'); r(c, 25, 6, 1, 1, '#222');
    // colorful saddle
    r(c, 9, 10, 9, 3, '#c0392b'); r(c, 9, 13, 9, 1, '#e8b64c'); r(c, 10, 14, 1, 3, '#2c4fa8'); r(c, 16, 14, 1, 3, '#2c4fa8');
    r(c, 4, 15, 2, 6, D);
  } });
  prop('horse', { w: 2, h: 2, solid: [[0, 1, 2, 1]], frames: 2, draw(c, f) { // horse-drawn hantour
    r(c, 2, 8, 14, 14, '#2c2c34'); r(c, 2, 8, 14, 2, '#e8b64c'); circ(c, 8, 25, 5, '#5b371d'); circ(c, 8, 25, 3, '#2a1a10');
    r(c, 16, 14, 12, 7, '#7a4a2a'); r(c, 26, 8, 4, 8, '#7a4a2a'); r(c, 27, 7, 4, 3, '#6a3a1a'); r(c, 29, 9 + f, 1, 1, '#000');
    r(c, 17, 21, 2, 9, '#5a3218'); r(c, 25, 21, 2, 9, '#5a3218'); r(c, 26, 6, 2, 3, '#c0392b');
  } });

  // ---------------- Alexandria ----------------
  prop('qaitbay', { w: 9, h: 6, solid: [[0, 3, 9, 3]], frames: 2, light: { x: 72, y: 10, r: 60, col: '255,240,180' }, draw(c, f) { // 1477 citadel on the Pharos site
    const s = '#e0cfae', D = '#b5a07a', L = '#f3e7cc';
    r(c, 0, 52, 144, 44, s); r(c, 0, 52, 144, 2, L); for (let i = 0; i < 18; i++) r(c, i * 8, 48, 5, 4, s); // crenellations
    for (const tx of [0, 128]) { r(c, tx, 40, 16, 56, s); r(c, tx + 12, 40, 4, 56, D); for (let i = 0; i < 3; i++) r(c, tx + i * 6, 36, 4, 4, s); }
    // keep
    r(c, 44, 18, 56, 60, s); r(c, 44, 18, 56, 2, L); r(c, 96, 18, 4, 60, D); for (let i = 0; i < 7; i++) r(c, 44 + i * 8, 14, 5, 4, s);
    for (const tx of [40, 96]) { r(c, tx, 12, 10, 66, L); r(c, tx + 7, 12, 3, 66, D); }
    r(c, 64, 52, 16, 26, '#3a2a20'); dome(c, 72, 52, 8, '#3a2a20', '#3a2a20', '#3a2a20');
    for (let i = 0; i < 3; i++) r(c, 52 + i * 16, 30, 4, 8, '#3a2a20');
    // small mosque-minaret on top (as in Qaitbay)
    r(c, 68, 0, 8, 14, L); dome(c, 72, 2, 4, '#d6c7a6', '#fff', D);
    // lighthouse ghost-beam (memory of the Pharos)
    if (f) { c.fillStyle = 'rgba(255,245,200,.15)'; c.beginPath(); c.moveTo(72, 4); c.lineTo(0, 0); c.lineTo(0, 12); c.fill(); }
    r(c, 0, 94, 144, 2, 'rgba(0,0,0,.25)');
  } });
  prop('biblio', { w: 10, h: 4, solid: [[0, 1, 10, 3]], draw(c) { // Bibliotheca Alexandrina – tilted sun-disc roof, granite wall carved with scripts of the world
    r(c, 0, 26, 160, 38, '#8f8a86'); r(c, 0, 26, 160, 2, '#b8b2ad');
    // carved letters of many alphabets
    const chars = 'أبجΔΣΩ𓂀𓋹ABא文ञ';
    c.fillStyle = '#5e5955'; c.font = '7px serif'; c.textBaseline = 'top';
    for (let i = 0; i < 40; i++) { c.fillText(chars[i % chars.length], 3 + (i % 20) * 8, 32 + Math.floor(i / 20) * 12); }
    // the tilted glass disc
    for (let y = 0; y < 26; y++) { const w = 160 - y * 1.2; r(c, 0, 25 - y, Math.max(0, w - (25 - y) * 2.5), 1, y % 3 ? '#9bc4d8' : '#6f9db5'); }
    r(c, 0, 24, 160, 2, '#4f6f80');
    r(c, 120, 48, 30, 16, '#3a3f48'); for (let x = 122; x < 150; x += 5) r(c, x, 48, 1, 16, '#6f8a99');
  } });
  prop('tram', { w: 4, h: 2, solid: [[0, 0, 4, 2]], draw(c, f, o) {
    const col = o.color || '#f2c230', D = U.shade(col, -.25);
    r(c, 1, 6, 62, 20, col); r(c, 1, 6, 62, 2, U.shade(col, .3)); r(c, 1, 20, 62, 2, '#2c4fa8'); r(c, 60, 8, 3, 18, D);
    for (let i = 0; i < 6; i++) r(c, 4 + i * 10, 10, 7, 7, '#2a3f55');
    r(c, 30, 0, 2, 6, '#333'); r(c, 24, 0, 14, 1, '#333');
    circ(c, 12, 27, 3, '#222'); circ(c, 50, 27, 3, '#222');
  } });
  prop('felucca', { w: 3, h: 3, frames: 2, solid: [[0, 2, 3, 1]], draw(c, f, o) {
    const b = f;
    // hull
    for (let i = 0; i < 6; i++) r(c, 4 + i, 36 + i + b, 40 - i * 2, 1, i < 2 ? '#d35400' : '#8b4513');
    r(c, 6, 34 + b, 36, 2, '#2c4fa8');
    // mast & huge lateen sail
    r(c, 23, 6 + b, 2, 30, '#5b371d');
    for (let y = 0; y < 28; y++) { const w = Math.round(y * .9); r(c, 24 - w * .2, 4 + y + b, w, 1, y % 6 ? '#f4efe4' : '#e0d8c8'); }
    c.fillStyle = '#6b4226'; for (let i = 0; i < 26; i++) r(c, 23 - i * .8 + 16, 2 + i * 1.2 + b, 1, 1, '#6b4226');
    if (o.flag) r(c, 23, 3 + b, 5, 3, '#c0392b');
  } });
  prop('cruise', { w: 7, h: 3, frames: 2, solid: [[0, 1, 7, 2]], draw(c, f) {
    const b = f;
    r(c, 2, 26 + b, 108, 14, '#f6f6f2'); r(c, 2, 36 + b, 108, 4, '#2c4fa8'); for (let i = 0; i < 4; i++) r(c, 2 + i, 40 + b + i * 0, 108 - i * 2, 1, '#1d3f8f');
    r(c, 10, 14 + b, 90, 12, '#e8e8e2'); r(c, 18, 6 + b, 70, 8, '#dcdcd6');
    for (let i = 0; i < 13; i++) r(c, 12 + i * 7, 17 + b, 4, 5, '#2a3f55');
    for (let i = 0; i < 9; i++) r(c, 22 + i * 7, 8 + b, 4, 4, '#2a3f55');
    r(c, 40, 0 + b, 6, 6, '#c0392b'); r(c, 18, 4 + b, 70, 2, '#e8b64c');
    for (let i = 0; i < 15; i++) r(c, 6 + i * 7, 30 + b, 4, 4, '#3a5068');
  } });

  // ---------------- Siwa ----------------
  prop('shali', { w: 9, h: 6, solid: [[0, 2, 9, 4]], draw(c) { // 13th-c. kershef (salt-mud) fortress, melted by the 1926 rains
    const s = '#b89062', D = '#8a6844', L = '#d4ad7e';
    const rnd = G.U.rng(1203);
    for (let x = 0; x < 144; x += 2) {
      const top = 12 + Math.round(Math.sin(x / 13) * 8 + Math.sin(x / 5) * 3 + rnd() * 3) + (x < 20 || x > 124 ? 20 : 0);
      r(c, x, top, 2, 96 - top, s); r(c, x, top, 2, 2, L);
      if (rnd() > .85) r(c, x, top + 6 + rnd() * 30, 2, 40 + rnd() * 20, D);
    }
    for (let i = 0; i < 14; i++) { const x = 8 + Math.floor(rnd() * 124), y = 30 + Math.floor(rnd() * 50); r(c, x, y, 4, 5, '#3a2814'); r(c, x, y, 4, 1, D); }
    r(c, 64, 70, 14, 26, '#3a2814'); dome(c, 71, 70, 7, '#3a2814', '#3a2814', '#3a2814');
    // palm logs sticking out
    for (let i = 0; i < 8; i++) r(c, 10 + i * 16, 44 + (i % 3) * 9, 5, 2, '#5b371d');
  } });
  prop('oracle', { w: 6, h: 5, solid: [[0, 2, 6, 3]], draw(c) { // Temple of the Oracle of Amun, Aghurmi rock
    const s = '#cba675', D = '#97754c', L = '#e3c391';
    // rock mound
    for (let x = 0; x < 96; x++) { const t = 30 + Math.round(Math.abs(x - 48) * .35 + Math.sin(x / 4) * 1.5); r(c, x, t, 1, 80 - t, x % 7 ? '#b48a5c' : '#9c7448'); }
    // temple walls
    r(c, 24, 10, 48, 34, s); r(c, 24, 10, 48, 2, L); r(c, 68, 10, 4, 34, D); for (let y = 16; y < 44; y += 6) r(c, 24, y, 48, 1, D);
    r(c, 42, 22, 12, 22, '#3a2814');
    // broken tops
    for (let i = 0; i < 6; i++) r(c, 24 + i * 8, 6 + (i % 2) * 3, 6, 5, s);
    r(c, 26, 14, 6, 6, '#3a2814'); r(c, 62, 14, 6, 6, '#3a2814');
  } });
  prop('spring', { w: 4, h: 3, solid: [[0, 0, 4, 3]], frames: 4, draw(c, f) { // Cleopatra's spring (Ain Juba)
    ell(c, 32, 26, 30, 18, '#a8916a'); ell(c, 32, 25, 27, 16, '#c9b089'); ell(c, 32, 25, 23, 13, '#1b7fa8');
    ell(c, 32, 25, 21, 11, '#2aa3c8');
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + f * .4; r(c, 32 + Math.cos(a) * 12, 25 + Math.sin(a) * 6, 2, 1, '#b8ecff'); }
    // bubbles rising from the spring
    for (let i = 0; i < 4; i++) { const y = 30 - ((f * 3 + i * 5) % 12); r(c, 26 + i * 4, y, 1, 1, '#fff'); }
  } });

  // ---------------- Luxor / Upper Egypt ----------------
  prop('column', { w: 1, h: 5, solid: [[0, 4, 1, 1]], draw(c, f, o) { // papyrus-bundle column, Great Hypostyle Hall
    const s = '#d4b386', D = '#a88554', L = '#e8cda0';
    r(c, 1, 14, 14, 66, s); r(c, 1, 14, 3, 66, L); r(c, 12, 14, 3, 66, D);
    for (let y = 22; y < 78; y += 9) { G.art.glyph(c, 5, y, Math.floor(H(y, o.seed || 1, 2) * 8), H(y, 3, o.seed || 1) > .5 ? '#2c4fa8' : '#a8392b'); }
    // papyrus capital (open)
    for (let y = 0; y < 14; y++) { const w = 7 + Math.round((14 - y) * .5); r(c, 8 - w, y, w * 2, 1, y < 3 ? '#e8cda0' : s); }
    r(c, 0, 4, 16, 1, '#2f8a6a'); r(c, 0, 8, 16, 1, '#a8392b');
    r(c, 0, 78, 16, 2, D);
  } });
  prop('pylon', { w: 10, h: 6, solid: [[0, 2, 4, 4], [6, 2, 4, 4]], draw(c) { // Karnak first pylon with flagpoles
    const s = '#d4b386', D = '#a88554', L = '#e8cda0';
    for (const [x0, flip] of [[0, 0], [96, 1]]) {
      for (let y = 10; y < 96; y++) { const inset = Math.round((96 - y) * .12); const x = flip ? x0 : x0 + inset; const w = 64 - inset; r(c, x, y, w, 1, s); r(c, flip ? x0 + w - 3 : x, y, 3, 1, flip ? D : L); }
      r(c, flip ? x0 : x0 + 10, 8, 54, 3, D);
      for (let i = 0; i < 4; i++) G.art.glyph(c, (flip ? x0 + 8 : x0 + 20) + i * 9, 40, i + 2, '#8a6a3c');
      for (let i = 0; i < 2; i++) { const fx = flip ? x0 + 12 + i * 18 : x0 + 28 + i * 18; r(c, fx, 0, 2, 90, '#6b4226'); r(c, fx + 2, 2, 8, 5, i ? '#2c4fa8' : '#c0392b'); }
    }
    r(c, 64, 30, 32, 66, '#2b1f17'); r(c, 62, 26, 36, 6, s); r(c, 62, 26, 36, 1, L); // gateway
  } });
  prop('ramsphinx', { w: 1, h: 2, solid: [[0, 1, 1, 1]], draw(c) { // criosphinx (ram-headed) – Avenue of Sphinxes
    const s = '#cfae7f', D = '#a08050';
    r(c, 0, 24, 16, 8, '#b8986a'); r(c, 0, 24, 16, 1, '#e3c391');
    r(c, 2, 14, 12, 10, s); r(c, 2, 14, 12, 1, '#e3c391'); r(c, 11, 14, 3, 10, D);
    r(c, 3, 4, 8, 10, s); circ(c, 4, 9, 3, D); circ(c, 4, 9, 1, s); r(c, 6, 6, 1, 1, '#3a2214');
  } });
  prop('obelisk', { w: 1, h: 6, solid: [[0, 5, 1, 1]], draw(c) {
    const s = '#c97f6b', D = '#9a5a4a', L = '#e3a08b'; // Aswan red granite
    for (let y = 8; y < 92; y++) { const hw = 4 + Math.round((y - 8) * .02); r(c, 8 - hw, y, hw, 1, L); r(c, 8, y, hw, 1, D); }
    tri(c, 8, 0, 8, 4, '#f2d06b', '#c9a94a');
    for (let y = 14; y < 86; y += 8) G.art.glyph(c, 6, y, y, '#6a3a2a');
    r(c, 1, 92, 14, 4, '#8a6a4a');
  } });
  prop('colossus', { w: 3, h: 5, solid: [[0, 3, 3, 2]], draw(c) { // seated pharaoh (Colossi of Memnon / Abu Simbel style)
    const s = '#c9a473', D = '#9b7a4d', L = '#e2c391';
    r(c, 4, 60, 40, 20, '#a8885c'); r(c, 4, 60, 40, 2, L); // throne base
    r(c, 8, 40, 32, 22, s); r(c, 8, 40, 32, 2, L); r(c, 36, 40, 4, 22, D); // lap / legs
    r(c, 12, 58, 8, 18, s); r(c, 28, 58, 8, 18, s); // shins
    r(c, 12, 18, 24, 24, s); r(c, 10, 30, 6, 12, s); r(c, 32, 30, 6, 12, s); // torso, arms
    tri(c, 24, 2, 22, 13, '#d8b67e', '#a8845a'); r(c, 17, 6, 14, 14, s); // nemes
    r(c, 19, 10, 3, 2, '#3a2214'); r(c, 26, 10, 3, 2, '#3a2214'); r(c, 22, 16, 4, 6, D); // eyes & beard
    for (let y = 22; y < 30; y += 2) r(c, 18, y, 12, 1, 'rgba(90,60,30,.25)');
  } });
  prop('tombdoor', { w: 3, h: 3, solid: [[0, 0, 1, 3], [2, 0, 1, 3], [1, 0, 1, 2]], draw(c) {
    r(c, 0, 0, 48, 48, '#a8774e'); r(c, 0, 0, 48, 3, '#c99868');
    r(c, 12, 10, 24, 38, '#d4b386'); r(c, 16, 16, 16, 32, '#140c08'); r(c, 12, 10, 24, 3, '#e8cda0');
    G.art.glyph(c, 14, 3, 7, '#8a3a2a'); G.art.glyph(c, 21, 3, 1, '#2c4fa8'); G.art.glyph(c, 28, 3, 0, '#8a3a2a');
  } });
  prop('balloon', { w: 2, h: 3, sky: true, frames: 1, draw(c, f, o) {
    const col = o.color || '#e74c3c', col2 = o.color2 || '#f1c40f';
    for (let y = 0; y < 26; y++) { const hw = Math.round(Math.sin(Math.min(1, (y + 4) / 26) * Math.PI) * 13); for (let x = -hw; x < hw; x++) r(c, 16 + x, y, 1, 1, ((x + 20) >> 2) % 2 ? col : col2); }
    r(c, 10, 26, 1, 8, '#5b371d'); r(c, 21, 26, 1, 8, '#5b371d'); r(c, 11, 34, 10, 7, '#8b5a33'); r(c, 11, 34, 10, 1, '#b07a4a');
  } });
  prop('torch', { w: 1, h: 2, frames: 3, solid: [[0, 1, 1, 1]], light: { x: 8, y: 6, r: 56, col: '255,170,90' }, draw(c, f) {
    r(c, 6, 12, 4, 18, '#5b371d'); r(c, 4, 10, 8, 3, '#8a6a4a');
    const h = [6, 8, 7][f];
    r(c, 5, 10 - h, 6, h, '#ff8c2a'); r(c, 6, 11 - h, 4, h - 1, '#ffd35a'); r(c, 7, 12 - h + 2, 2, h - 3, '#fff6c8');
  } });
  prop('sarcophagus', { w: 2, h: 2, solid: [[0, 0, 2, 2]], frames: 2, light: { x: 16, y: 16, r: 40, col: '255,210,110' }, draw(c, f) {
    r(c, 2, 6, 28, 24, '#a8853a'); r(c, 4, 4, 24, 24, '#e8b64c'); r(c, 4, 4, 24, 2, '#ffe39a');
    r(c, 10, 6, 12, 10, '#1d3f8f'); r(c, 12, 8, 8, 6, '#e8b64c'); r(c, 13, 10, 2, 1, '#000'); r(c, 17, 10, 2, 1, '#000');
    for (let i = 0; i < 4; i++) r(c, 6, 18 + i * 2, 20, 1, i % 2 ? '#1d3f8f' : '#3fc1b0');
    if (f) r(c, 24, 6, 2, 2, '#fff');
  } });

  // ---------------- Aswan / Nubia ----------------
  prop('nubian', { w: 4, h: 3, solid: [[0, 1, 4, 2]], draw(c, f, o) { // painted Nubian house (Gharb Soheil)
    const col = o.color || '#f4efe4', acc = o.acc || '#2f7fd0', acc2 = o.acc2 || '#f2c230';
    r(c, 0, 14, 64, 34, col); r(c, 0, 14, 64, 2, '#ffffff'); r(c, 61, 14, 3, 34, U.shade(col, -.15));
    dome(c, 14, 14, 9, '#efe6d2', '#fff', '#cfc3a8'); dome(c, 50, 14, 7, '#efe6d2', '#fff', '#cfc3a8');
    // geometric painted band – triangles & diamonds
    r(c, 0, 20, 64, 6, acc); for (let i = 0; i < 16; i++) { r(c, i * 4 + 1, 21 + (i % 2), 2, 2, acc2); }
    for (let i = 0; i < 8; i++) { tri(c, 4 + i * 8, 28, 32, 3, acc2); }
    // arched blue door with crocodile above (Nubian protective charm)
    r(c, 24, 30, 16, 18, acc); dome(c, 32, 31, 8, acc, acc, acc); r(c, 27, 33, 10, 15, '#7a4a2a'); r(c, 31, 33, 1, 15, '#5a321a');
    r(c, 25, 16, 14, 3, '#4f6b3a'); r(c, 37, 15, 4, 2, '#4f6b3a'); r(c, 23, 18, 2, 2, '#4f6b3a');
    r(c, 6, 32, 8, 8, '#3a5068'); r(c, 50, 32, 8, 8, '#3a5068'); for (let i = 0; i < 3; i++) { r(c, 7 + i * 3, 32, 1, 8, acc2); r(c, 51 + i * 3, 32, 1, 8, acc2); }
  } });
  prop('philae', { w: 8, h: 5, solid: [[0, 2, 8, 3]], draw(c) { // Temple of Isis at Philae (rescued 1977–80 to Agilkia)
    const s = '#dcc29a', D = '#b09468', L = '#efdcb8';
    for (const [x0, fl] of [[0, 0], [80, 1]]) {
      for (let y = 6; y < 80; y++) { const inset = Math.round((80 - y) * .1); const x = fl ? x0 : x0 + inset; r(c, x, y, 48 - inset, 1, s); }
      // Isis & Horus reliefs
      r(c, (fl ? x0 + 10 : x0 + 18), 26, 2, 30, D); r(c, (fl ? x0 + 6 : x0 + 14), 24, 10, 6, D); circ(c, (fl ? x0 + 11 : x0 + 19), 20, 3, D);
      r(c, (fl ? x0 + 24 : x0 + 32), 30, 2, 26, D); circ(c, (fl ? x0 + 25 : x0 + 33), 26, 3, D);
    }
    r(c, 48, 26, 32, 54, '#2b1f17'); r(c, 46, 22, 36, 6, s); r(c, 46, 22, 36, 1, L);
    for (let i = 0; i < 128; i += 6) r(c, i, 4, 4, 3, D);
  } });
  prop('abusimbel', { w: 12, h: 6, solid: [[0, 0, 5, 6], [7, 0, 5, 6], [5, 0, 2, 4]], draw(c) { // Great Temple of Ramesses II
    const cliffC = '#c48a5a', D = '#9a6a42';
    r(c, 0, 0, 192, 96, cliffC); for (let y = 0; y < 96; y += 7) r(c, 0, y, 192, 1, D);
    r(c, 8, 6, 176, 90, '#d4a272'); r(c, 8, 6, 176, 3, '#e8c08e');
    // baboon frieze on top
    for (let i = 0; i < 22; i++) { r(c, 12 + i * 8, 8, 5, 6, '#a87a4a'); circ(c, 14 + i * 8, 8, 2, '#a87a4a'); }
    // 4 colossi
    for (let i = 0; i < 4; i++) {
      const x = 12 + i * 44 + (i > 1 ? 4 : 0);
      if (i === 1) { // the fallen head (earthquake c.27 BC)
        r(c, x + 4, 66, 30, 30, '#c9986a'); r(c, x + 10, 50, 20, 16, '#c9986a'); ell(c, x + 16, 90, 7, 5, '#c9986a');
      } else {
        tri(c, x + 19, 16, 36, 12, '#e0b47e', '#b0844e'); r(c, x + 12, 22, 14, 14, '#d8a872'); r(c, x + 14, 26, 3, 2, '#3a2214'); r(c, x + 21, 26, 3, 2, '#3a2214'); r(c, x + 17, 32, 4, 6, '#a87a4a');
        r(c, x + 8, 38, 24, 24, '#d8a872'); r(c, x + 4, 60, 32, 12, '#d0a06a'); r(c, x + 8, 72, 8, 24, '#d8a872'); r(c, x + 24, 72, 8, 24, '#d8a872');
      }
      r(c, x + 2, 12, 36, 4, '#c94f3a'); // double crown hint
    }
    // entrance & Ra-Horakhty niche
    r(c, 86, 60, 20, 36, '#120a06'); r(c, 90, 36, 12, 18, '#a87a4a'); circ(c, 96, 34, 4, '#e8b64c');
  } });

  // ---------------- Sinai ----------------
  prop('monastery', { w: 10, h: 6, solid: [[0, 2, 10, 4]], draw(c) { // St Catherine's (6th c., Justinian) — granite walls, bell tower, the Burning Bush
    const s = '#c79a74', D = '#9a6e4f', L = '#ddb48e';
    r(c, 0, 34, 160, 62, s); r(c, 0, 34, 160, 2, L); for (let y = 40; y < 96; y += 6) for (let x = (y % 12 ? 0 : 6); x < 160; x += 12) r(c, x, y, 1, 6, D);
    for (let i = 0; i < 20; i++) r(c, i * 8, 30, 5, 4, s);
    // basilica roof + bell tower
    r(c, 40, 16, 60, 18, '#b0866a'); for (let y = 16; y < 34; y += 3) r(c, 40, y, 60, 1, '#8a6450');
    r(c, 104, 0, 16, 34, '#e0c8a8'); r(c, 104, 0, 16, 2, '#fff'); r(c, 108, 8, 8, 10, '#3a2a20'); r(c, 111, 10, 2, 5, '#e8b64c'); r(c, 111, -2, 2, 6, '#3a2a20'); r(c, 109, 0, 6, 1, '#3a2a20');
    // the Fatimid mosque minaret inside the walls (yes, really)
    r(c, 26, 6, 8, 28, '#e7d6bc'); dome(c, 30, 7, 4, '#e7d6bc', '#fff', '#bba78c');
    // burning bush (green, glowing)
    circ(c, 70, 44, 9, '#3f8a35'); circ(c, 66, 41, 5, '#5aa648'); circ(c, 75, 42, 4, '#6cbf58');
    r(c, 70, 66, 20, 30, '#3a2a20'); dome(c, 80, 66, 10, '#3a2a20', '#3a2a20', '#3a2a20');
  } });
  prop('tent', { w: 4, h: 2, solid: [[0, 0, 4, 1]], frames: 2, light: { x: 54, y: 22, r: 40, col: '255,160,80' }, draw(c, f) { // Bedouin goat-hair tent (بيت الشعر)
    r(c, 2, 6, 44, 18, '#2e2622'); for (let x = 2; x < 46; x += 4) r(c, x, 6, 1, 18, '#3c322c'); r(c, 0, 4, 48, 3, '#3c322c');
    r(c, 4, 18, 40, 6, '#a8392b'); for (let i = 0; i < 10; i++) r(c, 5 + i * 4, 20, 2, 2, '#e8b64c');
    // fire & teapot
    r(c, 50, 24, 10, 2, '#5b371d'); r(c, 52, 18 - f, 6, 6 + f, '#ff8c2a'); r(c, 54, 20 - f, 2, 4, '#ffd35a'); r(c, 52, 14, 6, 4, '#444'); r(c, 58, 15, 2, 1, '#444');
  } });

  // ---------------- New Administrative Capital ----------------
  prop('iconic', { w: 4, h: 15, solid: [[0, 13, 4, 2]], frames: 2, light: { x: 32, y: 6, r: 70, col: '170,200,255' }, draw(c, f) { // Iconic Tower (~394 m)
    const W = 64, Hh = 240;
    for (let y = 0; y < Hh; y++) {
      const k = y / Hh, hw = Math.round(6 + 22 * Math.pow(k, .8));
      const cx = W / 2;
      r(c, cx - hw, y, hw, 1, '#9fb9d6'); r(c, cx, y, hw, 1, '#5d7896');
      // vertical fins evoke a pharaonic obelisk/lotus
      r(c, cx - Math.round(hw * .5), y, 1, 1, '#d8e6f4'); r(c, cx + Math.round(hw * .5), y, 1, 1, '#405874');
      if (y % 6 === 0) { r(c, cx - hw, y, hw * 2, 1, '#2f4660'); }
      if (y % 6 === 3 && H(y, 1, 7) > .55) r(c, cx - hw + 3 + Math.floor(H(y, 2) * (hw * 2 - 6)), y - 1, 2, 2, '#ffe9a0');
    }
    r(c, 30, 0, 4, 8, '#d8e6f4'); if (f) circ(c, 32, 1, 2, '#ff4d4d');
    r(c, 0, 232, 64, 8, '#2f4660');
  } });
  prop('glass', { w: 2, h: 7, solid: [[0, 5, 2, 2]], draw(c, f, o) {
    const col = o.color || '#3d6a8a', L = U.shade(col, .25), D = U.shade(col, -.3);
    const top = o.top || 10;
    r(c, 2, top, 28, 112 - top, col); r(c, 2, top, 4, 112 - top, L); r(c, 26, top, 4, 112 - top, D);
    for (let y = top + 3; y < 108; y += 5) for (let x = 6; x < 26; x += 4) r(c, x, y, 2, 3, H(x, y, o.seed || 3) > .8 ? '#ffe9a0' : U.shade(col, .1));
    r(c, 0, top - 2, 32, 2, D);
  } });
  prop('cathedral', { w: 6, h: 6, solid: [[0, 3, 6, 3]], draw(c) { // Cathedral of the Nativity of Christ (2019)
    const s = '#f4f0e8', D = '#cfc6b4', L = '#ffffff';
    r(c, 6, 46, 84, 50, s); r(c, 86, 46, 4, 50, D);
    dome(c, 48, 46, 22, '#e8b64c', '#ffe39a', '#b88a2c'); r(c, 47, 14, 2, 10, '#e8b64c'); r(c, 44, 17, 8, 2, '#e8b64c');
    for (const dx of [20, 76]) { dome(c, dx, 46, 8, '#e8b64c', '#ffe39a', '#b88a2c'); r(c, dx - 1, 34, 2, 4, '#e8b64c'); r(c, dx - 2, 35, 4, 1, '#e8b64c'); }
    for (let i = 0; i < 5; i++) { r(c, 14 + i * 16, 60, 8, 18, '#5a7aa8'); dome(c, 18 + i * 16, 60, 4, '#5a7aa8', '#5a7aa8', '#5a7aa8'); }
    r(c, 40, 74, 16, 22, '#6b4226'); dome(c, 48, 74, 8, '#6b4226', '#6b4226', '#6b4226');
  } });
  prop('fountain', { w: 3, h: 3, solid: [[0, 1, 3, 2]], frames: 4, draw(c, f) {
    ell(c, 24, 34, 22, 10, '#cfcac0'); ell(c, 24, 33, 19, 8, '#3aa0d8'); ell(c, 24, 33, 15, 6, '#5fc0ee');
    r(c, 22, 14, 4, 18, '#cfcac0');
    for (let i = 0; i < 5; i++) { const a = (i - 2) * .6, ph = (f + i) % 4; r(c, 24 + Math.sin(a) * (4 + ph * 3), 10 + ph * 4 + Math.abs(a) * 3, 2, 2, '#bfeaff'); }
    r(c, 23, 6, 2, 8, '#bfeaff');
  } });
  prop('flagpole', { w: 1, h: 4, solid: [[0, 3, 1, 1]], frames: 3, draw(c, f) { // Egyptian flag
    r(c, 2, 0, 2, 64, '#ccc');
    const wv = [0, 1, 2][f];
    for (let x = 0; x < 12; x++) { const dy = Math.round(Math.sin(x / 3 + wv) * 1); r(c, 4 + x, 2 + dy, 1, 3, '#ce1126'); r(c, 4 + x, 5 + dy, 1, 3, '#ffffff'); r(c, 4 + x, 8 + dy, 1, 3, '#111111'); }
    r(c, 9, 5 + Math.round(Math.sin(5 / 3 + wv)), 2, 2, '#c09300'); // eagle of Saladin (tiny)
  } });

  // ---------------- interiors ----------------
  prop('shelf', { w: 2, h: 2, solid: [[0, 1, 2, 1]], draw(c, f, o) {
    r(c, 0, 0, 32, 30, '#6b4226'); r(c, 2, 2, 28, 26, '#4a2c18');
    for (let s = 0; s < 3; s++) { r(c, 2, 10 + s * 9, 28, 1, '#8b5a33'); for (let i = 0; i < 4; i++) { const cc = ['#e8b64c', '#3fc1b0', '#c0392b', '#2c4fa8', '#e9d39b'][(i + s + (o.seed || 0)) % 5]; r(c, 4 + i * 7, 4 + s * 9, 4, 6, cc); r(c, 4 + i * 7, 4 + s * 9, 4, 1, U.shade(cc, .3)); } }
  } });
  prop('table', { w: 2, h: 1, solid: [[0, 0, 2, 1]], draw(c) { r(c, 1, 2, 30, 8, '#8b5a33'); r(c, 1, 2, 30, 2, '#b07a4a'); r(c, 3, 10, 2, 6, '#5b371d'); r(c, 27, 10, 2, 6, '#5b371d'); r(c, 12, 0, 4, 3, '#e8b64c'); r(c, 20, 0, 3, 3, '#fff'); } });
  prop('bed', { w: 1, h: 2, solid: [[0, 0, 1, 2]], draw(c) { r(c, 1, 2, 14, 28, '#6b4226'); r(c, 2, 3, 12, 6, '#fff'); r(c, 2, 9, 12, 20, '#2c4fa8'); for (let i = 0; i < 3; i++) r(c, 2, 12 + i * 5, 12, 1, '#e8b64c'); } });
  prop('statuette', { w: 1, h: 2, solid: [[0, 1, 1, 1]], draw(c) { // Bastet cat statue
    r(c, 3, 26, 10, 6, '#8b5a33'); r(c, 5, 12, 6, 14, '#1d1d24'); circ(c, 8, 10, 3, '#1d1d24'); r(c, 5, 5, 2, 3, '#1d1d24'); r(c, 9, 5, 2, 3, '#1d1d24'); r(c, 7, 9, 1, 1, '#e8b64c'); r(c, 9, 9, 1, 1, '#e8b64c'); r(c, 5, 15, 6, 1, '#e8b64c');
  } });
  prop('plant', { w: 1, h: 2, solid: [[0, 1, 1, 1]], draw(c) { r(c, 4, 22, 8, 9, '#b0603a'); r(c, 4, 22, 8, 2, '#d0805a'); circ(c, 8, 16, 6, '#3f8a35'); circ(c, 6, 13, 3, '#5aa648'); } });
  prop('counter', { w: 3, h: 1, solid: [[0, 0, 3, 1]], draw(c) { r(c, 0, 0, 48, 16, '#7b4c2b'); r(c, 0, 0, 48, 3, '#bb8152'); r(c, 6, 5, 36, 1, '#5b371d'); r(c, 30, -2, 8, 4, '#e8b64c'); } });
  prop('rug', { w: 3, h: 2, flat: true, draw(c) { r(c, 0, 2, 48, 28, '#9c2a2a'); r(c, 3, 5, 42, 22, '#c2432f'); r(c, 18, 10, 12, 12, '#e8b64c'); r(c, 22, 14, 4, 4, '#1d3f8f'); for (let i = 0; i < 12; i++) r(c, i * 4, 0, 2, 2, '#e8b64c'); } });

  // ---------------- the seal altar ----------------
  prop('altar', { w: 2, h: 3, solid: [[0, 2, 2, 1]], frames: 6, light: { x: 16, y: 14, r: 64, col: '255,215,120' }, draw(c, f, o) {
    const col = o.color || '#e8b64c';
    r(c, 2, 34, 28, 14, '#5a4a3a'); r(c, 2, 34, 28, 2, '#8a7a68'); r(c, 6, 30, 20, 4, '#6e5b49');
    G.art.glyph(c, 6, 39, 1, '#e8b64c'); G.art.glyph(c, 20, 39, 7, '#e8b64c');
    if (!o.empty) {
      const by = 12 + Math.round(Math.sin(f / 6 * Math.PI * 2) * 2);
      c.globalAlpha = .35; circ(c, 16, by, 11, col); c.globalAlpha = 1;
      G.art.sealIcon(c, 8, by - 8, o.seal || 0, 16);
    }
  } });
})();
