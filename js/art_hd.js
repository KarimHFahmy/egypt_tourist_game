'use strict';
// ============================================================
//  HD sprites — characters & Meshmesh at double pixel density.
//  Drawn with vector shapes + gradients on a 32×48 grid, then
//  alpha-binarised, rim-lit and outlined so they stay crisp
//  pixel art while carrying far more detail (faces, folds,
//  hair volume). Displayed at 16×24 world units.
//  Overrides G.art.person / G.art.cat from art_sprites.js.
// ============================================================
(function () {
  const SKIN = { a: '#f6d2ae', b: '#e0ad82', c: '#bf8458', d: '#94603c', e: '#6e432a' };
  const cache = new Map();
  const sh = (c, f) => U.shade(c, f);

  function kit(c) {
    const ell = (x, y, rx, ry, fill) => { c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), 0, 0, Math.PI * 2); c.fill(); };
    const rr = (x, y, w, h, r, fill) => { c.fillStyle = fill; c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); else c.rect(x, y, w, h); c.fill(); };
    const poly = (pts, fill) => { c.fillStyle = fill; c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); c.fill(); };
    const lin = (x0, y0, x1, y1, col, lo = .2, hi = .22) => { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, sh(col, lo)); g.addColorStop(.5, col); g.addColorStop(1, sh(col, -hi)); return g; };
    const rad = (x, y, r, col) => { const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r * 1.1); g.addColorStop(0, sh(col, .22)); g.addColorStop(.6, col); g.addColorStop(1, sh(col, -.2)); return g; };
    const line = (pts, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.stroke(); };
    const px = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
    return { c, ell, rr, poly, lin, rad, line, px };
  }

  // ---------------------------------------------------------------- people
  // A look (js/maps.js G.L) may set: age 'kid'|'old' · build 'slim'|'broad'|'stout'|'tall' · eyes 'big'|'mid'|'narrow'
  // brow (thickness) · nose 'long'|'round'|'hook' · lash · lips · beardStyle 'full'|'long'|'goatee'|'stubble' · stache 'thin'|'curl'
  // wear 'suit'|'jacket'|'shirt'|'coat' (+ inner, tie) · trim · stripe · pat 'dots'|'flowers'|'checks' · pendant · hold · scar · shades
  const BUILD = { slim: [.9, 1], broad: [1.12, 1], stout: [1.2, .98], tall: [1.07, 1.05] };
  function drawPerson(c, L, dir, fr, mood, talk) {
    const K = kit(c), { ell, rr, poly, lin, rad, line, px } = K;
    const skin = SKIN[L.skin || 'b'], skinD = sh(skin, -.16), hair = L.hair || '#2a1a12';
    const top = L.top || '#3a6ea5', topD = sh(top, -.22), topL = sh(top, .2), bot = L.bottom || '#2d3047', shoe = L.shoes || '#2a1e1a';
    const hw = L.head || 'none', hs = L.style || 'short', robe = !!L.robe, wrap = hw === 'turban' || hw === 'emma';
    const A = fr === 1 || fr === 7 || fr === 10, B = fr === 2 || fr === 8 || fr === 11, h = fr === 7 || fr === 8 ? .5 : fr > 9 ? 1.45 : 1; // h: length of the stride
    const scarf = L.scarf || (hw === 'hood' ? '#2b1f45' : '#8e3b6e');
    const covered = hw === 'hijab' || hw === 'hood' || hw === 'shemagh' || hw === 'niqab';
    const kid = L.age === 'kid', old = L.age === 'old', [bx, by] = BUILD[L.build] || [1, 1], sx = bx * (kid ? .84 : 1), sy = by * (kid ? .74 : old ? .94 : 1);
    const side = dir > 1, back = dir === 1, drop = (1 - sy) * 24.7 + (old ? .8 : 0), lean = old && side ? -2 : 0;
    // the body stretches from the feet, the head only moves with the shoulders
    const body = fn => { c.save(); c.translate(16, 46); c.transform(sx, 0, old && side ? .07 : 0, sy, 0, 0); c.translate(-16, -46); fn(); c.restore(); };
    const head = fn => { c.save(); c.translate(lean, drop); if (kid) { c.translate(16, 22); c.scale(.96, .96); c.translate(-16, -22); } fn(); c.restore(); };
    const shut = fr === 9, glow = hw === 'hood' && !L.open ? '#ff5d9e' : null, bc = L.beard === true ? hair : L.beard, mc = L.mustache === true ? hair : L.mustache;
    // scarf cloth: pattern stays inside the shape already clipped by the caller
    const pattern = (x, y, w, hh, col) => { if (!L.pat) return; const a = L.pat2 || sh(col, .5), b = sh(col, -.3); for (let j = 0; j * 3.4 < hh; j++) for (let i = 0; i * 3.6 < w; i++) { const X = x + i * 3.6 + (j % 2) * 1.8, Y = y + j * 3.4; if (L.pat === 'dots') ell(X, Y, .75, .75, a); else if (L.pat === 'flowers') { ell(X - .7, Y, .7, .7, a); ell(X + .7, Y, .7, .7, a); ell(X, Y - .8, .7, .7, a); ell(X, Y + .8, .7, .7, a); ell(X, Y, .5, .5, b); } else { px(X, Y, 1.7, 1.6, a); } } };
    const inShape = (draw, fn) => { c.save(); c.beginPath(); draw(); c.clip(); fn(); c.restore(); };
    const hold = (x, y, f) => { // what the hand carries; f: -1 when seen from the side
      const g = L.hold; if (!g) return;
      if (g === 'cane') { line([x + 1.2, y - 2.4, x + 1.6 * (f || 1), 45.8], '#6b4226', 1.5); line([x - 1.2, y - 2.8, x + .2, y - 3.8, x + 1.4, y - 2.4], '#8b5a33', 1.5); }
      if (g === 'staff') { line([x + 1, 6, x + 1, 45.8], '#8a6a2a', 1.5); ell(x + 1, 5.4, 3, 3, '#e8b64c'); ell(x + 1.8, 5, 2.4, 2.4, '#1a0f26'); }
      if (g === 'rod') { line([x, y + 1, x + 3.4 * (f || 1), 5], '#a8763a', 1.1); line([x + 3.4 * (f || 1), 5, x + 4.4 * (f || 1), 20], '#dfe8ee', .5); }
      if (g === 'tray') { const X = side ? x - 5 : x; ell(X, y - 2, 5.2, 1.7, '#9aa0aa'); ell(X, y - 2.5, 5.2, 1.6, '#e3e7ec'); for (const d of [-2.2, 1.8]) { rr(X + d - 1, y - 6.4, 2.2, 3.8, .5, '#f2f6f8'); px(X + d - .7, y - 5.2, 1.6, 2.4, '#a8401c'); } }
      if (g === 'basket') { line([x - 3, y + 2, x, y - 1, x + 3, y + 2], '#8b5a33', 1); poly([x - 4, y + 1.6, x + 4, y + 1.6, x + 3, y + 7, x - 3, y + 7], lin(x - 4, 0, x + 4, 0, '#c99a5c')); for (const [d, q] of [[-2, '#d9402f'], [.2, '#5aa648'], [2.2, '#f2b330']]) ell(x + d, y + 1.2, 1.6, 1.3, q); }
      if (g === 'book') { rr(x - 3.4, y - 4.4, 6.4, 7.4, .8, '#7a2f3a'); px(x - 2.6, y - 3.6, .8, 5.8, '#e8b64c'); px(x + 2, y - 4, .8, 6.4, '#f4e6c4'); }
      if (g === 'papyrus') { rr(x - 1.4, y - 7, 3, 9, 1.4, '#ecd9a4'); line([x - .8, y - 5, x + 1, y - 5], '#b98a56', .5); line([x - .8, y - .4, x + 1, y - .4], '#a8392b', .9); }
      if (g === 'phone') { rr(x - 1.4, y - 3.6, 2.8, 4.8, .6, '#16141c'); px(x - .9, y - 3, 1.8, 3.4, '#8fd0f0'); }
    };
    const cloth = back => { // what the torso wears, in body space
      const w = L.wear, cx = side ? 13 : 16;
      if (L.stripe) inShape(() => side ? c.rect(10.4, 21.3, 11.2, robe ? 24 : 14.2) : robe ? (c.moveTo(9, 22), c.lineTo(23, 22), c.lineTo(26.5, 42), c.lineTo(5.5, 42)) : c.rect(8.3, 21.3, 15.4, 14.2), () => { if (robe) for (let i = 0; i < 9; i++) line([9.6 + i * 1.7, 22, 6.4 + i * 2.5, 42], L.stripe, .7); else for (let i = 0; i < 4; i++) px(4, 23.4 + i * 3.2, 24, 1.3, L.stripe); });
      if (robe) { for (const [a, b] of [[12, 10], [20, 22], [16.6, 17]]) line([a, 33, b, 42], sh(top, -.2), .8); line([10.4, 34, 8.4, 41], sh(top, .24), .7); }
      else { line([10.4, 31, 12.2, 32.6], topD, .7); line([21, 29.6, 19.4, 32], topD, .7); }
      if (L.vest) { rr(8.3, 21.3, side ? 5 : 4, 14, 2, L.vest); if (!side) rr(19.7, 21.3, 4, 14, 2, L.vest); }
      if (back) { if (w === 'suit' || w === 'coat') line([16, 27, 16, 35], topD, .8); return; }
      if (w === 'suit' || w === 'coat') {
        const inr = L.inner || '#f4f0e8'; poly(side ? [10.4, 21.3, 13.4, 21.3, 10.8, 29] : [12.4, 21.3, 19.6, 21.3, 16, 30.4], inr);
        if (!side) { if (L.tie) { poly([15, 22, 17, 22, 16.5, 23.4, 17.3, 28, 16, 30, 14.7, 28, 15.5, 23.4], L.tie); } poly([12.4, 21.3, 10.6, 23.6, 13, 25, 12, 26, 16, 31, 13.6, 22.4], topL); poly([19.6, 21.3, 21.4, 23.6, 19, 25, 20, 26, 16, 31, 18.4, 22.4], sh(top, .1)); ell(16, 32.6, .6, .6, '#e8b64c'); px(19.4, 26.8, 2.6, .8, L.trim || inr); }
        else line([13.4, 21.3, 10.8, 29.4], topL, 1);
      } else if (w === 'jacket') {
        const inr = L.inner || '#f4f0e8'; if (side) poly([10.4, 21.3, 12.6, 21.3, 11.8, 35, 10.4, 35], inr); else { poly([13, 21.3, 19, 21.3, 18.4, 35.4, 13.6, 35.4], inr); line([13, 22, 13.6, 35], topL, 1); line([19, 22, 18.4, 35], topD, 1); poly([13, 21.3, 10.8, 22, 12.6, 25.4], topL); poly([19, 21.3, 21.2, 22, 19.4, 25.4], topL); px(9.6, 30, 2.4, .7, topD); px(20, 30, 2.4, .7, topD); if (L.trim) { px(8.6, 26.6, 4.6, 1.2, L.trim); px(18.8, 26.6, 4.6, 1.2, L.trim); } }
      } else if (w === 'shirt') { if (!side) { poly([12.6, 21, 16, 24, 14, 25.4], topL); poly([19.4, 21, 16, 24, 18, 25.4], topL); line([16, 24.4, 16, 34], topD, .7); for (const y of [26, 29, 32]) ell(16, y, .5, .5, '#f4f0e8'); rr(18.6, 26, 3.2, 3, .5, topD); } }
      else if (robe && !side) { const t = L.trim; line([16, 22, 16, 29], t || sh(top, -.22), t ? 1.3 : .8); if (t) { c.strokeStyle = t; c.lineWidth = 1.1; c.beginPath(); c.arc(16, 20.6, 3.6, .2, Math.PI - .2); c.stroke(); } }
      if (L.trim && robe) px(side ? 8.4 : 6.4, 40.6, side ? 15 : 19.4, 1.1, L.trim);
      if (L.sash) { rr(side ? 10.8 : 8.4, 30, side ? 10.4 : 15.2, 2.4, 1, L.sash); px(side ? 11 : 9, 30.3, side ? 9.6 : 14, .6, sh(L.sash, .35)); if (!side) poly([11, 32, 13, 32, 12.6, 37, 10.6, 36.4], sh(L.sash, -.12)); }
      if (L.pendant && !covered) { line([cx - 3.4, 21.6, cx, 25.6, cx + 3.4, 21.6], '#c99a3a', .6); ell(cx, 26.4, 1.9, 1.7, '#e8b64c'); ell(cx, 26.4, 1.2, 1.1, L.pendant); ell(cx - .3, 26.1, .4, .4, '#fff'); }
      if (L.camera && !side) { line([11, 22, 14.4, 28], '#2a2630', .8); line([21, 22, 17.6, 28], '#2a2630', .8); rr(12.4, 27.4, 7.2, 4.8, 1, '#2e2a36'); ell(16, 29.8, 1.8, 1.8, '#8fb6c8'); ell(15.5, 29.3, .6, .6, '#fff'); }
      if (L.emblem) { ell(cx + (w ? -3.6 : 0), 27.5, 2.3, 2.3, L.emblem); ell(cx + (w ? -2.9 : .8), 27.1, 1.8, 1.8, top); }
    };
    const beardFront = () => {
      if (!bc) return; const st = L.beardStyle || 'full', g = rad(16, 18, 8, bc);
      if (st === 'stubble') { inShape(() => { c.rect(0, 17.4, 32, 8); }, () => ell(16, 14.6, 8.8, 8.4, U.mix(skin, bc, .34))); return; }
      if (st === 'goatee') { poly([13, 20.8, 19, 20.8, 18.2, 24.4, 16, 26, 13.8, 24.4], g); return; }
      inShape(() => { c.moveTo(5.8, 14.6); c.quadraticCurveTo(9.4, 18.4, 12.2, 17.4); c.quadraticCurveTo(16, 16.4, 19.8, 17.4); c.quadraticCurveTo(22.6, 18.4, 26.2, 14.6); c.lineTo(27, 34); c.lineTo(5, 34); c.closePath(); }, () => { if (st === 'long') { poly([7.4, 16, 24.6, 16, 22, 26, 16, 31, 10, 26], g); } ell(16, 16.8, 9.2, 7.6, g); });
      for (const [x, y] of [[11, 21], [14, 23], [18, 23], [21, 21]]) line([x, y, x + (16 - x) * .2, y + 2], sh(bc, -.2), .7); if (st === 'long') for (const x of [13.6, 16, 18.4]) line([x, 24, 16 + (x - 16) * .5, 28.4], sh(bc, -.2), .7);
    };

    c.save(); c.translate(1, 1 + (A || B ? -Math.min(1, h) : 0));
    if (!side) {
      // hair / scarf that falls behind the body
      head(() => {
        if (!covered && !wrap && (hs === 'long' || hs === 'wavy')) { rr(5.2, 10, 21.6, hs === 'wavy' ? 20 : 19, 6, lin(5, 0, 27, 0, hair)); if (hs === 'wavy') for (const [x, y] of [[5.6, 20], [6, 26], [26.4, 20], [26, 26], [10, 29], [22, 29]]) ell(x, y, 2.6, 2.8, hair); }
        if (covered) poly([6, 18, 26, 18, 28, 31, 4, 31], lin(4, 0, 28, 0, scarf));
      });
      const aL = A ? 1.5 * h : B ? -h : 0, aR = A ? -h : B ? 1.5 * h : 0;
      body(() => {
        // ---- legs / robe
        if (robe) {
          poly([9, 22, 23, 22, 26.5, 44.5, 5.5, 44.5], lin(6, 0, 27, 0, top));
          px(6, 42.5, 20, 2, sh(top, -.28));
          ell(12, A ? 44.8 : 45.6, 3.4, 1.9, shoe); ell(20, B ? 44.8 : 45.6, 3.4, 1.9, shoe);
        } else {
          const la = A ? 11 - 2 * h : 11, lb = B ? 11 - 2 * h : 11;
          rr(10, 33, 5.6, la, 2, lin(10, 0, 16, 0, bot)); rr(16.4, 33, 5.6, lb, 2, lin(16, 0, 22, 0, bot, .1, .3));
          line([12.4, 37.6, 14, 38.4], sh(bot, -.3), .7); line([18.6, 38.4, 20.4, 37.6], sh(bot, -.3), .7);
          ell(12.6, 33 + la + .6, 3.6, 2, shoe); ell(19.4, 33 + lb + .6, 3.6, 2, shoe);
          px(9.4, 33 + la + 1.6, 6.4, .9, sh(shoe, .55)); px(16.2, 33 + lb + 1.6, 6.4, .9, sh(shoe, .55));
          if (L.skirt) { poly([8.5, 31, 23.5, 31, 25.5, 40, 6.5, 40], lin(6, 0, 26, 0, L.skirt)); for (const x of [11, 16, 21]) line([x, 33, 16 + (x - 16) * 1.25, 39.6], sh(L.skirt, -.22), .8); }
        }
        // ---- arms (behind torso edges)
        const P = { 3: [[4.2, 30], [28.6, 31]], 4: [[3.4, 31.5], [29.6, 12.5]], 5: [[2.8, 28], [29.4, 28]], 6: [[2.6, 10.5], [29.6, 10.5]] }[fr];
        if (P) P.forEach(([hx, hy], i) => { const ax = i ? 24 : 8; line([ax, 24.4, (ax + hx) / 2 + (i ? 1.6 : -1.6), (24.4 + hy) / 2 + 1, hx, hy], i ? sh(top, -.1) : top, 4.4); ell(hx, hy, 2.4, 2.3, i ? skinD : skin); if (i && (fr === 3 || fr === 4)) ell(hx, hy - 2, 1.7, 1.7, '#ffe39a'); });
        else {
          const cuff = L.trim || topD;
          rr(4.6, 22.5 + aL, 4.4, 10, 2.2, lin(4, 0, 9, 0, top)); px(4.8, 30.6 + aL, 4, 1.1, cuff); ell(6.8, 33 + aL, 2.2, 2.1, skin);
          rr(23, 22.5 + aR, 4.4, 10, 2.2, lin(23, 0, 28, 0, top, 0, .3)); px(23.2, 30.6 + aR, 4, 1.1, cuff); ell(25.2, 33 + aR, 2.2, 2.1, skinD);
          const lh = L.hold === 'tray' || L.hold === 'book'; hold(lh ? 6.4 : 25.4, 33 + (lh ? aL : aR));
        }
        // ---- torso
        rr(8.3, 21.3, 15.4, robe ? 14.2 : 14.2, 4.5, lin(8, 0, 24, 0, top));
        if (L.build === 'stout') ell(16, 30.4, 8.4, 6, rad(16, 29.6, 8, top));
        if (!robe) { px(9, 33.6, 14, 1.3, sh(bot, -.3)); if (!L.skirt && !back) px(14.8, 33.5, 2.4, 1.5, '#d9a441'); }
        if (!back && !covered && !robe && !L.wear) { poly([13.2, 21.3, 18.8, 21.3, 16, 24.6], skin); line([13, 21.6, 16, 25, 19, 21.6], topL, .8); }
        cloth(back);
        if (!back) { if (L.bag) { line([10, 22.5, 22, 33], sh(L.bag, -.35), 1.4); if (L.satchel) { rr(19.4, 30, 7, 6.4, 1.2, lin(19, 0, 27, 0, L.bag)); px(19.4, 32.4, 7, .8, sh(L.bag, -.35)); ell(22.9, 33, .7, .7, '#e8b64c'); } } }
        else if (L.bag) { rr(10, 22.5, 12, 10.5, 3, lin(10, 0, 22, 0, L.bag)); px(11, 26.5, 10, 1, sh(L.bag, -.3)); rr(13.5, 28.5, 5, 3, 1, sh(L.bag, .2)); line([11, 22.6, 11, 32], sh(L.bag, -.25), .8); line([21, 22.6, 21, 32], sh(L.bag, -.25), .8); }
        if (L.cape) { poly([7.6, 22, 11, 21, 8.6, 43, 3.4, 42], lin(3, 0, 11, 0, L.cape)); poly([24.4, 22, 21, 21, 23.4, 43, 28.6, 42], lin(21, 0, 29, 0, L.cape)); if (back) poly([8, 21.4, 24, 21.4, 28, 43, 4, 43], lin(4, 0, 28, 0, L.cape)); }
      });
      // ---- head
      head(() => {
        if (covered) {
          if (!back && hw !== 'niqab') { poly([7.6, 19, 24.4, 19, 22.6, 26.6, 16, 29.6, 9.4, 26.6], lin(8, 0, 25, 0, sh(scarf, -.06))); }
          const wide = () => c.ellipse(16, 14, 11, 12, 0, 0, 7); ell(16, 14, 11.2, 12, rad(16, 14, 12, scarf));
          inShape(() => { wide(); if (!back) c.rect(8.6, 20, 14.8, 7.6); }, () => { if (hw === 'shemagh') for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) if ((i + j) % 2) px(4 + i * 2.8, 3 + j * 2.8, 1.5, 1.4, '#f7f1ea'); pattern(4, 3, 26, 27, scarf); });
          if (hw === 'hood') { poly([16, .6, 20, 4, 12, 4], scarf); }
          if (!back) {
            ell(16, 15.4, 7.6, 8.3, sh(scarf, -.34)); ell(16, 15.6, 6.9, 7.6, rad(16, 15.4, 7.6, skin));
            if (glow) ell(16, 15.6, 6.9, 7.6, '#120a20');
            else { c.save(); c.beginPath(); c.ellipse(16, 15.6, 7, 7.7, 0, 0, 7); c.clip(); beardFront(); face(K, L, null, skin, shut, mood, talk); if (mc) stache(K, L, mc); c.restore(); if (bc && L.beardStyle === 'long') { poly([10.6, 21, 21.4, 21, 19.6, 27, 16, 31, 12.4, 27], rad(16, 22, 8, bc)); line([14.4, 23, 15.2, 28], sh(bc, -.2), .7); line([17.8, 23, 17, 28], sh(bc, -.2), .7); mouth(K, L, 16, 21, skin, mood, talk); } }
            if (glow) face(K, L, glow, skin, shut);
            if (hw === 'niqab') { rr(8.4, 17.2, 15.2, 9, 3.6, rad(16, 20, 8, scarf)); line([11, 21, 13, 25], sh(scarf, -.25), .8); line([21, 21, 19, 25], sh(scarf, -.25), .8); }
            else { line([11, 23.4, 16, 26.6, 21.4, 22.6], sh(scarf, -.25), .8); line([12.4, 26.4, 17, 28.2], sh(scarf, .22), .7); }
            c.strokeStyle = sh(scarf, .3); c.lineWidth = 1.1; c.beginPath(); c.ellipse(16, 15.2, 7.6, 8.3, 0, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
          } else { c.strokeStyle = sh(scarf, -.2); c.lineWidth = .9; c.beginPath(); c.moveTo(16, 4); c.quadraticCurveTo(18, 14, 15, 24); c.stroke(); line([10, 22, 8, 29], sh(scarf, -.2), .8); line([22, 22, 24, 29], sh(scarf, -.2), .8); }
          if (hw === 'shemagh') { c.strokeStyle = '#141018'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(16, 7.5, 8.9, 2.6, 0, 0, Math.PI * 2); c.stroke(); }
          if (L.trim && hw === 'hood' && !back) { c.strokeStyle = L.trim; c.lineWidth = .9; c.beginPath(); c.ellipse(16, 15.4, 8.4, 9, 0, Math.PI * .9, Math.PI * 2.1); c.stroke(); }
          if (L.earring && !back) { ell(8.3, 20, 1.1, 1.4, '#e8b64c'); ell(23.7, 20, 1.1, 1.4, '#e8b64c'); }
        } else {
          rr(13.5, 19.5, 5, 3.5, 1.2, skinD);
          if (!back) { ell(6.6, 15, 1.7, 2.5, skin); ell(25.4, 15, 1.7, 2.5, skinD); ell(6.8, 15.2, .8, 1.4, sh(skin, -.25)); }
          if (L.nose === 'long' || L.build === 'slim' || L.build === 'tall') { ell(16, 12.8, 9.2, 9, rad(16, 13.6, 9.6, skin)); ell(16, 16, 7.4, 7.3, rad(16, 13.6, 9.6, skin)); } else ell(16, 13.6, 9.6, 9.4, rad(16, 13.6, 9.6, skin));
          if (L.build === 'stout') ell(16, 17.4, 8.6, 6, rad(16, 14, 9.6, skin));
          if (!back) { beardFront(); face(K, L, null, skin, shut, mood, talk); if (mc) stache(K, L, mc); }
          hairFront(K, c, L, hair, hs, hw, back);
          headwear(K, c, L, hw, back, 0);
          if (L.earring && !back) { ell(6.6, 19, 1, 1.4, '#e8b64c'); ell(25.4, 19, 1, 1.4, '#e8b64c'); }
        }
      });
    } else {
      // ===================== side view, facing left =====================
      head(() => {
        if (!covered && (hs === 'long' || hs === 'wavy') && !wrap) rr(15, 10, 11, 18, 5, lin(15, 0, 26, 0, hair));
        if (covered) poly([12, 18, 25, 18, 26, 31, 11, 31], lin(11, 0, 26, 0, scarf));
      });
      const ax = A ? 3 * h : B ? -3 * h : 0; // arms swing against the legs
      body(() => {
        if (robe) {
          poly([11, 22, 21, 22, 24, 44.5, 7.5, 44.5], lin(7, 0, 24, 0, top));
          px(8, 42.5, 16, 2, sh(top, -.28));
          ell(A ? 11.5 - 2.5 * h : 11.5, 45.4, 4, 1.9, shoe); if (A || B) ell(B ? 18 : 19, 45.2, 3.6, 1.8, sh(shoe, -.2));
        } else {
          if (A || B) { // legs swing from the hip: one forward, the other back
            const leg = (d, col, sc) => { const fx = 15.4 + (d < 0 ? -4.4 : 4.6) * h, up = d > 0 ? h : 0; poly([13, 33, 18.4, 33, fx + 2.5, 44 - up, fx - 2.5, 44 - up], col); ell(fx - .9, 44.7 - up, 3.9, 2, sc); };
            leg(A ? 1 : -1, sh(bot, -.25), sh(shoe, -.15)); leg(A ? -1 : 1, lin(10, 0, 20, 0, bot), shoe);
          }
          else { rr(12.4, 33.4, 7, 11, 2.5, lin(12, 0, 19, 0, bot)); ell(13.6, 45, 4.4, 2, shoe); px(9.6, 45.8, 8, .9, sh(shoe, .55)); }
          if (L.skirt) poly([10.5, 31, 21.5, 31, 23.5, 40, 8.5, 40], lin(8, 0, 23, 0, L.skirt));
        }
        if (L.cape) poly([14, 21.4, 21, 21.4, 27, 43, 15, 43], lin(14, 0, 27, 0, L.cape));
        rr(10.4, 21.3, 11.2, 14.2, 4.5, lin(10, 0, 22, 0, top)); if (L.build === 'stout') ell(13.6, 30.4, 5.6, 5.4, rad(14, 29.6, 6, top));
        if (!robe) px(11, 33.6, 10, 1.3, sh(bot, -.3));
        cloth(false);
        if (L.bag) { if (L.satchel) { rr(16.6, 30, 6.6, 6.2, 1.2, L.bag); line([12, 22, 20, 31], sh(L.bag, -.35), 1.3); } else { rr(19.5, 22.4, 5.2, 10.5, 2.2, lin(19, 0, 25, 0, L.bag)); line([14, 22, 14.6, 30], sh(L.bag, -.35), 1.2); } }
        hold(15.4 + ax - 1, 33, -1);
        rr(13.6 + ax, 22.6, 4.4, 10, 2.2, lin(13 + ax, 0, 18 + ax, 0, top, .1, .3)); px(13.8 + ax, 30.6, 4, 1.1, L.trim || topD); ell(15.8 + ax, 33, 2.2, 2.1, skin);
      });
      // head
      head(() => {
        if (covered) {
          if (hw !== 'niqab') poly([8.6, 20, 22, 20, 20, 29, 11, 28], lin(8, 0, 22, 0, sh(scarf, -.06)));
          ell(16, 14, 10.4, 11.5, rad(16, 14, 11, scarf));
          inShape(() => c.ellipse(16, 14, 10.4, 11.5, 0, 0, 7), () => { if (hw === 'shemagh') for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) if ((i + j) % 2) px(6 + i * 2.8, 3 + j * 2.8, 1.5, 1.4, '#f7f1ea'); pattern(6, 3, 22, 24, scarf); });
          ell(11.5, 15.6, 5.7, 7.6, sh(scarf, -.34)); ell(11.4, 15.6, 5.2, 7, rad(11.6, 15.6, 6, skin));
          if (glow) ell(11.4, 15.6, 5.2, 7, '#120a20');
          else if (bc) inShape(() => c.rect(4, 17.6, 9, 9), () => ell(11.4, 15.8, 5.4, 7.4, bc));
          if (hw !== 'niqab' && !glow) ell(6.2, 16.4, 1.3, 1.2, skin);
          sideFace(K, L, glow, skin, shut);
          if (hw === 'niqab') rr(5.5, 17, 10, 8, 3, scarf);
          line([17, 6, 21, 14, 19, 24], sh(scarf, -.2), .8);
          if (hw === 'shemagh') { c.strokeStyle = '#141018'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(16, 7.5, 8.2, 2.4, 0, 0, Math.PI * 2); c.stroke(); }
        } else {
          rr(14, 19.5, 5, 3.5, 1.2, skinD);
          ell(15.3, 13.6, 9.2, 9.4, rad(15.3, 13.6, 9.4, skin));
          if (L.nose === 'long' || L.nose === 'hook') poly([7.4, 13.4, 4, 17.2, 7.6, 18], skin); else ell(6.2, 16.4, L.nose === 'round' ? 2 : 1.5, L.nose === 'round' ? 1.7 : 1.3, skin);
          if (bc) { const st = L.beardStyle || 'full'; if (st === 'goatee') poly([6.6, 20.4, 11, 21, 9, 26, 7, 24.6], bc); else inShape(() => { c.moveTo(4, 18); c.lineTo(12, 17.6); c.lineTo(18, 14); c.lineTo(20, 34); c.lineTo(3, 34); }, () => { const col = st === 'stubble' ? U.mix(skin, bc, .34) : bc; ell(13, 15.6, st === 'stubble' ? 7.6 : 8, 7.4, col); if (st === 'long') poly([6, 19, 16, 20, 12, 28, 8, 30], col); }); }
          ell(18.6, 15.4, 1.8, 2.5, skinD); ell(18.6, 15.4, .9, 1.4, sh(skin, -.3));
          sideFace(K, L, null, skin, shut);
          if (mc) { rr(5.8, 17.9, 5, 1.6, .8, mc); }
          hairSide(K, c, L, hair, hs, hw);
          headwear(K, c, L, hw, false, 1);
        }
      });
    }
    c.restore();
  }
  function stache(K, L, mc) {
    const st = L.stache; if (st === 'thin') { K.line([13, 18.9, 16, 18.2, 19, 18.9], mc, .9); return; }
    K.poly([16, 17.7, 19.4, 18.2, 21.2, 20, 18.6, 19.8, 16, 19.2, 13.4, 19.8, 10.8, 20, 12.6, 18.2], mc);
    if (st === 'curl') { K.line([11.4, 19.4, 9.6, 19, 9.6, 17.4], mc, .9); K.line([20.6, 19.4, 22.4, 19, 22.4, 17.4], mc, .9); }
  }
  function mouth(K, L, cx, y, skin, mood, talk) {
    const { ell, line, c } = K, lip = L.lips || U.mix(skin, '#8a2f2a', .6), dk = '#4a1620';
    const arc = (w, d, col, lw) => { c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx - w, y); c.quadraticCurveTo(cx, y + d, cx + w, y); c.stroke(); };
    if (mood === 'surprised') { ell(cx, y + .6, talk ? 1.9 : 1.4, talk ? 2.2 : 1.6, dk); return; }
    if (talk || mood === 'happy') { const w = mood === 'happy' ? 2.9 : 1.9, d = (talk ? 4.4 : 3) * (mood === 'angry' || mood === 'worried' ? .8 : 1); c.fillStyle = dk; c.beginPath(); c.moveTo(cx - w, y - .4); c.quadraticCurveTo(cx, y + d * 1.2, cx + w, y - .4); c.closePath(); c.fill(); if (mood === 'happy') K.px(cx - w * .7, y - .3, w * 1.4, .9, '#fffaf0'); else ell(cx, y + 1.3, 1, .6, '#c9596b'); return; }
    if (mood === 'angry') { line([cx - 2.2, y + .8, cx, y, cx + 2.2, y + .8], lip, 1.1); return; }
    if (mood === 'worried' || mood === 'sad') { arc(1.9, -1.5, lip, 1.1); return; }
    arc(L.lips ? 1.8 : 2.1, 1.9, lip, L.lips ? 1.5 : 1.1);
  }
  function face(K, L, glow, skin, shut, mood, talk) {
    const { ell, px, line } = K;
    if (glow) { for (const [x, d] of [[12.8, 1], [19.2, -1]]) { K.poly([x - 2 , 14.6 - d * .8, x + 2, 14.6 + d * .8, x + 1, 16.4, x - 1, 16.4], glow); ell(x, 15.4, .6, .6, '#ffe0ee'); } return; }
    const eye = L.eye || '#3a2216', kid = L.age === 'kid', old = L.age === 'old', type = L.eyes || (kid ? 'big' : 'mid');
    let [rx, ry] = { big: [2.2, 2.7], mid: [2, 2.2], narrow: [2.1, 1.55] }[type];
    if (mood === 'surprised') ry *= 1.25; if (mood === 'angry') ry *= .86; if (mood === 'sad') ry *= .8;
    const ink = '#241320', bw = L.brow || (kid ? .9 : 1.2), bc = L.browCol || U.shade(old && L.hair ? L.hair : L.hair || '#2a1a12', old ? 0 : -.1);
    if (old) { for (const [x, d] of [[10.6, -1], [21.4, 1]]) { line([x - d * 1.6, 18.2, x + d * .8, 17.8], U.shade(skin, -.2), .6); line([x + d * 1.6, 14.4, x + d * 2.8, 13.8], U.shade(skin, -.2), .5); } line([13, 8.8, 16, 8.4, 19, 8.8], U.shade(skin, -.16), .6); line([12.6, 18.6, 11.8, 20.6], U.shade(skin, -.2), .6); line([19.4, 18.6, 20.2, 20.6], U.shade(skin, -.2), .6); }
    if (L.blush || mood === 'happy') { ell(10, 18.3, 1.8, 1, U.mix(skin, '#ff7a78', .42)); ell(22, 18.3, 1.8, 1, U.mix(skin, '#ff7a78', .42)); }
    const joy = mood === 'happy' && !talk;
    [[12.4, -1], [19.6, 1]].forEach(([x, d]) => { // d: outward
      if (shut || (joy && type !== 'big')) line(joy ? [x - 1.9, 15.6, x, 14.2, x + 1.9, 15.6] : [x - 1.9, 15.2, x, 16, x + 1.9, 15.2], ink, 1);
      else {
        ell(x, 15, rx, ry, '#fbf7f0'); const r = mood === 'surprised' ? .8 : 1; ell(x + .1, 15.2, rx * .68 * r, Math.min(ry * .84, 2.1) * r, eye); ell(x + .1, 15.4, rx * .36 * r, ry * .45 * r, '#160c12'); ell(x + .75, 14.3, .6, .6, '#ffffff');
        line([x - rx * .95, 15 - ry * .55, x - rx * .2, 15 - ry, x + rx * .4, 15 - ry, x + rx * .95, 15 - ry * .55], ink, L.lash ? 1 : .75);
        if (L.lash) line([x + d * rx * .9, 15 - ry * .5, x + d * (rx + 1), 15 - ry * .95], ink, .8);
        if (joy) K.line([x - rx, 16.9, x, 16.3, x + rx, 16.9], U.shade(skin, -.06), 1.1);
      }
      const up = mood === 'surprised' ? -1.4 : mood === 'happy' ? -.5 : 0, inn = mood === 'angry' ? 1.5 : mood === 'worried' || mood === 'sad' ? -1.3 : 0, out = mood === 'angry' ? -.5 : mood === 'worried' || mood === 'sad' ? .7 : 0, y = 11.7 - (type === 'big' ? .3 : 0) + up;
      line([x + d * 2.3, y + .4 + out, x + d * .2, y - .3 + (out + inn) / 2, x - d * 1.9, y + .1 + inn], bc, bw);
    });
    if (mood === 'angry') { line([15.2, 11.6, 15.4, 13], U.shade(skin, -.28), .6); line([16.8, 11.6, 16.6, 13], U.shade(skin, -.28), .6); }
    const nd = U.shade(skin, -.24);
    if (L.nose === 'long') { line([16.6, 13.8, 17, 17, 15.2, 17.6], nd, .8); } else if (L.nose === 'round') { ell(16, 17.2, 1.8, 1.3, U.shade(skin, -.1)); ell(15.6, 16.8, .8, .5, U.shade(skin, .24)); line([14.6, 18, 16, 18.4, 17.4, 18], nd, .6); } else if (L.nose === 'hook') { line([15.8, 13.4, 17.2, 16, 16.4, 18, 15, 17.4], nd, .9); } else line([15.4, 17.3, 16.4, 17.5], nd, .9);
    mouth(K, L, 16, 20, skin, mood, talk);
    if (L.scar) line([20.6, 11.4, 21.6, 14, 21, 18], U.mix(skin, '#c2452f', .55), .9);
    if (L.mole) ell(19.6, 19.4, .5, .5, '#4a2418');
    if (L.shades) { for (const x of [12.3, 19.7]) { K.rr(x - 3, 12.8, 6, 4.2, 1.6, '#17131f'); line([x - 1.8, 15.8, x + .2, 13.8], '#6f7f9a', .7); } line([14.8, 13.6, 17.2, 13.6], '#17131f', 1); }
    else if (L.glasses) { const g = L.glasses === true ? '#2a2030' : L.glasses; const c = K.c; c.strokeStyle = g; c.lineWidth = .9; for (const x of [12.4, 19.6]) { c.beginPath(); c.ellipse(x, 15.1, 2.9, 2.8, 0, 0, 7); c.stroke(); } line([15.2, 14.6, 16.8, 14.6], g, .8); line([9.4, 14.6, 7.4, 14.2], g, .7); line([22.6, 14.6, 24.6, 14.2], g, .7); }
  }
  function sideFace(K, L, glow, skin, shut) {
    const { ell, line } = K, type = L.eyes || (L.age === 'kid' ? 'big' : 'mid'), ry = { big: 2.6, mid: 2.1, narrow: 1.5 }[type];
    if (glow) { K.poly([8, 14.2, 11, 15, 10, 16.4, 8.4, 16.4], glow); return; }
    if (shut) line([8.3, 15.2, 9.8, 16, 11.4, 15.2], '#241320', .9);
    else { ell(9.9, 15, 1.7, ry, '#fbf7f0'); ell(9.5, 15.3, 1.15, ry * .8, L.eye || '#3a2216'); ell(9.8, 14.3, .5, .5, '#fff'); line([8.2, 15 - ry * .6, 9.6, 15 - ry, 11.6, 15 - ry * .6], '#241320', .8); if (L.lash) line([11.4, 15 - ry * .5, 12.6, 14 - ry * .5], '#241320', .8); }
    line([8, 11.7, 9.6, 11.3, 11.7, 11.8], L.browCol || U.shade(L.hair || '#2a1a12', L.age === 'old' ? 0 : -.1), L.brow || 1.2);
    line([6.8, 20, 9, 19.8], L.lips || U.mix(skin, '#8a2f2a', .6), 1.1);
    if (L.blush) ell(11.4, 18.2, 1.5, .9, U.mix(skin, '#ff7a78', .45));
    if (L.age === 'old') line([12, 16.6, 13.6, 17.4], U.shade(skin, -.2), .6);
    if (L.shades) { K.rr(7.2, 12.8, 5.4, 4.2, 1.4, '#17131f'); line([12.6, 14, 18, 14.4], '#17131f', .9); }
    else if (L.glasses) { const c = K.c, g = L.glasses === true ? '#2a2030' : L.glasses; c.strokeStyle = g; c.lineWidth = .9; c.beginPath(); c.ellipse(9.8, 15.1, 2.5, 2.8, 0, 0, 7); c.stroke(); line([12.4, 14.4, 18, 14.2], g, .8); }
  }
  function hairFront(K, c, L, hair, hs, hw, back) {
    const { ell, rr, lin, rad, line, poly } = K;
    const hl = U.shade(hair, .38), hd = U.shade(hair, -.3);
    if (hw === 'turban' || hw === 'emma') { if (back) ell(16, 15, 9.6, 7, hair); else { rr(6.2, 11.5, 2.4, 6, 1, hair); rr(23.4, 11.5, 2.4, 6, 1, hair); } return; }
    if (hs === 'bald') {
      rr(6, 12.6, 2.5, 5.6, 1.2, hair); rr(23.5, 12.6, 2.5, 5.6, 1.2, hair);
      if (back) { c.save(); c.beginPath(); c.rect(0, 14, 32, 10); c.clip(); ell(16, 13.6, 9.7, 9.4, hair); c.restore(); }
      else ell(13, 7.5, 2.4, 1.3, U.shade(SKIN[L.skin || 'b'], .35));
      return;
    }
    const tie = L.tieCol || '#e84a7f';
    if (hs === 'afro') { for (let a = 0; a < 14; a++) { const t = Math.PI * (.92 + a * .083); ell(16 + Math.cos(t) * 10.4, 12.4 + Math.sin(t) * 9.6, 3.4, 3.4, a % 2 ? hair : U.shade(hair, .06)); } }
    if (hs === 'bun') { ell(16, 2.6, 4.4, 3.2, rad(16, 2, 4.6, hair)); rr(12.6, 4.4, 6.8, 1.4, .7, tie); }
    if (back) {
      ell(16, 13.2, 10.2, 10, rad(16, 13, 10, hair));
      if (hs === 'curly' || hs === 'afro') for (let i = 0; i < 16; i++) ell(9 + (i * 37 % 15), 6 + (i * 23 % 15), 2, 2, i % 3 ? hair : U.shade(hair, .14));
      if (hs === 'pony') { rr(13.8, 19, 4.4, 10, 2.2, lin(13, 0, 18, 0, hair)); rr(13.6, 18.6, 4.8, 1.6, .8, tie); }
      if (hs === 'braids') for (const x of [7.4, 21.2]) { for (let i = 0; i < 4; i++) ell(x + 1.6, 20 + i * 2.6, 1.9, 1.6, i % 2 ? hair : U.shade(hair, .14)); rr(x, 29, 3.2, 1.4, .6, tie); }
      if (hs === 'long' || hs === 'wavy') { rr(6, 14, 20, 15, 6, lin(6, 0, 26, 0, hair)); for (const x of [10, 14, 18, 22]) line([x, 18, x + (hs === 'wavy' ? 1.4 : 0), 23, x, 28], hd, .7); }
      if ((hs === 'short' || hs === 'side') && hw === 'none') { // tousled crown and a ragged nape
        poly([8.6, 6.4, 9.4, 1.8, 13, 4], hair); poly([12, 4.2, 16.4, .4, 18.6, 3.8], hair); poly([18, 4, 22.8, 2, 23, 6.6], hair);
        for (const x of [9.6, 12.8, 16, 19.2, 22.4]) poly([x - 1.9, 20 - Math.abs(x - 16) * .32, x + 1.9, 20 - Math.abs(x - 16) * .32, x + (x < 16 ? -.5 : .5), 24.6 - Math.abs(x - 16) * .45], hair);
        for (const [x, y, d] of [[10, 9, -1], [13, 13, -1], [19, 12, 1], [22, 9, 1], [16, 7, 0], [11, 17, -1], [21, 17, 1], [16, 17, 0]]) { line([16 + (x - 16) * .8, y - 2.4, x, y + 1.6], hl, .7); line([16 + (x - 16) * .8 + 1.4, y - 1.6, x + 1.4 + d * .3, y + 2.6], hd, .8); }
      }
      if (hs === 'pony' || hs === 'bun' || hs === 'braids' || hs === 'slick') for (const x of [9.6, 12.6, 19.4, 22.4]) line([x, 7.6 + Math.abs(x - 16) * .3, 16 + (x - 16) * .45, 18.4], x < 16 ? hl : hd, .7);
      line([10, 8, 13, 5.5], hl, 1.1); line([19, 5.6, 21, 7.4], hl, .8);
      return;
    }
    // front: crown + fringe
    c.fillStyle = rad(16, 10, 10, hair);
    c.beginPath(); c.arc(16, 13.4, 10.3, Math.PI * 1.0, Math.PI * 2.0);
    const fringe = { curly: [26, 13, 23, 11, 21, 13, 18.5, 11.2, 16, 13, 13.5, 11.2, 11, 13, 9, 11, 6, 13], afro: [26, 12, 21, 9.6, 16, 9, 11, 9.6, 6, 12], slick: [26, 14, 24.4, 10.4, 20, 7.6, 16, 9.4, 12, 7.6, 7.6, 10.4, 6, 14], side: [26.2, 15, 24.4, 11, 21, 8.8, 13, 7.4, 10, 11.4, 7.6, 11.6, 5.8, 15], wavy: [26.4, 15, 24, 10, 19, 8.8, 14, 7.2, 11.6, 11, 8.4, 12.4, 5.6, 15], bun: [26, 14, 23, 9.6, 16, 7.8, 9, 9.6, 6, 14], braids: [26, 14, 23, 9.8, 16.4, 7.4, 15.6, 7.4, 9, 9.8, 6, 14] }[hs] || [26.2, 15, 24, 11.8, 21.5, 12.8, 19.4, 10.6, 16.8, 12.6, 14, 10.4, 11.4, 12.5, 9, 11, 5.8, 15];
    for (let i = 0; i < fringe.length; i += 2) c.lineTo(fringe[i], fringe[i + 1]);
    c.closePath(); c.fill();
    if (hs === 'curly') for (let a = 0; a < 11; a++) { const t = Math.PI * (1.0 + a * .1), q = a % 2; ell(16 + Math.cos(t) * 9.8, 12.8 + Math.sin(t) * 9.6, 3, 3, q ? hair : U.shade(hair, .1)); }
    if (hs === 'short' && hw === 'none') { poly([10, 5.4, 12.4, 1.4, 15, 3.8], hair); poly([14, 4, 18, .8, 19.4, 4], hair); poly([18.6, 4.4, 23, 2.8, 22.8, 7], hair); for (const [x, y] of [[11, 7], [15, 6], [20, 6.6]]) line([x, y, x + .4, y + 3.4], hd, .7); }
    if (hs === 'slick') for (const x of [11, 14, 18, 21]) line([x, 8.2, 16 + (x - 16) * .7, 4.4], hl, .6);
    if (hs === 'side' || hs === 'wavy') { line([13, 7.2, 18, 5, 23.6, 9.6], hl, .8); line([14, 8, 20, 7.4], hd, .6); }
    if (L.temples) { rr(5.8, 11.4, 2.4, 5, 1, L.temples); rr(23.8, 11.4, 2.4, 5, 1, L.temples); line([7.4, 9.6, 9, 6.4], L.temples, .9); line([24.6, 9.6, 23, 6.4], L.temples, .9); }
    if (hs === 'long') { rr(5.2, 11, 3.6, 17, 1.8, lin(5, 0, 9, 0, hair)); rr(23.2, 11, 3.6, 17, 1.8, lin(23, 0, 27, 0, hair, 0, .3)); }
    if (hs === 'wavy') for (const [x, d] of [[6.6, 1], [25.4, -1]]) { for (let i = 0; i < 6; i++) ell(x + (i % 2) * d * 1.1, 13 + i * 3, 2.3, 2.3, i % 2 ? U.shade(hair, .1) : hair); line([x, 13, x + d, 18, x, 23, x + d, 28], hl, .6); }
    if (hs === 'pony') { rr(23.4, 12, 3, 6, 1.5, hair); }
    if (hs === 'braids') for (const x of [6.8, 25.2]) { for (let i = 0; i < 4; i++) ell(x, 17 + i * 2.7, 2, 1.7, i % 2 ? hair : U.shade(hair, .14)); rr(x - 1.8, 26.6, 3.6, 1.5, .6, tie); }
    if (['short', 'pony', 'slick', 'side'].includes(hs) && !L.temples) { rr(5.6, 12.4, 2.4, 5, 1, hair); rr(24, 12.4, 2.4, 5, 1, hair); }
    c.strokeStyle = hl; c.lineWidth = 1.2; c.beginPath(); c.arc(16, 13.4, 8.2, Math.PI * 1.18, Math.PI * 1.42); c.stroke();
  }
  function hairSide(K, c, L, hair, hs, hw) {
    const { ell, rr, lin, rad, line, poly } = K, tie = L.tieCol || '#e84a7f';
    if (hw === 'turban' || hw === 'emma') { rr(15.5, 11, 9, 8, 3, hair); return; }
    if (hs === 'bald') { rr(16, 12, 8, 6, 3, hair); return; }
    if (hs === 'bun') { ell(22, 3.6, 4.2, 3.8, rad(22, 3, 4, hair)); rr(18.6, 4.8, 5, 1.4, .6, tie); }
    if (hs === 'afro') for (let a = 0; a < 12; a++) { const t = Math.PI * (.96 + a * .115); ell(16 + Math.cos(t) * 10, 12.4 + Math.sin(t) * 9.6, 3.4, 3.4, a % 2 ? hair : U.shade(hair, .06)); }
    c.fillStyle = rad(17, 10, 10, hair);
    c.beginPath(); c.arc(15.6, 13.4, 10, Math.PI * 1.0, Math.PI * 2.05);
    const flat = ['slick', 'side', 'bun', 'braids', 'wavy', 'afro'].includes(hs);
    for (const [x, y] of flat ? [[25.5, 17], [23, 20.6], [20, 20], [17, 15], [15, 11.6], [11.5, 9], [7.4, 8.6]] : [[25.5, 17], [24, 21], [20, 21], [17, 16], [14, 12], [11.5, 11], [8.5, 12.5], [6, 12.5]]) c.lineTo(x, y);
    c.closePath(); c.fill();
    if (hs === 'curly') for (let a = 0; a < 8; a++) { const t = Math.PI * (1.0 + a * .15); ell(15.6 + Math.cos(t) * 9.6, 13 + Math.sin(t) * 9.4, 2.9, 2.9, a % 2 ? hair : U.shade(hair, .1)); }
    if (hs === 'short' && hw === 'none') { poly([9, 6, 9.6, 2.2, 13, 4], hair); poly([12, 4.4, 15, .8, 17.4, 3.8], hair); poly([20, 5, 24.6, 4, 24, 8], hair); }
    if (L.temples) rr(16.4, 11.4, 2.6, 4, 1, L.temples);
    if (hs === 'long') rr(17, 12, 8.5, 17, 4, lin(17, 0, 26, 0, hair));
    if (hs === 'wavy') for (let i = 0; i < 6; i++) { ell(20.6 + (i % 2), 13 + i * 3, 4.2, 2.6, i % 2 ? U.shade(hair, .1) : hair); }
    if (hs === 'pony') { rr(23, 13, 4, 10, 2, hair); rr(22.6, 13, 4.8, 1.6, .8, tie); }
    if (hs === 'braids') { for (let i = 0; i < 4; i++) ell(20.6, 18 + i * 2.7, 2, 1.7, i % 2 ? hair : U.shade(hair, .14)); rr(18.8, 27.6, 3.6, 1.5, .6, tie); }
    c.strokeStyle = U.shade(hair, .38); c.lineWidth = 1.2; c.beginPath(); c.arc(15.6, 13.4, 8, Math.PI * 1.2, Math.PI * 1.5); c.stroke();
  }
  function headwear(K, c, L, hw, back, side) {
    const { ell, rr, poly, lin, rad, line, px } = K, x0 = side ? 15.4 : 16;
    if (hw === 'tarboush') {
      const x = side ? -1 : 0;
      poly([10.5 + x, 6.8, 21.5 + x, 6.8, 20.4 + x, -.6, 11.6 + x, -.6], lin(10, 0, 22, 0, '#b3202a'));
      ell(16 + x, -.6, 4.4, 1.2, '#8a1820'); rr(10 + x, 5.6, 12, 1.8, .8, '#7a121a');
      line([16 + x, -.6, side ? 22 : 21, 1.5, side ? 22.6 : 21.6, 7.5], '#16101a', 1); rr((side ? 22 : 21) - .2, 6.6, 1.8, 2.4, .6, '#16101a');
    } else if (hw === 'cap') {
      const cc = L.cap || '#c0392b';
      c.fillStyle = rad(16, 7, 10, cc); c.beginPath(); c.arc(x0, 12.4, 10.4, Math.PI, Math.PI * 2); c.closePath(); c.fill();
      line([x0, 2.4, x0 - 4, 6, x0 - 5, 11], U.shade(cc, -.22), .7); line([x0, 2.4, x0 + 4, 6, x0 + 5, 11], U.shade(cc, -.22), .7);
      if (!back) { if (side) ell(6, 11.8, 6, 1.8, U.shade(cc, -.3)); else ell(16, 12, 9.5, 2.2, U.shade(cc, -.3)); if (L.badge && !side) { ell(16, 7.8, 2, 2, L.badge); ell(16, 7.8, .9, .9, U.shade(L.badge, -.3)); } }
      ell(x0, 2.4, 1.3, 1, U.shade(cc, .3));
    } else if (hw === 'taqiya') { // crocheted skullcap
      const cc = L.cap || '#f7f3ea'; c.save(); c.beginPath(); c.ellipse(x0, 9, 9.4, 6.6, 0, Math.PI, Math.PI * 2); c.closePath(); c.fillStyle = rad(16, 5, 9, cc); c.fill(); c.clip(); for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) ell(8 + i * 2.4 + (j % 2) * 1.2, 4 + j * 2.2, .5, .5, U.shade(cc, -.24)); c.restore(); rr(x0 - 9.6, 8.2, 19.2, 1.8, .8, U.shade(cc, -.1));
    } else if (hw === 'laurel') { for (let i = 0; i < 7; i++) { const t = Math.PI * (1.08 + i * .14); ell(x0 + Math.cos(t) * 9.6, 11.6 + Math.sin(t) * 6.6, 1.9, 1.1, i === 3 ? '#fff0b0' : '#e8b64c'); } }
    else if (hw === 'turban' || hw === 'emma') {
      const tc = L.turban || '#f4f1e6', d = U.shade(tc, -.2), l = U.shade(tc, .3);
      ell(x0, 7.5, 11, 5.8, rad(16, 7, 11, tc)); ell(x0, 3.8, 7.5, 3.6, rad(16, 3, 7, U.shade(tc, .05)));
      line([x0 - 10, 8.6, x0 - 2, 5.4, x0 + 6, 1.4], d, .9); line([x0 - 8.6, 11, x0 + 1, 8, x0 + 9, 3.8], d, .9); line([x0 - 3, 12.4, x0 + 5, 10, x0 + 10.6, 7], d, .9); line([x0 - 9, 6.4, x0 - 3, 3.6], l, .8); line([x0 - 4, 10.6, x0 + 4, 7.4], l, .7);
      if (hw === 'turban') { if (side) poly([22, 9, 25, 10, 25.4, 19, 22.6, 18], tc); else if (!back) poly([24, 9, 26.8, 10.4, 26.6, 18, 24.4, 17], U.shade(tc, -.1)); }
    }
  }

  // k = render density (1 → 34×50). Vector source means any density stays crisp.
  function thicken(c, k, ink) { for (let i = 1; i < Math.round(k * .75); i++) U.outline(c, ink, 110, { shade: false, flat: true }); }
  G.art.person = function (L, dir, fr, k = 1, mood, talk) {
    const key = JSON.stringify(L) + '|' + dir + '|' + fr + '|' + k + (mood || '') + (talk ? '+' : '');
    let cv = cache.get(key);
    if (cv) return cv;
    const realDir = dir === 3 ? 2 : dir;
    const [c, x] = U.canvas(34 * k, 50 * k);
    x.imageSmoothingEnabled = true; x.scale(k, k);
    drawPerson(x, L, realDir, fr, mood, talk);
    U.outline(c, L.outline || '#1b1028', 110, { depth: k });
    thicken(c, k, L.outline || '#1b1028');
    cv = dir === 3 ? U.flip(c) : c;
    cv.lw = 17; cv.lh = 25;
    cache.set(key, cv);
    return cv;
  };
  G.art.personBig = function (L, dir, scale) {
    const s = G.art.person(L, dir, 0);
    const [c, x] = U.canvas(s.lw * scale, s.lh * scale);
    x.drawImage(s, 0, 0, c.width, c.height);
    return c;
  };
  // portrait (head & shoulders) for dialog boxes: the face shows the mood, and talks
  G.art.portrait = (() => { const m = new Map(); return (L, mood, talk) => {
    const k = JSON.stringify(L) + (mood || '') + (talk ? '+' : ''); if (m.has(k)) return m.get(k);
    const [c, x] = U.canvas(34 * 5, 50 * 5), kid = L.age === 'kid', y = kid ? 6 : L.age === 'old' ? 1.6 : 0; x.scale(5, 5);
    drawPerson(x, L, 0, 0, mood, talk); U.outline(c, L.outline || '#1b1028', 110, { depth: 3 }); thicken(c, 4, L.outline || '#1b1028');
    const [d, z] = U.canvas(160, 160); z.drawImage(c, 5, y * 5, 160, 160, 0, 0, 160, 160);
    const url = d.toDataURL(); m.set(k, url); return url;
  }; })();
  // how a line of dialogue is said, read from its words (js/ui.js); names in FIERCE scowl when they shout
  const MOOD = [
    ['happy', /ههه|مبروك|نورت|منور|أهلاً|أهلا |الحمد|برافو|جدع|شكر|تسلم|حبيبي|عاش|فرحان|جميل|الله عليك|عفارم|صباح|مساء|يا بطل|بالهنا|أحلى|وصلت!|اتفتح!|بطل مصر|بطل حقيقي|Wow|Amazing|حلوة|haha|thank|welcome|bravo|congrat|great job|well done|good morning/i],
    ['surprised', /؟!|!؟|\?!|!\?|إيه ده|معقول|مش ممكن|يا خبر|يا نهار|إزاي/],
    ['worried', /خلي بالك|خد بالك|خايف|قلق|ضلمت|مصيبة|اتقبض|اختف|بتغر|غرق|الحقوني|الحقني|خطر|ممنوع|طاقة غريبة|مسكون|careful|afraid|danger|worried|vanish/i],
    ['sad', /آسف|سامح|حزين|ندمان|وحشت|خسرت|ضاع|اتكسر|غلطانة|اتهزم|مات في|وجعي|بيكدب|زعلان|ولا مرة|sorry|forgive|lost everything/i],
  ];
  const FIERCE = new Set(['كمال الضبع', 'عزّام', 'عزّام الشرقاوي', 'تابع الكسوف', 'تابعة الكسوف', 'نخبة الكسوف', 'حرامي آثار']);
  G.art.moodOf = function (who, text) {
    const foe = FIERCE.has(who) || (who === 'سُهى' && !G.flag('sohaTurn'));
    if (foe && /!/.test(text) && !/؟!|\?!|سامح|آسف|sorry/i.test(text)) return 'angry';
    for (const [m, re] of MOOD) if (re.test(text)) return foe && m === 'happy' ? undefined : m;
    return undefined;
  };

  // ---------------------------------------------------------------- Meshmesh
  function drawCat(c, dir, fr, look) {
    const K = kit(c), { ell, rr, poly, lin, rad, line, px } = K;
    const black = look === 'black';
    const B = black ? '#2a2733' : '#ec9a42', L = black ? '#4a4558' : '#f8c47a', D = black ? '#16131c' : '#b8641e', belly = black ? '#3a3644' : '#fde6c4';
    const eye = look === 'bastet' ? '#ffd84a' : '#7ee06a', pink = '#f29aa0';
    const gold = '#ffcf3f', goldD = '#b9791a', blue = '#23b5b0', temple = look === 'temple' || look === 'bastet', bastet = look === 'bastet';
    const disc = (x, y) => { ell(x, y, 3.3, 3.3, goldD); ell(x, y, 2.7, 2.7, '#ff8a3a'); ell(x - .6, y - .7, 1.2, 1.1, '#ffd27a'); };
    const st = fr === 1;
    c.save(); c.translate(1, 1);
    if (dir === 0 || dir === 1) {
      const back = dir === 1;
      // tail
      line(back ? [16, 22, 18, 14, 22, 8 + (st ? 1 : 0)] : [22, 26, 28, 22, 28.5, 14 + (st ? 1.5 : 0)], B, 3.2);
      ell(16, 24, 8.2, 6.8, rad(16, 24, 8, B));
      if (!back) ell(16, 25.5, 4.6, 4.6, belly);
      rr(10, 25.5 + (st ? -.8 : 0), 3.6, 5.4, 1.6, B); rr(18.4, 25.5 + (st ? 0 : -.8), 3.6, 5.4, 1.6, B);
      ell(11.8, 30.8, 2.3, 1.4, back ? D : belly); ell(20.2, 30.8, 2.3, 1.4, back ? D : belly);
      if (temple) { // broad collar: gold, faience, gold
        ell(16, 20.2, bastet ? 7.2 : 6.6, bastet ? 4.6 : 3.2, goldD); ell(16, 19.8, bastet ? 6.8 : 6.2, bastet ? 4 : 2.7, gold);
        ell(16, 19.2, 5.6, bastet ? 3.1 : 2, blue); ell(16, 18.4, 5, 2.2, gold);
        if (!back) ell(16, bastet ? 23.6 : 22.2, 1.3, 1.3, bastet ? '#ff8a3a' : blue);
      }
      if (bastet) { for (const x of [11.8, 20.2]) rr(x - 2.1, 28, 4.2, 1.6, .5, gold); disc(16, 4.6); line(back ? [18.6, 15.4, 17.6, 17] : [27.4, 19.6, 29.6, 19], gold, 1.6); }
      poly([8.4, 11, 9.5, 2.8, 14.5, 8.5], B); poly([23.6, 11, 22.5, 2.8, 17.5, 8.5], B);
      if (!back) { poly([9.8, 9.5, 10.4, 5, 13, 8.4], pink); poly([22.2, 9.5, 21.6, 5, 19, 8.4], pink); }
      ell(16, 13.5, 8, 7, rad(16, 13.5, 8, B));
      // tabby stripes
      for (const [x, y, w] of [[14.6, 7.2, 1], [16.6, 7, 1], [12.6, 8, .8], [18.8, 8, .8]]) px(x, y, w, 3, D);
      if (back) { for (let i = 0; i < 4; i++) px(11 + i * 3, (temple ? bastet ? 24.4 : 23 : 19) + (i % 2), 1.4, temple ? 3 : 5, D); }
      else {
        ell(16, 16.5, 3.6, 2.4, black ? '#3a3644' : '#fbe1bd');
        if (bastet) for (const [x, d] of [[12.4, -1], [19.6, 1]]) line([x - 1.8 * d, 11.6, x + 1.6 * d, 12.6, x + 4 * d, 12], '#1c2c5a', 1.1);
        for (const x of [12.4, 19.6]) { ell(x, 13.2, 2, 2.4, eye); px(x - .3, 11.4, .8, 3.6, '#101010'); px(x + .5, 12, .8, .8, '#fff'); }
        poly([15, 15.6, 17, 15.6, 16, 16.8], pink);
        line([16, 16.8, 14.8, 17.8], D, .6); line([16, 16.8, 17.2, 17.8], D, .6);
        if (temple) { ell(23.4, 8.6, 1.5, 1.7, goldD); ell(23.4, 8.4, 1, 1.2, gold); }
        line([11, 16.4, 5.5, 15.5], 'rgba(255,255,255,.9)', .5); line([21, 16.4, 26.5, 15.5], 'rgba(255,255,255,.9)', .5);
      }
    } else {
      line([25, 21, 30, 17, 29.5, 9 + (st ? 1.5 : 0)], B, 3.2);
      ell(18.5, 22.5, 9, 6.4, rad(18.5, 22, 9, B));
      ell(16, 25, 5, 3.6, belly);
      for (const [x, o] of [[11, 0], [15, 1], [21, 0], [25, 1]]) rr(x - 1.6, 25 + ((o ^ (st ? 1 : 0)) ? -.8 : 0), 3.4, 6, 1.5, o ? D : B);
      for (let i = 0; i < 3; i++) px(17 + i * 3.4, 16.8, 1.3, 4.6, D);
      if (temple) { ell(12.6, 19.6, 3.4, bastet ? 4.2 : 3.4, goldD); ell(12.4, 19.4, 2.8, bastet ? 3.6 : 2.8, gold); ell(12.8, 19.4, 1.5, bastet ? 2.8 : 2, blue); }
      if (bastet) { for (const x of [11, 25]) rr(x - 1.9, 28, 4, 1.5, .5, gold); disc(11, 4.4); line([28.6, 14.6, 31, 14.6], gold, 1.6); }
      poly([6, 9.5, 6.6, 2, 11, 7.5], B); poly([12, 9, 13.5, 2.5, 16.4, 9], B); poly([7.2, 8.4, 7.6, 4.2, 10, 7.4], pink);
      ell(10, 13.5, 7.2, 6.6, rad(10, 13.5, 7, B));
      px(9, 7.5, 1, 3, D); px(11, 7.4, 1, 3, D);
      ell(5.4, 16, 3, 2.2, black ? '#3a3644' : '#fbe1bd');
      ell(7, 12.8, 1.7, 2.3, eye); px(6.6, 11, .8, 3.6, '#101010'); px(7.4, 11.7, .7, .7, '#fff');
      poly([2.4, 15, 3.6, 14.4, 3.4, 16], pink);
      if (bastet) line([5.6, 11.4, 8.6, 12.2, 10.8, 11.6], '#1c2c5a', 1);
      if (temple) { ell(15.6, 7.6, 1.5, 1.7, goldD); ell(15.6, 7.4, 1, 1.2, gold); }
      line([5, 16.6, .5, 16], 'rgba(255,255,255,.9)', .5);
    }
    c.restore();
  }
  G.art.cat = function (dir, fr, look, k = 1) {
    const key = 'hdcat|' + dir + '|' + fr + '|' + (look || '') + '|' + k;
    if (cache.has(key)) return cache.get(key);
    const [c, x] = U.canvas(34 * k, 34 * k);
    x.imageSmoothingEnabled = true; x.scale(k, k);
    drawCat(x, dir === 3 ? 2 : dir, fr, look);
    U.outline(c, '#1b1028', 110, { depth: k });
    thicken(c, k, '#1b1028');
    const cv = dir === 3 ? U.flip(c) : c;
    cv.lw = 17; cv.lh = 17;
    cache.set(key, cv);
    return cv;
  };
})();
