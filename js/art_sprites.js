'use strict';
// ============================================================
//  Sprites — chibi people built from a "look" description,
//  4 directions × 3 frames, auto-outlined.  Plus the cat,
//  emote bubbles, seal medallions and item icons.
// ============================================================
(function () {
  const cache = new Map();
  const SK = { a: '#f2c9a0', b: '#d9a577', c: '#b57a4f', d: '#8a5634', e: '#6b3f25' };
  G.looks = {};

  function px(c, x, y, w, h, col) { if (!col) return; c.fillStyle = col; c.fillRect(x + 1, y + 1, w, h); }

  function drawPerson(c, L, dir, fr) {
    const skin = SK[L.skin || 'b'], hair = L.hair || '#2a1a12', top = L.top || '#3a6ea5', bot = L.bottom || '#2d3047';
    const topD = U.shade(top, -.25), shoe = L.shoes || '#2a1e1a', skinD = U.shade(skin, -.18);
    const robe = !!L.robe, hw = L.head || 'none';
    const stepA = fr === 1, stepB = fr === 2;
    const bob = (stepA || stepB) ? 1 : 0;
    const Y = -bob; // whole body lifts 1px during steps

    if (dir === 0 || dir === 1) {
      // ---------- legs / robe ----------
      if (robe) {
        px(c, 4, 11 + Y, 8, 9, top); px(c, 3, 18 + Y, 10, 3, top); px(c, 11, 11 + Y, 1, 10, topD); px(c, 3, 20 + Y, 10, 1, topD);
        px(c, 5, 21 + (stepA ? -1 : 0), 2, 1, shoe); px(c, 9, 21 + (stepB ? -1 : 0), 2, 1, shoe);
        if (L.sash) px(c, 4, 15 + Y, 8, 1, L.sash);
      } else {
        const lA = stepA ? 2 : 3, lB = stepB ? 2 : 3;
        px(c, 5, 18 + Y, 3, lA, bot); px(c, 8, 18 + Y, 3, lB, bot); px(c, 8, 18 + Y, 1, lB, U.shade(bot, -.2));
        px(c, 5, 18 + Y + lA, 3, 1, shoe); px(c, 8, 18 + Y + lB, 3, 1, shoe);
        if (L.skirt) { px(c, 4, 16 + Y, 8, 4, L.skirt); px(c, 4, 19 + Y, 8, 1, U.shade(L.skirt, -.25)); }
      }
      // ---------- torso & arms ----------
      px(c, 4, 11 + Y, 8, 7, top); px(c, 11, 11 + Y, 1, 7, topD);
      if (L.vest) { px(c, 4, 11 + Y, 2, 7, L.vest); px(c, 10, 11 + Y, 2, 7, L.vest); }
      if (L.emblem && dir === 0) { px(c, 7, 13 + Y, 2, 2, L.emblem); }
      const aL = stepA ? 1 : 0, aR = stepB ? 1 : 0;
      px(c, 3, 11 + Y + aL, 1, 5, top); px(c, 3, 16 + Y + aL, 1, 1, skin);
      px(c, 12, 11 + Y + aR, 1, 5, topD); px(c, 12, 16 + Y + aR, 1, 1, skin);
      if (L.bag && dir === 0) { px(c, 10, 12 + Y, 1, 5, '#6b4226'); }
      if (L.bag && dir === 1) { px(c, 5, 12 + Y, 6, 5, L.bag); px(c, 5, 12 + Y, 6, 1, U.shade(L.bag, .25)); }
      // ---------- head ----------
      px(c, 4, 2 + Y, 8, 1, skin); px(c, 3, 3 + Y, 10, 7, skin); px(c, 4, 10 + Y, 8, 1, skin); px(c, 12, 4 + Y, 1, 5, skinD);
      if (dir === 0) {
        // face
        if (L.glasses) { px(c, 4, 6 + Y, 3, 2, '#1b1028'); px(c, 9, 6 + Y, 3, 2, '#1b1028'); px(c, 7, 6 + Y, 2, 1, '#1b1028'); px(c, 5, 6 + Y, 1, 1, '#9fd8ff'); px(c, 10, 6 + Y, 1, 1, '#9fd8ff'); }
        else { px(c, 5, 6 + Y, 1, 2, '#1b1028'); px(c, 10, 6 + Y, 1, 2, '#1b1028'); }
        if (L.blush) { px(c, 4, 8 + Y, 1, 1, '#e88a7a'); px(c, 11, 8 + Y, 1, 1, '#e88a7a'); }
        px(c, 7, 9 + Y, 2, 1, skinD);
        if (L.beard) { const bc = L.beard === true ? hair : L.beard; px(c, 4, 8 + Y, 8, 3, bc); px(c, 5, 11 + Y, 6, 1, bc); px(c, 7, 9 + Y, 2, 1, skinD); }
        if (L.mustache) px(c, 6, 8 + Y, 4, 1, L.mustache === true ? hair : L.mustache);
      }
      // ---------- hair / headwear ----------
      const back = dir === 1;
      const hs = L.style || 'short';
      if (hw === 'none' || hw === 'tarboush' || hw === 'cap') {
        if (hs === 'bald') { px(c, 3, 5 + Y, 1, 3, hair); px(c, 12, 5 + Y, 1, 3, hair); if (back) px(c, 3, 6 + Y, 10, 4, hair); }
        else {
          px(c, 4, 1 + Y, 8, 1, hair); px(c, 3, 2 + Y, 10, 3, hair); px(c, 3, 5 + Y, 2, 1, hair); px(c, 11, 5 + Y, 2, 1, hair); px(c, 3, 5 + Y, 1, 2, hair); px(c, 12, 5 + Y, 1, 2, hair);
          if (hs === 'curly') { px(c, 2, 2 + Y, 12, 4, hair); px(c, 3, 0 + Y, 3, 2, hair); px(c, 7, 0 + Y, 3, 1, hair); px(c, 11, 1 + Y, 2, 1, hair); }
          if (hs === 'long') { px(c, 2, 4 + Y, 2, 9, hair); px(c, 12, 4 + Y, 2, 9, hair); }
          if (hs === 'pony' && back) { px(c, 6, 10 + Y, 4, 4, hair); }
          if (back) { px(c, 3, 2 + Y, 10, 8, hair); if (hs === 'long') px(c, 3, 9 + Y, 10, 4, hair); }
          px(c, 5, 2 + Y, 3, 1, U.shade(hair, .25));
        }
        if (hw === 'tarboush') { px(c, 5, -1 + Y, 6, 4, '#b3202a'); px(c, 5, -1 + Y, 6, 1, '#d8434c'); px(c, 4, 2 + Y, 8, 1, '#8a1820'); px(c, 10, 0 + Y, 2, 1, '#111'); px(c, 11, 1 + Y, 1, 3, '#111'); }
        if (hw === 'cap') { const cc = L.cap || '#c0392b'; px(c, 3, 1 + Y, 10, 3, cc); px(c, 4, 0 + Y, 8, 1, cc); if (!back) px(c, 3, 4 + Y, 11, 1, U.shade(cc, -.3)); px(c, 5, 1 + Y, 3, 1, U.shade(cc, .3)); }
      } else if (hw === 'hijab' || hw === 'hood' || hw === 'shemagh' || hw === 'niqab') {
        const hc = L.scarf || (hw === 'hood' ? '#2b1f45' : '#8e3b6e');
        px(c, 3, 0 + Y, 10, 2, hc); px(c, 2, 2 + Y, 12, 10, hc); px(c, 3, 12 + Y, 10, 1, hc);
        if (!back) { px(c, 4, 4 + Y, 8, 6, skin); px(c, 5, 10 + Y, 6, 1, skin); px(c, 5, 6 + Y, 1, 2, '#1b1028'); px(c, 10, 6 + Y, 1, 2, '#1b1028'); px(c, 7, 9 + Y, 2, 1, skinD); if (L.blush) { px(c, 4, 8 + Y, 1, 1, '#e88a7a'); px(c, 11, 8 + Y, 1, 1, '#e88a7a'); } }
        px(c, 4, 0 + Y, 3, 1, U.shade(hc, .3)); px(c, 13, 3 + Y, 1, 8, U.shade(hc, -.25));
        if (hw === 'shemagh') { for (let i = 0; i < 6; i++) px(c, 3 + i * 2, 1 + Y + (i % 2), 1, 1, '#fff'); px(c, 3, 2 + Y, 10, 1, '#111'); }
        if (hw === 'hood') { px(c, 4, 4 + Y, 8, 1, '#120a20'); if (!back) { px(c, 5, 6 + Y, 1, 2, '#ff5d9e'); px(c, 10, 6 + Y, 1, 2, '#ff5d9e'); } }
        if (hw === 'niqab' && !back) { px(c, 4, 8 + Y, 8, 3, hc); }
      } else if (hw === 'turban' || hw === 'emma') {
        const tc = L.turban || '#f4f1e6';
        if (!back) { px(c, 3, 5 + Y, 1, 2, hair); px(c, 12, 5 + Y, 1, 2, hair); }
        else px(c, 3, 5 + Y, 10, 5, hair);
        px(c, 3, 0 + Y, 10, 5, tc); px(c, 2, 2 + Y, 12, 3, tc); px(c, 4, -1 + Y, 8, 1, tc);
        px(c, 3, 2 + Y, 10, 1, U.shade(tc, -.12)); px(c, 4, 4 + Y, 8, 1, U.shade(tc, -.12));
      }
      if (L.earring && !back) { px(c, 2, 8 + Y, 1, 1, '#e8b64c'); px(c, 13, 8 + Y, 1, 1, '#e8b64c'); }
    } else {
      // ================= side view (facing left) =================
      // legs
      if (robe) {
        px(c, 5, 11 + Y, 6, 9, top); px(c, 4, 17 + Y, 8, 4, top); px(c, 10, 11 + Y, 1, 10, topD);
        px(c, stepA ? 3 : 5, 21, 3, 1, shoe); px(c, stepA ? 9 : 8, 21 + (stepB ? -1 : 0), 3, 1, shoe);
        if (L.sash) px(c, 5, 15 + Y, 6, 1, L.sash);
      } else {
        if (stepA) { px(c, 3, 18 + Y, 3, 3, bot); px(c, 9, 18 + Y, 3, 3, U.shade(bot, -.2)); px(c, 2, 21 + Y, 4, 1, shoe); px(c, 9, 21 + Y, 3, 1, shoe); }
        else if (stepB) { px(c, 5, 18 + Y, 3, 3, bot); px(c, 7, 18 + Y, 3, 3, U.shade(bot, -.2)); px(c, 4, 21 + Y, 4, 1, shoe); px(c, 7, 21 + Y, 3, 1, shoe); }
        else { px(c, 6, 18 + Y, 4, 3, bot); px(c, 5, 21 + Y, 5, 1, shoe); }
        if (L.skirt) { px(c, 4, 16 + Y, 8, 4, L.skirt); }
      }
      px(c, 5, 11 + Y, 6, 7, top); px(c, 10, 11 + Y, 1, 7, topD);
      if (L.bag) { px(c, 10, 12 + Y, 2, 5, L.bag); }
      const ax = stepA ? 5 : stepB ? 9 : 7;
      px(c, ax, 12 + Y, 2, 4, topD); px(c, ax, 16 + Y, 2, 1, skin);
      // head
      px(c, 4, 2 + Y, 8, 1, skin); px(c, 3, 3 + Y, 9, 7, skin); px(c, 4, 10 + Y, 7, 1, skin); px(c, 2, 6 + Y, 1, 2, skin);
      if (L.glasses) { px(c, 3, 6 + Y, 3, 2, '#1b1028'); px(c, 4, 6 + Y, 1, 1, '#9fd8ff'); px(c, 6, 6 + Y, 4, 1, '#1b1028'); }
      else px(c, 4, 6 + Y, 1, 2, '#1b1028');
      px(c, 4, 9 + Y, 2, 1, skinD);
      if (L.beard) { const bc = L.beard === true ? hair : L.beard; px(c, 3, 8 + Y, 6, 3, bc); px(c, 4, 11 + Y, 4, 1, bc); }
      if (L.mustache) px(c, 3, 8 + Y, 3, 1, L.mustache === true ? hair : L.mustache);
      const hs = L.style || 'short';
      if (hw === 'none' || hw === 'tarboush' || hw === 'cap') {
        if (hs === 'bald') { px(c, 9, 5 + Y, 3, 4, hair); }
        else {
          px(c, 4, 1 + Y, 8, 1, hair); px(c, 3, 2 + Y, 9, 3, hair); px(c, 8, 5 + Y, 4, 4, hair); px(c, 11, 3 + Y, 1, 6, hair);
          if (hs === 'curly') { px(c, 2, 1 + Y, 11, 4, hair); px(c, 9, 0 + Y, 3, 1, hair); }
          if (hs === 'long') { px(c, 8, 5 + Y, 5, 8, hair); }
          if (hs === 'pony') { px(c, 11, 6 + Y, 3, 5, hair); }
          px(c, 5, 2 + Y, 3, 1, U.shade(hair, .25));
        }
        if (hw === 'tarboush') { px(c, 4, -1 + Y, 6, 4, '#b3202a'); px(c, 4, -1 + Y, 6, 1, '#d8434c'); px(c, 3, 2 + Y, 8, 1, '#8a1820'); px(c, 9, 0 + Y, 3, 1, '#111'); px(c, 11, 1 + Y, 1, 3, '#111'); }
        if (hw === 'cap') { const cc = L.cap || '#c0392b'; px(c, 3, 0 + Y, 9, 4, cc); px(c, 1, 4 + Y, 5, 1, U.shade(cc, -.3)); }
      } else if (hw === 'hijab' || hw === 'hood' || hw === 'shemagh' || hw === 'niqab') {
        const hc = L.scarf || (hw === 'hood' ? '#2b1f45' : '#8e3b6e');
        px(c, 3, 0 + Y, 9, 2, hc); px(c, 5, 2 + Y, 8, 10, hc); px(c, 3, 2 + Y, 3, 2, hc); px(c, 4, 11 + Y, 8, 2, hc);
        if (hw === 'shemagh') { px(c, 5, 2 + Y, 7, 1, '#111'); for (let i = 0; i < 4; i++) px(c, 6 + i * 2, 4 + Y + (i % 2) * 3, 1, 1, '#fff'); }
        if (hw === 'hood') { px(c, 4, 6 + Y, 1, 2, '#ff5d9e'); }
        if (hw === 'niqab') px(c, 2, 8 + Y, 5, 3, hc);
      } else if (hw === 'turban' || hw === 'emma') {
        const tc = L.turban || '#f4f1e6';
        px(c, 8, 5 + Y, 4, 4, hair); px(c, 2, 0 + Y, 11, 5, tc); px(c, 3, -1 + Y, 8, 1, tc); px(c, 2, 2 + Y, 11, 1, U.shade(tc, -.12));
      }
    }
  }

  G.art.person = function (L, dir, fr) {
    const key = JSON.stringify(L) + '|' + dir + '|' + fr;
    let cv = cache.get(key);
    if (cv) return cv;
    const realDir = dir === 3 ? 2 : dir;
    const [c, x] = U.canvas(18, 26);
    drawPerson(x, L, realDir, fr);
    U.outline(c, L.outline || '#1b1028');
    cv = dir === 3 ? U.flip(c) : c;
    cache.set(key, cv);
    return cv;
  };
  // big portrait (scaled head+torso) for dialog / battle
  G.art.personBig = function (L, dir, scale) {
    const s = G.art.person(L, dir, 0);
    const [c, x] = U.canvas(s.width * scale, s.height * scale);
    x.drawImage(s, 0, 0, s.width * scale, s.height * scale);
    return c;
  };

  // ---------------- Meshmesh the cat (follower) ----------------
  G.art.cat = function (dir, fr, look) {
    const key = 'cat|' + dir + '|' + fr + '|' + (look || '');
    if (cache.has(key)) return cache.get(key);
    const [c, x] = U.canvas(18, 18);
    const o = look === 'black' ? ['#24222c', '#3a3644', '#121018'] : ['#e8963c', '#f6b968', '#b86a22'];
    const [B, L, D] = o, eye = '#5fd16a';
    const p = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a + 1, b + 1, w, h); };
    const st = fr === 1;
    if (dir === 0 || dir === 1) {
      p(4, 8, 8, 6, B); p(4, 14, 2, 2 - (st ? 1 : 0), B); p(10, 14, 2, 2 - (st ? 0 : 1), B);
      p(4, 2, 8, 7, B); p(4, 1, 2, 2, B); p(10, 1, 2, 2, B); p(5, 1, 1, 1, '#f5a0a0'); p(10, 1, 1, 1, '#f5a0a0');
      if (dir === 0) { p(5, 5, 2, 2, eye); p(9, 5, 2, 2, eye); p(6, 5, 1, 2, '#111'); p(9, 5, 1, 2, '#111'); p(7, 7, 2, 1, '#f5a0a0'); p(5, 9, 6, 3, L); }
      else { p(5, 3, 6, 1, D); p(5, 5, 6, 1, D); p(12, 7 - (st ? 1 : 0), 2, 6, B); p(13, 5, 1, 3, B); }
      p(4, 3, 1, 1, D); p(11, 3, 1, 1, D);
    } else {
      p(3, 8, 11, 5, B); p(3, 13, 2, 3 - (st ? 1 : 0), B); p(11, 13, 2, 3 - (st ? 0 : 1), B); p(6, 13, 2, 2, D); p(13, 4 + (st ? 1 : 0), 2, 6, B); p(14, 2, 1, 3, B);
      p(1, 3, 7, 6, B); p(1, 2, 2, 2, B); p(5, 2, 2, 2, B); p(2, 5, 2, 2, eye); p(2, 5, 1, 2, '#111'); p(0, 7, 1, 1, '#f5a0a0');
      p(6, 9, 6, 1, D); p(8, 10, 4, 1, D);
    }
    U.outline(x.canvas, '#1b1028');
    let cv = c; if (dir === 3) cv = U.flip(c);
    cache.set(key, cv);
    return cv;
  };

  // ---------------- emote bubbles ----------------
  G.art.emote = function (ctx, x, y, kind, t) {
    const bob = Math.round(Math.sin(t * 8) * 1);
    y += bob;
    ctx.fillStyle = '#1b1028'; ctx.fillRect(x - 6, y - 12, 12, 11); ctx.fillRect(x - 1, y - 1, 3, 2);
    ctx.fillStyle = '#fffaf0'; ctx.fillRect(x - 5, y - 11, 10, 9); ctx.fillRect(x, y - 2, 1, 1);
    ctx.fillStyle = kind === '!' ? '#d13b2c' : kind === '♥' ? '#e84a7f' : '#2c4fa8';
    if (kind === '!') { ctx.fillRect(x - 1, y - 10, 2, 5); ctx.fillRect(x - 1, y - 4, 2, 1); }
    else if (kind === '?') { ctx.fillRect(x - 2, y - 10, 4, 1); ctx.fillRect(x + 1, y - 9, 1, 2); ctx.fillRect(x - 1, y - 7, 2, 1); ctx.fillRect(x - 1, y - 6, 1, 1); ctx.fillRect(x - 1, y - 4, 1, 1); }
    else if (kind === '♪') { ctx.fillRect(x, y - 10, 1, 6); ctx.fillRect(x - 2, y - 5, 3, 2); ctx.fillRect(x + 1, y - 10, 2, 1); ctx.fillRect(x + 2, y - 9, 1, 1); }
    else if (kind === '♥') { ctx.fillRect(x - 3, y - 9, 2, 2); ctx.fillRect(x + 1, y - 9, 2, 2); ctx.fillRect(x - 3, y - 8, 6, 2); ctx.fillRect(x - 2, y - 6, 4, 1); ctx.fillRect(x - 1, y - 5, 2, 1); }
    else if (kind === '…') { for (let i = 0; i < 3; i++) ctx.fillRect(x - 4 + i * 3, y - 6, 2, 2); }
    else if (kind === '💢') { ctx.fillStyle = '#d13b2c'; ctx.fillRect(x - 3, y - 9, 2, 2); ctx.fillRect(x + 1, y - 9, 2, 2); ctx.fillRect(x - 3, y - 5, 2, 2); ctx.fillRect(x + 1, y - 5, 2, 2); }
  };

  // ---------------- seal medallions ----------------
  G.SEAL_COLORS = ['#3faa5a', '#f2c230', '#3d8fe0', '#e8853c', '#9a5ad8', '#2fc0b0', '#d84a3a'];
  G.art.sealIcon = function (c, x, y, i, s = 16) {
    const k = s / 16, p = (a, b, w, h, col) => { c.fillStyle = col; c.fillRect(x + a * k, y + b * k, w * k, h * k); };
    const col = G.SEAL_COLORS[i % 7], D = U.shade(col, -.35), L = U.shade(col, .4);
    // medallion
    p(5, 0, 6, 1, '#1b1028'); p(3, 1, 10, 1, '#1b1028'); p(2, 2, 12, 1, '#1b1028'); p(1, 3, 14, 10, '#1b1028'); p(2, 13, 12, 1, '#1b1028'); p(3, 14, 10, 1, '#1b1028'); p(5, 15, 6, 1, '#1b1028');
    p(5, 1, 6, 1, '#e8b64c'); p(3, 2, 10, 1, '#e8b64c'); p(2, 3, 12, 10, '#e8b64c'); p(3, 13, 10, 1, '#b8862c'); p(5, 14, 6, 1, '#b8862c');
    p(4, 3, 8, 1, col); p(3, 4, 10, 8, col); p(4, 12, 8, 1, D); p(3, 4, 2, 2, L);
    const g = '#fff6d8';
    switch (i) {
      case 0: p(5, 6, 2, 5, g); p(9, 6, 2, 5, g); p(5, 5, 6, 1, g); p(7, 7, 2, 4, D); p(5, 4, 1, 1, g); p(10, 4, 1, 1, g); break; // gate twin minarets
      case 1: p(6, 5, 4, 4, g); p(7, 4, 2, 1, g); p(7, 9, 2, 1, g); p(5, 6, 1, 2, g); p(10, 6, 1, 2, g); p(4, 10, 8, 1, g); break; // sun over horizon
      case 2: p(7, 4, 2, 7, g); p(6, 7, 4, 4, g); p(5, 10, 6, 1, g); p(7, 3, 2, 1, '#ffe39a'); p(4, 5, 2, 1, '#ffe39a'); p(10, 5, 2, 1, '#ffe39a'); break; // lighthouse
      case 3: p(7, 5, 1, 6, g); p(5, 4, 3, 1, g); p(8, 4, 3, 1, g); p(4, 5, 1, 1, g); p(11, 5, 1, 1, g); p(4, 10, 8, 1, g); break; // palm
      case 4: p(7, 7, 2, 5, g); p(5, 7, 6, 1, g); p(6, 4, 1, 3, g); p(9, 4, 1, 3, g); p(7, 3, 2, 1, g); break; // ankh
      case 5: p(7, 5, 2, 6, g); p(3, 6, 4, 1, g); p(9, 6, 4, 1, g); p(4, 7, 3, 1, g); p(9, 7, 3, 1, g); p(5, 8, 2, 1, g); p(9, 8, 2, 1, g); break; // Isis wings
      case 6: p(7, 4, 2, 1, g); p(6, 5, 4, 1, g); p(5, 6, 6, 2, g); p(4, 8, 8, 2, g); p(3, 10, 10, 1, g); p(7, 5, 1, 1, '#fff'); break; // mountain
    }
  };
  G.art.sealURL = (() => { const m = {}; return i => { if (m[i]) return m[i]; const [c, x] = U.canvas(32, 32); G.art.sealIcon(x, 0, 0, i, 32); return (m[i] = c.toDataURL()); }; })();

  // ---------------- item icons (16px → used in bag) ----------------
  const ICON = {
    bread(p) { p(2, 7, 12, 6, '#d9a05b'); p(3, 6, 10, 1, '#e8b87a'); p(2, 12, 12, 1, '#a87038'); p(5, 8, 2, 1, '#f2d39b'); p(9, 9, 2, 1, '#f2d39b'); },
    taameya(p) { p(2, 9, 12, 4, '#e9e1d0'); for (let i = 0; i < 3; i++) { p(3 + i * 4, 6, 3, 3, '#6b8a2f'); p(3 + i * 4, 6, 3, 1, '#8aac44'); } },
    koshari(p) { p(2, 8, 12, 5, '#c0392b'); p(3, 6, 10, 3, '#e0a050'); p(4, 5, 8, 1, '#8a4a20'); p(5, 6, 1, 1, '#f2d39b'); p(9, 7, 1, 1, '#f2d39b'); p(2, 12, 12, 2, '#d8d8d8'); },
    karkade(p) { p(5, 3, 6, 11, '#d8e8f0'); p(6, 5, 4, 8, '#9b1b3a'); p(6, 5, 4, 1, '#c8385a'); p(9, 1, 1, 4, '#fff'); },
    erk(p) { p(5, 3, 6, 11, '#d8e8f0'); p(6, 5, 4, 8, '#5a3218'); p(6, 5, 4, 1, '#c8a080'); },
    yansoon(p) { p(4, 6, 8, 7, '#f2f2ee'); p(5, 7, 6, 4, '#d8c46a'); p(12, 8, 2, 3, '#f2f2ee'); p(6, 3, 1, 2, '#fff'); p(9, 2, 1, 3, '#fff'); },
    bead(p) { p(5, 4, 6, 8, '#2c4fa8'); p(4, 5, 8, 6, '#2c4fa8'); p(6, 6, 4, 4, '#fff'); p(7, 7, 2, 2, '#5fb3e0'); p(7, 7, 1, 1, '#111'); p(7, 1, 2, 3, '#e8b64c'); },
    feather(p) { p(7, 2, 2, 12, '#e8e0d0'); p(5, 3, 2, 9, '#5fb3e0'); p(9, 3, 2, 9, '#5fb3e0'); p(8, 14, 1, 2, '#8a6a4a'); },
    ticket(p) { p(1, 5, 14, 7, '#e8b64c'); p(1, 5, 14, 1, '#ffe39a'); p(4, 7, 6, 1, '#7a4a1a'); p(4, 9, 4, 1, '#7a4a1a'); p(11, 6, 1, 5, '#7a4a1a'); },
    scroll(p) { p(3, 4, 10, 8, '#e9d39b'); p(2, 3, 2, 10, '#c9a35b'); p(12, 3, 2, 10, '#c9a35b'); p(5, 6, 6, 1, '#7a4a1a'); p(5, 8, 5, 1, '#7a4a1a'); },
    key(p) { p(3, 6, 4, 4, '#e8b64c'); p(4, 7, 2, 2, '#1b1028'); p(7, 7, 7, 2, '#e8b64c'); p(11, 9, 1, 2, '#e8b64c'); p(13, 9, 1, 2, '#e8b64c'); },
  };
  G.art.iconURL = (() => { const m = {}; return k => { if (m[k]) return m[k]; const [c, x] = U.canvas(16, 16); const p = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); }; (ICON[k] || ICON.scroll)(p); U.outline(c); return (m[k] = c.toDataURL()); }; })();
})();
