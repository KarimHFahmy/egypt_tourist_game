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
    return { ell, rr, poly, lin, rad, line, px };
  }

  // ---------------------------------------------------------------- people
  function drawPerson(c, L, dir, fr) {
    const K = kit(c), { ell, rr, poly, lin, rad, line, px } = K;
    const skin = SKIN[L.skin || 'b'], skinD = sh(skin, -.16), hair = L.hair || '#2a1a12';
    const top = L.top || '#3a6ea5', topD = sh(top, -.22), bot = L.bottom || '#2d3047', shoe = L.shoes || '#2a1e1a';
    const hw = L.head || 'none', hs = L.style || 'short', robe = !!L.robe;
    const A = fr === 1 || fr === 7 || fr === 10, B = fr === 2 || fr === 8 || fr === 11, h = fr === 7 || fr === 8 ? .5 : fr > 9 ? 1.45 : 1; // h: length of the stride
    const scarf = L.scarf || (hw === 'hood' ? '#2b1f45' : '#8e3b6e');
    const covered = hw === 'hijab' || hw === 'hood' || hw === 'shemagh' || hw === 'niqab';
    c.save(); c.translate(1, 1 + (A || B ? -Math.min(1, h) : 0));

    if (dir === 0 || dir === 1) {
      const back = dir === 1;
      // hair / scarf that falls behind the body
      if (!covered && hw !== 'turban' && hw !== 'emma' && hs === 'long') rr(5.5, 10, 21, 19, 6, lin(5, 0, 27, 0, hair));
      if (covered) poly([6, 18, 26, 18, 28, 31, 4, 31], lin(4, 0, 28, 0, scarf));
      // ---- legs / robe
      if (robe) {
        poly([9, 22, 23, 22, 26.5, 44.5, 5.5, 44.5], lin(6, 0, 27, 0, top));
        px(6, 42.5, 20, 2, sh(top, -.28));
        if (L.sash) rr(8.5, 30, 15, 2.2, 1, L.sash);
        ell(12, A ? 44.8 : 45.6, 3.4, 1.9, shoe); ell(20, B ? 44.8 : 45.6, 3.4, 1.9, shoe);
      } else {
        const la = A ? 11 - 2 * h : 11, lb = B ? 11 - 2 * h : 11;
        rr(10, 33, 5.6, la, 2, lin(10, 0, 16, 0, bot)); rr(16.4, 33, 5.6, lb, 2, lin(16, 0, 22, 0, bot, .1, .3));
        ell(12.6, 33 + la + .6, 3.6, 2, shoe); ell(19.4, 33 + lb + .6, 3.6, 2, shoe);
        px(9.4, 33 + la + 1.6, 6.4, .9, sh(shoe, .55)); px(16.2, 33 + lb + 1.6, 6.4, .9, sh(shoe, .55));
        if (L.skirt) poly([8.5, 31, 23.5, 31, 25.5, 40, 6.5, 40], lin(6, 0, 26, 0, L.skirt));
      }
      // ---- arms (behind torso edges)
      const aL = A ? 1.5 * h : B ? -h : 0, aR = A ? -h : B ? 1.5 * h : 0;
      const P = { 3: [[4.2, 30], [28.6, 31]], 4: [[3.4, 31.5], [29.6, 12.5]], 5: [[2.8, 28], [29.4, 28]], 6: [[2.6, 10.5], [29.6, 10.5]] }[fr];
      if (P) P.forEach(([hx, hy], i) => { const sx = i ? 24 : 8; line([sx, 24.4, (sx + hx) / 2 + (i ? 1.6 : -1.6), (24.4 + hy) / 2 + 1, hx, hy], i ? sh(top, -.1) : top, 4.4); ell(hx, hy, 2.4, 2.3, i ? skinD : skin); if (i && (fr === 3 || fr === 4)) ell(hx, hy - 2, 1.7, 1.7, '#ffe39a'); });
      else {
      rr(4.6, 22.5 + aL, 4.4, 10, 2.2, lin(4, 0, 9, 0, top)); ell(6.8, 33 + aL, 2.2, 2.1, skin);
      rr(23, 22.5 + aR, 4.4, 10, 2.2, lin(23, 0, 28, 0, top, 0, .3)); ell(25.2, 33 + aR, 2.2, 2.1, skinD);
      }
      // ---- torso
      rr(8.3, 21.3, 15.4, 14.2, 4.5, lin(8, 0, 24, 0, top));
      if (L.vest) { rr(8.3, 21.3, 4, 14, 2, L.vest); rr(19.7, 21.3, 4, 14, 2, L.vest); }
      px(9, 33.6, 14, 1.2, topD);
      if (!back) {
        if (!covered && !robe) poly([13.2, 21.3, 18.8, 21.3, 16, 24.6], skin);
        if (robe) { line([16, 22, 16, 30], sh(top, -.15), .8); if (!L.sash) ell(16, 23, 2.2, 1.2, skinD); }
        if (L.emblem) { ell(16, 27.5, 2.6, 2.6, L.emblem); ell(16.9, 27.1, 2, 2, top); }
        if (L.bag) line([10, 22.5, 22, 33], sh(L.bag, -.35), 1.4);
      } else if (L.bag) { rr(10, 22.5, 12, 10.5, 3, lin(10, 0, 22, 0, L.bag)); px(11, 26.5, 10, 1, sh(L.bag, -.3)); rr(13.5, 28.5, 5, 3, 1, sh(L.bag, .2)); }
      // ---- head
      if (covered) {
        ell(16, 14, 11.2, 12, rad(16, 14, 12, scarf));
        if (!back) {
          ell(16, 15.4, 6.9, 7.6, rad(16, 15.4, 7.6, skin));
          if (hw === 'hood') ell(16, 15.4, 6.9, 7.6, 'rgba(18,10,32,.9)');
          face(K, L, 16, hw === 'hood' ? '#ff5d9e' : null, skin, fr === 9);
          if (hw === 'niqab') rr(8.5, 17, 15, 8, 3, rad(16, 20, 8, scarf));
          // folded edge around the face
          c.strokeStyle = sh(scarf, .25); c.lineWidth = 1.1; c.beginPath(); c.ellipse(16, 15.2, 7.6, 8.3, 0, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
        } else { c.strokeStyle = sh(scarf, -.2); c.lineWidth = .9; c.beginPath(); c.moveTo(16, 4); c.quadraticCurveTo(18, 14, 15, 24); c.stroke(); }
        if (hw === 'shemagh') { for (let i = 0; i < 9; i++) px(7 + i * 2, 7 + (i % 2) * 2, 1, 1, '#ffffff'); c.strokeStyle = '#141018'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(16, 7.5, 8.5, 2.6, 0, 0, Math.PI * 2); c.stroke(); }
        if (L.earring && !back) { ell(8.3, 19, .9, .9, '#e8b64c'); ell(23.7, 19, .9, .9, '#e8b64c'); }
      } else {
        rr(13.5, 19.5, 5, 3.5, 1.2, skinD);
        if (!back) { ell(6.6, 15, 1.6, 2.4, skin); ell(25.4, 15, 1.6, 2.4, skinD); }
        ell(16, 13.6, 9.6, 9.4, rad(16, 13.6, 9.6, skin));
        if (!back) {
          face(K, L, 16, null, skin, fr === 9);
          if (L.beard) { c.save(); c.beginPath(); c.rect(0, 17.2, 32, 12); c.clip(); ell(16, 16.5, 9, 7.2, rad(16, 18, 8, L.beard === true ? hair : L.beard)); c.restore(); px(14.4, 19.4, 3.2, .9, sh(skin, -.45)); }
          if (L.mustache) rr(12.6, 18, 6.8, 1.5, .8, L.mustache === true ? hair : L.mustache);
        }
        hairFront(K, c, L, hair, hs, hw, back);
        headwear(K, c, L, hw, back, 0);
      }
    } else {
      // ===================== side view, facing left =====================
      if (!covered && hs === 'long' && hw !== 'turban' && hw !== 'emma') rr(15, 10, 11, 18, 5, lin(15, 0, 26, 0, hair));
      if (covered) poly([12, 18, 25, 18, 26, 31, 11, 31], lin(11, 0, 26, 0, scarf));
      // back leg / arm first
      if (robe) {
        poly([11, 22, 21, 22, 24, 44.5, 7.5, 44.5], lin(7, 0, 24, 0, top));
        px(8, 42.5, 16, 2, sh(top, -.28)); if (L.sash) rr(11, 30, 10, 2.2, 1, L.sash);
        ell(A ? 11.5 - 2.5 * h : 11.5, 45.4, 4, 1.9, shoe); if (A || B) ell(B ? 18 : 19, 45.2, 3.6, 1.8, sh(shoe, -.2));
      } else {
        if (A || B) { // legs swing from the hip: one forward, the other back
          const leg = (d, col, sc) => { const fx = 15.4 + (d < 0 ? -4.4 : 4.6) * h, up = d > 0 ? h : 0; poly([13, 33, 18.4, 33, fx + 2.5, 44 - up, fx - 2.5, 44 - up], col); ell(fx - .9, 44.7 - up, 3.9, 2, sc); };
          leg(A ? 1 : -1, sh(bot, -.25), sh(shoe, -.15)); leg(A ? -1 : 1, lin(10, 0, 20, 0, bot), shoe);
        }
        else { rr(12.4, 33.4, 7, 11, 2.5, lin(12, 0, 19, 0, bot)); ell(13.6, 45, 4.4, 2, shoe); }
        if (L.skirt) poly([10.5, 31, 21.5, 31, 23.5, 40, 8.5, 40], lin(8, 0, 23, 0, L.skirt));
      }
      rr(10.4, 21.3, 11.2, 14.2, 4.5, lin(10, 0, 22, 0, top));
      px(11, 33.6, 10, 1.2, topD);
      if (L.bag) { rr(19.5, 22.4, 5.2, 10.5, 2.2, lin(19, 0, 25, 0, L.bag)); }
      const ax = A ? 3 * h : B ? -3 * h : 0; // arms swing against the legs
      rr(13.6 + ax, 22.6, 4.4, 10, 2.2, lin(13 + ax, 0, 18 + ax, 0, top, .1, .3)); ell(15.8 + ax, 33, 2.2, 2.1, skin);
      // head
      if (covered) {
        ell(16, 14, 10.4, 11.5, rad(16, 14, 11, scarf));
        ell(11.6, 15.6, 5.2, 7, rad(11.6, 15.6, 6, skin));
        if (hw === 'hood') ell(11.6, 15.6, 5.2, 7, 'rgba(18,10,32,.9)');
        sideFace(K, L, hw === 'hood' ? '#ff5d9e' : null, skin, fr === 9);
        if (hw === 'niqab') rr(5.5, 17, 10, 8, 3, scarf);
        if (hw === 'shemagh') { for (let i = 0; i < 6; i++) px(13 + i * 2, 8 + (i % 2) * 3, 1, 1, '#fff'); c.strokeStyle = '#141018'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(16, 7.5, 8.2, 2.4, 0, 0, Math.PI * 2); c.stroke(); }
      } else {
        rr(14, 19.5, 5, 3.5, 1.2, skinD);
        ell(15.3, 13.6, 9.2, 9.4, rad(15.3, 13.6, 9.4, skin));
        ell(6.4, 16.4, 1.5, 1.3, skin); // nose
        ell(18.6, 15.4, 1.8, 2.5, skinD); ell(18.6, 15.4, .9, 1.4, sh(skin, -.3));
        sideFace(K, L, null, skin, fr === 9);
        if (L.beard) { c.save(); c.beginPath(); c.rect(0, 17, 32, 12); c.clip(); ell(12.5, 17.5, 7.5, 6.6, L.beard === true ? hair : L.beard); c.restore(); }
        if (L.mustache) rr(6.3, 18, 4.6, 1.5, .8, L.mustache === true ? hair : L.mustache);
        hairSide(K, c, L, hair, hs, hw);
        headwear(K, c, L, hw, false, 1);
      }
    }
    c.restore();
  }
  function face(K, L, cx, glow, skin, shut) {
    const { ell, px, rr } = K;
    if (glow) { ell(12.6, 15, 1.4, 1, glow); ell(19.4, 15, 1.4, 1, glow); return; }
    const eye = L.eye || '#2a1a12';
    if (shut) for (const x of [12.4, 19.6]) K.line([x - 1.9, 15.4, x, 16.1, x + 1.9, 15.4], eye, .9);
    else for (const x of [12.4, 19.6]) { ell(x, 15, 2.1, 2.5, '#fbf7f0'); ell(x + .2, 15.4, 1.45, 2, eye); px(x + .5, 13.9, 1, 1, '#ffffff'); }
    px(10.3, 11.6, 3.8, 1, U.shade(L.hair || '#2a1a12', -.1)); px(17.9, 11.6, 3.8, 1, U.shade(L.hair || '#2a1a12', -.1));
    px(15.6, 17.4, 1, 1, U.shade(skin, -.22));
    rr(14.5, 19.2, 3, 1, .5, '#a5503e');
    if (L.blush) { ell(10.3, 18.3, 1.6, .9, U.mix(skin, '#ff7a78', .5)); ell(21.7, 18.3, 1.6, .9, U.mix(skin, '#ff7a78', .5)); }
    if (L.glasses) { const c = K; c.line([10, 13, 14.8, 13, 14.8, 17, 10, 17, 10, 13], '#1b1028', .9); c.line([17.2, 13, 22, 13, 22, 17, 17.2, 17, 17.2, 13], '#1b1028', .9); c.line([14.8, 14.4, 17.2, 14.4], '#1b1028', .8); }
  }
  function sideFace(K, L, glow, skin, shut) {
    const { ell, px, rr } = K;
    if (glow) { ell(9.5, 15, 1.3, 1, glow); return; }
    if (shut) K.line([8.3, 15.4, 9.8, 16.1, 11.4, 15.5], L.eye || '#2a1a12', .9);
    else { ell(10, 15, 1.7, 2.4, '#fbf7f0'); ell(9.5, 15.4, 1.2, 1.9, L.eye || '#2a1a12'); px(9.7, 13.9, .9, .9, '#fff'); }
    px(8, 11.6, 3.6, 1, U.shade(L.hair || '#2a1a12', -.1));
    rr(7, 19.2, 2.4, 1, .5, '#a5503e');
    if (L.blush) ell(11, 18.2, 1.5, .9, U.mix(skin, '#ff7a78', .5));
    if (L.glasses) { K.line([7.5, 13, 12.5, 13, 12.5, 17, 7.5, 17, 7.5, 13], '#1b1028', .9); K.line([12.5, 14.4, 18, 14.2], '#1b1028', .8); }
  }
  function hairFront(K, c, L, hair, hs, hw, back) {
    const { ell, rr, lin, rad, line } = K;
    const hl = U.shade(hair, .38);
    if (hw === 'turban' || hw === 'emma') { if (back) ell(16, 15, 9.6, 7, hair); else { rr(6.2, 11.5, 2.4, 6, 1, hair); rr(23.4, 11.5, 2.4, 6, 1, hair); } return; }
    if (hs === 'bald') {
      rr(6, 13, 2.4, 5, 1, hair); rr(23.6, 13, 2.4, 5, 1, hair);
      if (back) { c.save(); c.beginPath(); c.rect(0, 14, 32, 10); c.clip(); ell(16, 13.6, 9.7, 9.4, hair); c.restore(); }
      else ell(13, 7.5, 2.4, 1.3, U.shade(SKIN[L.skin || 'b'], .35));
      return;
    }
    if (back) {
      ell(16, 13.2, 10.2, 10, rad(16, 13, 10, hair));
      if (hs === 'pony') { rr(13.8, 19, 4.4, 10, 2.2, lin(13, 0, 18, 0, hair)); rr(13.6, 18.6, 4.8, 1.6, .8, '#e84a7f'); }
      if (hs === 'long') rr(6, 14, 20, 14, 6, lin(6, 0, 26, 0, hair));
      line([10, 8, 13, 5.5], hl, 1.1);
      return;
    }
    // front: crown + jagged fringe
    c.fillStyle = rad(16, 10, 10, hair);
    c.beginPath(); c.arc(16, 13.4, 10.3, Math.PI * 1.0, Math.PI * 2.0);
    const fringe = hs === 'curly' ? [26, 13, 23, 11, 21, 13, 18.5, 11.2, 16, 13, 13.5, 11.2, 11, 13, 9, 11, 6, 13] : [26.2, 15, 24, 11.8, 21.5, 12.8, 19.4, 10.6, 16.8, 12.6, 14, 10.4, 11.4, 12.5, 9, 11, 5.8, 15];
    for (let i = 0; i < fringe.length; i += 2) c.lineTo(fringe[i], fringe[i + 1]);
    c.closePath(); c.fill();
    if (hs === 'curly') for (let a = 0; a < 9; a++) { const t = Math.PI * (1.02 + a * .12); ell(16 + Math.cos(t) * 9.8, 13 + Math.sin(t) * 9.6, 2.9, 2.9, hair); }
    if (hs === 'long') { rr(5.2, 11, 3.6, 17, 1.8, lin(5, 0, 9, 0, hair)); rr(23.2, 11, 3.6, 17, 1.8, lin(23, 0, 27, 0, hair, 0, .3)); }
    if (hs === 'pony') { rr(23.4, 12, 3, 6, 1.5, hair); }
    if (hs === 'short' || hs === 'pony') { rr(5.6, 12.4, 2.4, 5, 1, hair); rr(24, 12.4, 2.4, 5, 1, hair); }
    c.strokeStyle = hl; c.lineWidth = 1.2; c.beginPath(); c.arc(16, 13.4, 8.2, Math.PI * 1.18, Math.PI * 1.42); c.stroke();
  }
  function hairSide(K, c, L, hair, hs, hw) {
    const { ell, rr, lin, rad } = K;
    if (hw === 'turban' || hw === 'emma') { rr(15.5, 11, 9, 8, 3, hair); return; }
    if (hs === 'bald') { rr(16, 12, 8, 6, 3, hair); return; }
    c.fillStyle = rad(17, 10, 10, hair);
    c.beginPath(); c.arc(15.6, 13.4, 10, Math.PI * 1.0, Math.PI * 2.05);
    for (const [x, y] of [[25.5, 17], [24, 21], [20, 21], [17, 16], [14, 12], [11.5, 11], [8.5, 12.5], [6, 12.5]]) c.lineTo(x, y);
    c.closePath(); c.fill();
    if (hs === 'curly') for (let a = 0; a < 7; a++) { const t = Math.PI * (1.0 + a * .17); ell(15.6 + Math.cos(t) * 9.6, 13 + Math.sin(t) * 9.4, 2.8, 2.8, hair); }
    if (hs === 'long') rr(17, 12, 8.5, 17, 4, lin(17, 0, 26, 0, hair));
    if (hs === 'pony') { rr(23, 13, 4, 10, 2, hair); rr(22.6, 13, 4.8, 1.6, .8, '#e84a7f'); }
    c.strokeStyle = U.shade(hair, .38); c.lineWidth = 1.2; c.beginPath(); c.arc(15.6, 13.4, 8, Math.PI * 1.2, Math.PI * 1.5); c.stroke();
  }
  function headwear(K, c, L, hw, back, side) {
    const { ell, rr, poly, lin, rad, line } = K;
    if (hw === 'tarboush') {
      const x = side ? -1 : 0;
      poly([10.5 + x, 6.8, 21.5 + x, 6.8, 20.4 + x, -.6, 11.6 + x, -.6], lin(10, 0, 22, 0, '#b3202a'));
      ell(16 + x, -.6, 4.4, 1.2, '#8a1820'); rr(10 + x, 5.6, 12, 1.8, .8, '#7a121a');
      line([16 + x, -.6, side ? 22 : 21, 1.5, side ? 22.6 : 21.6, 7.5], '#16101a', 1);
    } else if (hw === 'cap') {
      const cc = L.cap || '#c0392b';
      c.fillStyle = rad(16, 7, 10, cc); c.beginPath(); c.arc(side ? 15.4 : 16, 12.4, 10.4, Math.PI, Math.PI * 2); c.closePath(); c.fill();
      if (!back) { if (side) ell(6, 11.8, 6, 1.8, U.shade(cc, -.3)); else ell(16, 12, 9.5, 2.2, U.shade(cc, -.3)); }
      ell(side ? 15.4 : 16, 2.4, 1.3, 1, U.shade(cc, .3));
    } else if (hw === 'turban' || hw === 'emma') {
      const tc = L.turban || '#f4f1e6';
      ell(side ? 15.6 : 16, 7.5, 11, 5.8, rad(16, 7, 11, tc));
      ell(side ? 15.6 : 16, 3.8, 7.5, 3.6, rad(16, 3, 7, U.shade(tc, .05)));
      c.strokeStyle = U.shade(tc, -.16); c.lineWidth = .9;
      for (const [y, r] of [[7.2, 10], [9.6, 9.4], [4.6, 6.6]]) { c.beginPath(); c.ellipse(side ? 15.6 : 16, y, r, 2.2, -.12, 0, Math.PI); c.stroke(); }
    }
  }

  // k = render density (1 → 34×50). Vector source means any density stays crisp.
  function thicken(c, k, ink) { for (let i = 1; i < Math.round(k * .75); i++) U.outline(c, ink, 110, { shade: false, flat: true }); }
  G.art.person = function (L, dir, fr, k = 1) {
    const key = JSON.stringify(L) + '|' + dir + '|' + fr + '|' + k;
    let cv = cache.get(key);
    if (cv) return cv;
    const realDir = dir === 3 ? 2 : dir;
    const [c, x] = U.canvas(34 * k, 50 * k);
    x.imageSmoothingEnabled = true; x.scale(k, k);
    drawPerson(x, L, realDir, fr);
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
  // portrait (head & shoulders) for dialog boxes
  G.art.portrait = (() => { const m = new Map(); return (L) => {
    const k = JSON.stringify(L); if (m.has(k)) return m.get(k);
    const s = G.art.person(L, 0, 0); const [c, x] = U.canvas(96, 96);
    x.imageSmoothingEnabled = false; x.drawImage(s, 1, 0, 32, 32, 0, 0, 96, 96); // k=1 source
    const url = c.toDataURL(); m.set(k, url); return url;
  }; })();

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
