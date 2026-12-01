'use strict';
// ============================================================
//  Scenery — layered parallax backdrops for battles & title.
//  Following the game-assets-enhancement recipe:
//   • one sprite = one object (every mountain, house, palm is its own piece)
//   • procedural placement: slot + deterministic hash → variant, jitter,
//     size wobble, skip; adjacent slots never repeat a variant
//   • one constant world clock drives every layer (offset = worldX × factor)
//   • aerial perspective: far layers paler / hazier / unoutlined
//   • light from the top-left on every piece (see STYLE.md)
// ============================================================
(function () {
  const SC = G.scenery = {};
  const cache = new Map();
  const hash = (a, b) => G.U.hash(a, b, 77);

  // ------------------------------------------------------------ painters
  // each: { w, h, draw(c, rnd, v) } in logical px; bottom of the box = ground contact
  const P = {};
  const K = c => ({
    poly(pts, f) { c.fillStyle = f; c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); c.fill(); },
    rect(x, y, w, h, f) { c.fillStyle = f; c.fillRect(x, y, w, h); },
    ell(x, y, rx, ry, f) { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); },
    lin(x0, y0, x1, y1, a, b) { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; },
  });
  const sh = (col, f) => U.shade(col, f);

  // a ridge of peaks: lit left faces, shaded right faces, crest highlight
  function ridge(c, rnd, w, h, col, jag, peaks) {
    const k = K(c), pts = [0, h];
    const n = peaks || 3;
    const tops = [];
    for (let i = 0; i <= n * 2; i++) {
      const x = w * i / (n * 2);
      const y = i % 2 ? h * (.05 + rnd() * .35) : h * (.45 + rnd() * .3);
      tops.push([x, i === 0 || i === n * 2 ? h * .92 : y]);
    }
    tops.forEach(([x, y]) => pts.push(x, y));
    pts.push(w, h);
    k.poly(pts, col);
    // shade the right-facing slopes (down-slope to the right = away from the sun)
    for (let i = 0; i < tops.length - 1; i++) {
      const [x0, y0] = tops[i], [x1, y1] = tops[i + 1];
      if (y1 > y0) k.poly([x0, y0, x1, y1, x1, h, x0 + (x1 - x0) * .35, h], sh(col, -.22));
      else k.poly([x0, y0, x0 + (x1 - x0) * .25, y0 + (y1 - y0) * .25, x0 + (x1 - x0) * .1, h, x0, h], sh(col, .1));
    }
    // jagged strata / gullies
    c.strokeStyle = sh(col, -.3); c.lineWidth = .7;
    for (let i = 0; i < jag; i++) { const [x, y] = tops[1 + Math.floor(rnd() * (tops.length - 2))]; c.beginPath(); c.moveTo(x, y + 2); c.lineTo(x + (rnd() - .5) * 10, y + 8 + rnd() * h * .4); c.stroke(); }
    // crest light
    c.strokeStyle = sh(col, .3); c.lineWidth = .9; c.beginPath();
    for (let i = 0; i < tops.length - 1; i++) { const [x0, y0] = tops[i], [x1, y1] = tops[i + 1]; if (y1 < y0) { c.moveTo(x0, y0); c.lineTo(x1, y1); } }
    c.stroke();
  }
  P.granite = { w: 150, h: 92, draw(c, r, v) { ridge(c, r, 150, 92, ['#a8503c', '#b86048', '#984838'][v % 3], 9, 3); } };
  P.peak = { w: 120, h: 70, draw(c, r, v) { ridge(c, r, 120, 70, ['#c06a50', '#b45e48'][v % 2], 6, 2); } };
  P.theban = { w: 170, h: 64, draw(c, r, v) { // flat-topped limestone cliffs of the Theban hills
    const k = K(c), col = '#d8b080'; const pts = [0, 64, 4, 22];
    for (let x = 10; x <= 160; x += 10) pts.push(x, 10 + r() * 10);
    pts.push(166, 26, 170, 64); k.poly(pts, col);
    for (let x = 6; x < 166; x += 7 + r() * 6) k.rect(x, 18 + r() * 8, 1.4, 40, sh(col, -.18));
    k.rect(0, 40, 170, 1, sh(col, -.12)); k.rect(0, 52, 170, 1, sh(col, -.12));
    c.strokeStyle = sh(col, .25); c.lineWidth = .8; c.beginPath(); c.moveTo(4, 22); for (let x = 10; x <= 160; x += 10) c.lineTo(x, 11 + r() * 8); c.stroke();
  } };
  P.dune = { w: 160, h: 46, draw(c, r, v) { // smooth dune: sunlit left flank, shaded lee slope
    const k = K(c), col = ['#e7b56f', '#dca664', '#eebf7c'][v % 3], px = 50 + r() * 60, top = 4 + r() * 12;
    c.fillStyle = col; c.beginPath(); c.moveTo(0, 46); c.bezierCurveTo(px * .5, 46, px * .6, top, px, top); c.bezierCurveTo(px + 20, top, px + 50, 46, 160, 46); c.fill();
    c.fillStyle = sh(col, -.2); c.beginPath(); c.moveTo(px, top); c.bezierCurveTo(px + 20, top, px + 50, 46, 160, 46); c.lineTo(px + 6, 46); c.bezierCurveTo(px + 10, 30, px + 4, 14, px, top); c.fill();
    c.strokeStyle = sh(col, .28); c.lineWidth = .8; c.beginPath(); c.moveTo(px * .55, 30); c.bezierCurveTo(px * .7, 18, px * .85, top + 2, px, top); c.stroke();
    c.strokeStyle = sh(col, -.1); c.lineWidth = .5; for (let i = 0; i < 4; i++) { c.beginPath(); const y = 30 + i * 4; c.moveTo(10 + i * 6, y); c.quadraticCurveTo(px * .5, y - 4, px - 4, y + 2); c.stroke(); }
  } };
  P.mesa = { w: 110, h: 56, draw(c, r, v) { // Siwa's flat-topped jebels
    const k = K(c), col = '#c89060'; k.poly([0, 56, 14, 14, 22, 8, 86, 8, 96, 16, 110, 56], col);
    k.poly([86, 8, 96, 16, 110, 56, 80, 56], sh(col, -.22)); k.rect(22, 8, 64, 2, sh(col, .25));
    for (let y = 20; y < 52; y += 8) k.rect(10, y, 92, 1, sh(col, -.12));
  } };
  P.pyramid = { w: 120, h: 78, draw(c, r, v) {
    const k = K(c), H2 = [78, 62, 40][v % 3], W2 = H2 * 1.5, x0 = (120 - W2) / 2, top = 78 - H2;
    k.poly([60, top, x0, 78, 60, 78], '#e9be7c'); k.poly([60, top, 60, 78, x0 + W2, 78], '#b8844c');
    c.globalAlpha = .35; for (let y = top + 4; y < 78; y += 3) { const t = (y - top) / H2; k.rect(60 - W2 / 2 * t, y, W2 / 2 * t, .6, '#c99a5c'); k.rect(60, y, W2 / 2 * t, .6, '#93683a'); } c.globalAlpha = 1;
    if (v % 3 === 1) { k.poly([60, top, 60 - 7, top + 10, 60, top + 10], '#f6e4bc'); k.poly([60, top, 60, top + 10, 67, top + 10], '#d8c08c'); }
  } };
  P.cairo_house = { w: 34, h: 52, draw(c, r, v) { // old Cairo house with mashrabiya, rooftop tank
    const k = K(c), cols = ['#d9b07a', '#e3c79a', '#c99466', '#e8d3b0', '#b9875e', '#d7a184'], col = cols[v % 6], hh = 30 + (v * 7) % 20, y = 52 - hh;
    k.rect(0, y, 34, hh, col); k.rect(28, y, 6, hh, sh(col, -.2)); k.rect(0, y, 34, 1.5, sh(col, .2));
    k.rect(9, y + 6, 14, 10, '#6b3f22'); for (let i = 0; i < 5; i++) k.rect(10 + i * 2.6, y + 7, 1, 8, '#c98d4f');
    k.rect(3, y + 20, 5, 7, '#3e6b7a'); k.rect(25, y + 20, 5, 7, '#2e5560');
    k.rect(5, y - 5, 7, 5, '#9aa4ab'); k.rect(5, y - 5, 7, 1, '#c6d0d6');
    if (v % 2) { k.ell(25, y - 2, 2.5, 2.5, '#e8e8e8'); }
  } };
  P.domes = { w: 90, h: 70, draw(c, r, v) { // far Cairo skyline: domes & minarets (the "city of a thousand minarets")
    const k = K(c), col = '#9a7a8a';
    k.rect(0, 46, 90, 24, col);
    for (let i = 0; i < 3; i++) { const x = 12 + i * 30 + r() * 6, rr = 7 + r() * 6; c.fillStyle = col; c.beginPath(); c.arc(x, 46, rr, Math.PI, 0); c.fill(); c.fillStyle = sh(col, -.15); c.beginPath(); c.arc(x, 46, rr, Math.PI * 1.5, 0); c.lineTo(x, 46); c.fill(); }
    for (let i = 0; i < 2 + v % 2; i++) { const x = 6 + r() * 78, hh = 30 + r() * 30; k.rect(x, 70 - hh, 4, hh, col); k.rect(x + 2.5, 70 - hh, 1.5, hh, sh(col, -.15)); k.rect(x - 1, 70 - hh * .7, 6, 1.5, sh(col, -.2)); k.poly([x, 70 - hh, x + 2, 70 - hh - 6, x + 4, 70 - hh], col); }
  } };
  P.minaret = { w: 14, h: 70, draw(c, r, v) {
    const k = K(c), col = '#e2cfa8';
    k.rect(3, 20, 8, 50, col); k.rect(8.5, 20, 2.5, 50, sh(col, -.2)); k.rect(2, 30, 10, 2, sh(col, -.25)); k.rect(4, 8, 6, 12, col); k.rect(3, 18, 8, 1.5, sh(col, -.25));
    k.ell(7, 8, 3, 3, '#d8c59c'); k.rect(6.5, 0, 1, 5, '#c9a94a');
  } };
  P.palm = { w: 30, h: 56, draw(c, r, v) {
    const k = K(c), lean = (v % 3 - 1) * 4;
    for (let y = 14; y < 56; y++) { const t = (56 - y) / 42, x = 14 + lean * t * t; k.rect(x, y, 3, 1, (y % 3) ? '#8b5a33' : '#6b3f22'); }
    const cx = 15.5 + lean, cy = 14;
    const fr = (dx, dy, len, col) => { c.strokeStyle = col; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx, cy); c.quadraticCurveTo(cx + dx * len * .6, cy + dy * len * .6 - 4, cx + dx * len, cy + dy * len + 5); c.stroke(); };
    fr(-1, -.1, 13, '#2f7d32'); fr(1, -.1, 13, '#3f9a40'); fr(-.8, .3, 11, '#2a6a2c'); fr(.8, .3, 11, '#3f9a40'); fr(-.3, -.7, 9, '#4cae4c'); fr(.4, -.6, 9, '#5cbe5a');
    k.ell(cx - 1, cy + 2, 2, 2, '#a0522d');
  } };
  P.acacia = { w: 40, h: 34, draw(c, r, v) {
    const k = K(c); k.rect(18, 14, 3, 20, '#6b4226'); k.poly([19, 18, 10, 10, 12, 9, 20, 16], '#6b4226'); k.poly([20, 18, 30, 10, 28, 9, 19, 16], '#6b4226');
    k.ell(20, 9, 19, 5, '#5a7a32'); k.ell(18, 7, 15, 3.5, '#7a9a42'); k.ell(14, 6, 6, 1.6, '#9aba5a');
  } };
  P.obelisk = { w: 12, h: 60, draw(c, r, v) {
    const k = K(c); k.poly([3, 60, 4.5, 8, 7.5, 8, 9, 60], '#c97f6b'); k.poly([6, 8, 7.5, 8, 9, 60, 6, 60], '#9a5a4a'); k.poly([4.5, 8, 6, 2, 7.5, 8], '#f2d06b');
  } };
  P.column = { w: 16, h: 66, draw(c, r, v) {
    const k = K(c), col = '#d4b386';
    k.rect(2, 12, 12, 54, col); k.rect(2, 12, 3, 54, sh(col, .15)); k.rect(11, 12, 3, 54, sh(col, -.2));
    for (let y = 4; y < 12; y++) { const w = 6 + (12 - y) * .6; k.rect(8 - w, y, w * 2, 1, col); }
    k.rect(0, 6, 16, 1, '#2f8a6a'); k.rect(0, 9, 16, 1, '#a8392b');
    for (let y = 20; y < 60; y += 10) G.art.glyph(c, 6, y, Math.floor(r() * 8), r() > .5 ? '#2c4fa8' : '#a8392b');
  } };
  P.pylon = { w: 90, h: 56, draw(c, r, v) {
    const k = K(c), col = '#d4b386';
    for (const [x0, fl] of [[0, 0], [52, 1]]) { k.poly(fl ? [x0, 6, x0 + 34, 6, x0 + 38, 56, x0, 56] : [x0 + 4, 6, x0 + 38, 6, x0 + 38, 56, x0, 56], fl ? sh(col, -.15) : col); for (let i = 0; i < 3; i++) G.art.glyph(c, x0 + 8 + i * 9, 26, i + 2, sh(col, -.35)); }
    k.rect(38, 16, 14, 40, '#2b1f17'); k.rect(36, 12, 18, 4, col);
  } };
  P.nubian = { w: 40, h: 34, draw(c, r, v) {
    const k = K(c), cols = [['#f4efe4', '#2f7fd0'], ['#f2d06b', '#c0392b'], ['#9fd8ff', '#e8853c'], ['#ffd0e0', '#2fa08a']][v % 4];
    k.rect(0, 12, 40, 22, cols[0]); k.rect(35, 12, 5, 22, sh(cols[0], -.15));
    c.fillStyle = '#efe6d2'; c.beginPath(); c.arc(12, 12, 7, Math.PI, 0); c.fill(); c.fillStyle = '#cfc3a8'; c.beginPath(); c.arc(12, 12, 7, Math.PI * 1.5, 0); c.lineTo(12, 12); c.fill();
    k.rect(0, 16, 40, 3, cols[1]); for (let i = 0; i < 10; i++) k.rect(1 + i * 4, 17, 2, 1, '#f2c230');
    k.rect(16, 22, 9, 12, cols[1]); k.rect(18, 24, 5, 10, '#7a4a2a');
  } };
  P.mudbrick = { w: 50, h: 40, draw(c, r, v) { // melted kershef ruin (Shali)
    const k = K(c), col = '#b89062';
    for (let x = 0; x < 50; x += 2) { const top = 6 + Math.sin(x / 7 + v) * 5 + r() * 3; k.rect(x, top, 2, 40 - top, x > 38 ? sh(col, -.18) : col); }
    for (let i = 0; i < 6; i++) k.rect(4 + r() * 40, 14 + r() * 20, 3, 3, '#3a2814');
  } };
  P.glass_tower = { w: 26, h: 90, draw(c, r, v) {
    const k = K(c), col = ['#3d6a8a', '#4a5a7a', '#2f5a7a', '#5a6a8a', '#3a4a6a'][v % 5], hh = 50 + (v * 13) % 40, y = 90 - hh;
    k.rect(2, y, 22, hh, col); k.rect(2, y, 5, hh, sh(col, .22)); k.rect(19, y, 5, hh, sh(col, -.28));
    for (let yy = y + 3; yy < 88; yy += 4) for (let x = 8; x < 19; x += 3) k.rect(x, yy, 1.5, 2, r() > .82 ? '#ffe9a0' : sh(col, .1));
  } };
  P.iconic = { w: 30, h: 120, draw(c, r, v) {
    for (let y = 0; y < 120; y++) { const hw = 3 + 11 * Math.pow(y / 120, .8); c.fillStyle = '#9fb9d6'; c.fillRect(15 - hw, y, hw, 1); c.fillStyle = '#5d7896'; c.fillRect(15, y, hw, 1); if (y % 5 === 0) { c.fillStyle = '#2f4660'; c.fillRect(15 - hw, y, hw * 2, .5); } }
    c.fillStyle = '#ff4d4d'; c.fillRect(14.5, 0, 1, 1);
  } };
  P.skyline = { w: 80, h: 70, draw(c, r, v) {
    const k = K(c), col = '#3a2a5a'; let x = 0;
    while (x < 80) { const w = 8 + r() * 12, hh = 20 + r() * 48; k.rect(x, 70 - hh, w, hh, col); k.rect(x + w * .7, 70 - hh, w * .3, hh, sh(col, -.2)); for (let y = 70 - hh + 3; y < 68; y += 5) if (r() > .55) k.rect(x + 2 + r() * (w - 4), y, 1.5, 1.5, '#ffd98a'); x += w + 1; }
  } };
  P.felucca = { w: 30, h: 34, draw(c, r, v) {
    const k = K(c); k.poly([2, 28, 28, 28, 24, 33, 6, 33], '#8b4513'); k.rect(2, 27, 26, 1.5, '#2c4fa8'); k.rect(14, 4, 1.4, 24, '#5b371d');
    k.poly([15, 3, 15, 26, 29, 26], '#f4efe4'); k.poly([15, 3, 15, 26, 20, 26], '#dcd4c4');
  } };
  P.pharos = { w: 40, h: 46, draw(c, r, v) { // Qaitbay keep on the old Pharos site, seen across the bay
    const k = K(c), col = '#d6c7a8'; k.rect(4, 20, 32, 26, col); k.rect(28, 20, 8, 26, sh(col, -.2)); k.rect(12, 6, 16, 16, col); k.rect(23, 6, 5, 16, sh(col, -.2));
    for (let i = 0; i < 8; i++) k.rect(4 + i * 4, 17, 2.5, 3, col); k.rect(18, 0, 4, 6, col);
  } };
  P.lamp = { w: 12, h: 40, draw(c, r, v) { const k = K(c); k.rect(5, 6, 1.6, 34, '#3a3f48'); k.rect(2, 3, 8, 2.5, '#3a3f48'); k.rect(3, 5, 6, 1.5, '#fff7c9'); } };
  P.fanous = { w: 12, h: 34, draw(c, r, v) { const k = K(c); k.rect(5.5, 10, 1.4, 24, '#2a2230'); k.rect(3, 2, 6, 8, '#ffd36b'); k.rect(2.5, 1, 7, 1.4, '#c99a3a'); k.rect(4, 3, 1, 6, '#e85d3b'); k.rect(7, 3, 1, 6, '#3fa1c1'); } };
  P.torch = { w: 12, h: 30, draw(c, r, v) { const k = K(c); k.rect(5, 10, 2.4, 20, '#5b371d'); k.rect(3, 9, 6, 2, '#8a6a4a'); k.ell(6, 6, 3.4, 5, '#ff8c2a'); k.ell(6, 7, 2, 3, '#ffd35a'); } };
  P.hiero_wall = { w: 64, h: 70, draw(c, r, v) {
    const k = K(c), col = '#6a5440'; k.rect(0, 0, 64, 70, col);
    for (let y = 0; y < 70; y += 10) k.rect(0, y, 64, 1, sh(col, -.25));
    for (let i = 0; i < 14; i++) G.art.glyph(c, 4 + (i % 7) * 8.5, 8 + Math.floor(i / 7) * 24 + r() * 6, Math.floor(r() * 8), r() > .5 ? 'rgba(232,182,76,.7)' : 'rgba(63,193,176,.55)');
  } };
  P.balloon = { w: 22, h: 30, draw(c, r, v) {
    const k = K(c), a = ['#e74c3c', '#2c4fa8', '#9b59b6', '#27ae60'][v % 4];
    for (let y = 0; y < 18; y++) { const hw = Math.sin(Math.min(1, (y + 3) / 18) * Math.PI) * 10; for (let x = -hw; x < hw; x += 2) k.rect(11 + x, y, 2, 1, ((x + 20) >> 2) % 2 ? a : '#f1c40f'); }
    k.rect(7, 18, .6, 6, '#5b371d'); k.rect(14.4, 18, .6, 6, '#5b371d'); k.rect(7.5, 23, 7, 5, '#8b5a33');
  } };
  P.cloud = { w: 60, h: 22, draw(c, r, v) { // puffy cumulus lit from the top-left
    const blobs = []; for (let i = 0; i < 6; i++) blobs.push([8 + i * 8.5 + r() * 4, 12 + r() * 4, 6 + r() * 6]);
    for (const [x, y, rr] of blobs) { c.fillStyle = '#c9d4e6'; c.beginPath(); c.arc(x, y + 1.5, rr, 0, 7); c.fill(); }
    for (const [x, y, rr] of blobs) { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x - 1, y - .5, rr * .85, 0, 7); c.fill(); }
  } };
  // foreground whip props (close to camera, blurred)
  P.frond = { w: 90, h: 70, draw(c, r, v) {
    c.strokeStyle = '#1d3a1e'; c.lineCap = 'round';
    for (let i = 0; i < 7; i++) { const a = -.9 + i * .3; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 70); c.quadraticCurveTo(30 + Math.cos(a) * 30, 40 + Math.sin(a) * 30, 40 + Math.cos(a) * 52, 30 + Math.sin(a) * 40 + i * 4); c.stroke(); }
  } };
  P.reeds = { w: 50, h: 80, draw(c, r, v) {
    c.strokeStyle = '#1f3d1a'; c.lineWidth = 3;
    for (let i = 0; i < 6; i++) { const x = 6 + i * 8; c.beginPath(); c.moveTo(x, 80); c.quadraticCurveTo(x + 4, 40, x + (i - 3) * 4, 6 + r() * 10); c.stroke(); c.fillStyle = '#2a5222'; c.beginPath(); c.ellipse(x + (i - 3) * 4, 6 + i % 2 * 6, 6, 3, 0, 0, 7); c.fill(); }
  } };
  P.rockfg = { w: 70, h: 40, draw(c, r, v) { const k = K(c); k.poly([0, 40, 8, 14, 26, 4, 48, 8, 64, 22, 70, 40], '#3a1e18'); k.poly([26, 4, 48, 8, 64, 22, 70, 40, 40, 40], '#2a1410'); } };

  P.garland = { w: 170, h: 34, draw(c, r, v) { // a string of fanous lanterns across a Cairo street
    c.strokeStyle = '#2a2230'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, 2); c.quadraticCurveTo(85, 26, 170, 2); c.stroke();
    const cols = ['#e85d3b', '#3fa1c1', '#e8b64c', '#9b59b6', '#3faa5a'];
    for (let i = 1; i < 8; i++) { const x = i * 21, y = 2 + Math.sin(i / 8 * Math.PI) * 12; c.fillStyle = '#c99a3a'; c.fillRect(x - 3, y, 6, 1.4); c.fillStyle = cols[i % 5]; c.fillRect(x - 2.5, y + 1.4, 5, 7); c.fillStyle = '#ffe7a0'; c.fillRect(x - 1, y + 2.5, 2, 4); c.fillStyle = '#c99a3a'; c.fillRect(x - .5, y + 8.4, 1, 2); }
  } };
  P.cobweb = { w: 60, h: 50, draw(c, r, v) {
    c.strokeStyle = 'rgba(220,210,230,.9)'; c.lineWidth = .6;
    for (let i = 0; i < 6; i++) { const a = i / 5 * Math.PI / 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 60, Math.sin(a) * 50); c.stroke(); }
    for (let k = 1; k < 5; k++) { c.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 5 * Math.PI / 2, rr = k * 11 + (i % 2) * 2; c.lineTo(Math.cos(a) * rr * 1.1, Math.sin(a) * rr * .92); } c.stroke(); }
  } };
  // ------------------------------------------------------------ piece cache (HD pixel density + aerial perspective)
  function piece(name, v, haze, hazeCol, outline) {
    const D = Math.max(2, Math.min(4, G.R || 2));
    const key = name + '|' + v + '|' + haze + '|' + hazeCol + '|' + outline + '|' + D;
    let cv = cache.get(key); if (cv) return cv;
    const p = P[name];
    const [c, x] = U.canvas(Math.ceil((p.w + 2) * D), Math.ceil((p.h + 2) * D));
    x.imageSmoothingEnabled = true; x.scale(D, D); x.translate(1, 1);
    p.draw(x, U.rng(v * 7919 + name.length * 131), v);
    x.setTransform(1, 0, 0, 1, 0, 0);
    if (outline) U.outline(c, '#1b1028', 100, { depth: D });
    else { // binarise alpha for crisp pixel edges without an outline
      const img = x.getImageData(0, 0, c.width, c.height), d = img.data;
      for (let i = 3; i < d.length; i += 4) d[i] = d[i] > 100 ? 255 : 0;
      x.putImageData(img, 0, 0);
    }
    if (haze) { x.globalCompositeOperation = 'source-atop'; x.fillStyle = `rgba(${hazeCol},${haze})`; x.fillRect(0, 0, c.width, c.height); }
    c.lw = p.w + 2; c.lh = p.h + 2;
    cache.set(key, c);
    return c;
  }

  // ------------------------------------------------------------ scenes (back → front)
  // layer: f = scroll factor, base = horizon offset (px, + is lower), pieces, slot, skip, s = [minScale, maxScale],
  //        haze (aerial perspective), outline, sky (float above horizon by yo)
  const HZ = { warm: '255,226,190', cool: '210,230,255', dusk: '120,80,150', night: '40,30,80', dark: '20,12,30' };
  SC.scenes = {
    cairo: { haze: HZ.warm, layers: [
      { f: .05, pieces: ['cloud'], slot: 120, skip: .4, s: [.9, 1.3], sky: 58, haze: .25 },
      { f: .1, pieces: ['domes'], slot: 70, skip: .05, s: [.95, 1.15], haze: .55 },
      { f: .25, pieces: ['cairo_house'], slot: 30, skip: .08, s: [.9, 1.1], haze: .42, base: 2 },
      { f: .5, pieces: ['minaret', 'fanous', 'palm'], slot: 70, skip: .35, s: [.9, 1.1], haze: .2, base: 10, outline: true },
    ], fg: 'frond' },
    giza: { haze: HZ.warm, layers: [
      { f: .04, pieces: ['cloud'], slot: 140, skip: .5, s: [.9, 1.2], sky: 62, haze: .3 },
      { f: .08, pieces: ['dune'], slot: 100, skip: 0, s: [1.5, 1.9], haze: .55 },
      { f: .16, pieces: ['pyramid'], slot: 95, skip: .15, s: [.9, 1.15], haze: .3, base: 1 },
      { f: .3, pieces: ['dune'], slot: 110, skip: .05, s: [1, 1.3], haze: .12, base: 4 },
      { f: .55, pieces: ['palm'], slot: 80, skip: .55, s: [.9, 1.1], haze: 0, base: 12, outline: true },
    ], fg: 'frond' },
    alex: { haze: HZ.cool, sea: true, layers: [
      { f: .04, pieces: ['cloud'], slot: 110, skip: .3, s: [.9, 1.3], sky: 58, haze: .1 },
      { f: .1, pieces: ['pharos'], slot: 260, skip: .3, s: [.9, 1], haze: .45, base: -12 },
      { f: .2, pieces: ['felucca'], slot: 90, skip: .45, s: [.8, 1], haze: .25, base: -6 },
      { f: .55, pieces: ['palm', 'lamp'], slot: 90, skip: .5, s: [.9, 1.1], base: 12, outline: true },
    ], fg: 'frond' },
    siwa: { haze: HZ.warm, layers: [
      { f: .04, pieces: ['cloud'], slot: 160, skip: .6, s: [.9, 1.1], sky: 62, haze: .3 },
      { f: .09, pieces: ['mesa'], slot: 90, skip: .05, s: [1.2, 1.6], haze: .5 },
      { f: .2, pieces: ['dune'], slot: 120, skip: .05, s: [.9, 1.2], haze: .25, base: 2 },
      { f: .32, pieces: ['mudbrick'], slot: 90, skip: .45, s: [.9, 1.1], haze: .12, base: 5 },
      { f: .55, pieces: ['palm'], slot: 34, skip: .25, s: [.85, 1.15], base: 12, outline: true },
    ], fg: 'frond' },
    luxor: { haze: HZ.dusk, layers: [
      { f: .03, pieces: ['balloon'], slot: 90, skip: .4, s: [.7, 1], sky: 40, haze: .25 },
      { f: .08, pieces: ['theban'], slot: 140, skip: 0, s: [1.3, 1.6], haze: .55 },
      { f: .22, pieces: ['pylon', 'obelisk'], slot: 110, skip: .25, s: [.9, 1.1], haze: .3, base: 2 },
      { f: .38, pieces: ['column'], slot: 34, skip: .2, s: [.9, 1.05], haze: .32, base: 6 },
      { f: .55, pieces: ['palm'], slot: 70, skip: .5, s: [.9, 1.1], base: 12, outline: true },
    ], fg: 'reeds' },
    aswan: { haze: HZ.cool, river: true, layers: [
      { f: .04, pieces: ['cloud'], slot: 120, skip: .4, s: [.9, 1.2], sky: 60, haze: .1 },
      { f: .08, pieces: ['peak'], slot: 90, skip: 0, s: [1.2, 1.6], haze: .5 },
      { f: .18, pieces: ['felucca'], slot: 70, skip: .45, s: [.8, 1], haze: .2, base: -5 },
      { f: .33, pieces: ['nubian'], slot: 44, skip: .2, s: [.9, 1.05], haze: .1, base: 5 },
      { f: .55, pieces: ['palm'], slot: 60, skip: .45, s: [.9, 1.1], base: 12, outline: true },
    ], fg: 'reeds' },
    sinai: { haze: HZ.warm, layers: [
      { f: .04, pieces: ['cloud'], slot: 150, skip: .6, s: [.9, 1.1], sky: 56, haze: .35 },
      { f: .06, pieces: ['granite'], slot: 110, skip: 0, s: [1.2, 1.5], haze: .5 },
      { f: .2, pieces: ['peak'], slot: 90, skip: .05, s: [1, 1.25], haze: .2, base: 3 },
      { f: .45, pieces: ['acacia'], slot: 80, skip: .45, s: [.9, 1.15], base: 10, outline: true },
    ], fg: 'rockfg' },
    capital: { haze: HZ.night, stars: true, layers: [
      { f: .05, pieces: ['skyline'], slot: 76, skip: 0, s: [1, 1.3], haze: .45 },
      { f: .12, pieces: ['iconic'], slot: 400, skip: 0, s: [1, 1], haze: .25, once: true },
      { f: .25, pieces: ['glass_tower'], slot: 30, skip: .15, s: [.9, 1.1], haze: .3, base: 3 },
      { f: .55, pieces: ['lamp'], slot: 60, skip: .3, s: [1, 1.1], base: 12, outline: true },
    ] },
    tomb: { haze: HZ.dark, indoor: true, layers: [
      { f: .08, pieces: ['hiero_wall'], slot: 63, skip: 0, s: [1, 1], haze: .45, base: 6 },
      { f: .3, pieces: ['column'], slot: 44, skip: .1, s: [1.05, 1.2], haze: .35, base: 8 },
      { f: .55, pieces: ['torch'], slot: 70, skip: .2, s: [1, 1.1], base: 12, outline: true, light: true },
    ] },
    eclipse: { haze: HZ.night, stars: true, layers: [
      { f: .04, pieces: ['skyline'], slot: 76, skip: 0, s: [1.1, 1.4], haze: .6 },
      { f: .18, pieces: ['glass_tower'], slot: 34, skip: .25, s: [.9, 1.1], haze: .45, base: 3 },
    ] },
  };
  SC.scenes.title = { haze: '96,40,96', layers: [ // dusk: everything sinks into violet haze, far → near
    { f: .08, pieces: ['dune'], slot: 100, skip: 0, s: [1.5, 1.9], haze: .72 },
    { f: .16, pieces: ['pyramid'], slot: 95, skip: .15, s: [1, 1.25], haze: .58, base: 1 },
    { f: .3, pieces: ['dune'], slot: 110, skip: .05, s: [1, 1.3], haze: .5, base: 4 },
    { f: .55, pieces: ['palm'], slot: 80, skip: .55, s: [.9, 1.1], haze: .62, base: 12 },
  ] };
  SC.piece = piece;

  // ------------------------------------------------------------ draw one region's parallax at a world position
  SC.draw = function (ctx, region, worldX, W, H, hz, opts = {}) {
    const S = SC.scenes[region] || SC.scenes.cairo;
    const t = opts.t || 0;
    S.layers.forEach((L, li) => {
      const only = opts.only !== undefined ? opts.only : SC.only;
      if (only !== undefined && only < li) return;
      const off = worldX * L.f + (L.sky ? t * 2 : 0);
      const i0 = Math.floor((off - 120) / L.slot), i1 = Math.ceil((off + W + 120) / L.slot);
      let prevV = -1;
      for (let i = i0; i <= i1; i++) {
        if (L.once && i !== 1) continue;
        const h1 = hash(li * 31 + region.length, i);
        if (h1 < L.skip) { prevV = -1; continue; }
        let v = Math.floor(hash(li, i * 7) * 1000);
        const n = L.pieces.length, pi = Math.floor(hash(li + 3, i) * n);
        const name = L.pieces[pi];
        if (v % 6 === prevV % 6) v++;           // adjacent slots never repeat
        prevV = v;
        const img = piece(name, v % 6, L.haze || 0, S.haze, !!L.outline);
        const sc = L.s[0] + hash(li + 9, i) * (L.s[1] - L.s[0]);
        const jit = (hash(li + 5, i) - .5) * L.slot * .7;
        const w = img.lw * sc, h = img.lh * sc;
        const x = i * L.slot + jit - off + (L.once ? W * .4 : 0);
        if (x > W + 40 || x + w < -40) continue;
        const y = L.sky ? hz - L.sky - h * .5 + Math.sin(t * .3 + i) * 2 : hz + (L.base || 0) - h + 1;
        ctx.drawImage(img, x, y, w, h);
        if (L.light) { // torch glow
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          const g = ctx.createRadialGradient(x + w / 2, y + 6, 0, x + w / 2, y + 6, 26); g.addColorStop(0, 'rgba(255,170,90,.35)'); g.addColorStop(1, 'rgba(255,170,90,0)');
          ctx.fillStyle = g; ctx.fillRect(x - 20, y - 20, w + 40, 52); ctx.restore();
        }
      }
    });
  };
  // foreground whip prop: one sweep roughly every 14 s, never interactive, blurred
  SC.drawForeground = function (ctx, region, worldX, W, H) {
    const S = SC.scenes[region]; if (!S || !S.fg) return;
    const span = 1400, f = 1.7, off = worldX * f, k = Math.floor(off / span);
    for (const i of [k, k + 1]) {
      if (hash(91, i) < .3) continue;
      const img = piece(S.fg, i % 3, 0, S.haze, false);
      const sc = 1.6 + hash(92, i) * .5, w = img.lw * sc, h = img.lh * sc;
      const x = i * span + hash(93, i) * 300 - off, y = H - h * .82;
      if (x > W || x + w < 0) continue;
      ctx.save(); ctx.globalAlpha = .85;
      if ('filter' in ctx) ctx.filter = 'blur(2px)';
      ctx.drawImage(img, x, y, w, h); ctx.restore();
    }
  };
  SC.has = region => !!SC.scenes[region];
})();
