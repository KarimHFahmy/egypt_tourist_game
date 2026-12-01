'use strict';
// ============================================================
//  Battle art — spirits from Egyptian folklore & myth, drawn
//  with vector paths at native resolution, then binarised and
//  outlined so they read as crisp pixel sprites.
//  Also: region backdrops and the particle FX system.
// ============================================================
(function () {
  const cache = new Map();
  function P(x) { return x; }
  const S = {}; // spirit painters: (c, f, s) where s = size

  // --- helpers ---
  function blob(c, cx, cy, rx, ry, col) { c.fillStyle = col; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); c.fill(); }
  function poly(c, pts, col) { c.fillStyle = col; c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); c.fill(); }
  function eyes(c, x1, x2, y, r, col = '#ffe14d', pupil = '#1b1028', blink = false) {
    if (blink) { c.fillStyle = pupil; c.fillRect(x1 - r, y, r * 2, 1); c.fillRect(x2 - r, y, r * 2, 1); return; }
    blob(c, x1, y, r, r, col); blob(c, x2, y, r, r, col);
    c.fillStyle = pupil; c.fillRect(x1 - 0.5, y - r + 1, 1.5, r * 2 - 2); c.fillRect(x2 - 0.5, y - r + 1, 1.5, r * 2 - 2);
  }
  function wisps(c, cx, by, n, col, f, spread = 10) {
    c.fillStyle = col;
    for (let i = 0; i < n; i++) { const x = cx + (i - n / 2) * spread / n * 2 + Math.sin(f * 2 + i) * 2; c.beginPath(); c.moveTo(x - 3, by); c.quadraticCurveTo(x + 4, by + 6, x + Math.sin(f + i) * 3, by + 12); c.lineTo(x + 3, by); c.fill(); }
  }
  function grad(c, x0, y0, x1, y1, stops) { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; }

  // =============== CAIRO ===============
  S.ifrit = (c, f) => { // عفريت
    c.fillStyle = grad(c, 0, 8, 0, 60, [[0, '#9b6ef0'], [1, '#3d1f6e']]);
    c.beginPath(); c.moveTo(32, 12); c.bezierCurveTo(52, 14, 54, 36, 40, 44); c.quadraticCurveTo(36 + Math.sin(f) * 4, 54, 30 + Math.sin(f) * 6, 62); c.quadraticCurveTo(28, 50, 24, 44); c.bezierCurveTo(10, 36, 12, 14, 32, 12); c.fill();
    poly(c, [20, 18, 14, 4, 26, 14], '#e8b64c'); poly(c, [44, 18, 50, 4, 38, 14], '#e8b64c');
    blob(c, 12, 32, 5, 3, '#7c4fd0'); blob(c, 52, 32, 5, 3, '#7c4fd0');
    eyes(c, 26, 38, 26, 3, '#ffe14d', '#1b1028', f === 1);
    c.fillStyle = '#1b1028'; c.beginPath(); c.moveTo(24, 34); c.quadraticCurveTo(32, 42, 40, 34); c.fill();
    c.fillStyle = '#fff'; c.fillRect(27, 34, 2, 2); c.fillRect(35, 34, 2, 2);
  };
  S.blackcat = (c, f) => { // قطة سودا
    blob(c, 34, 44, 16, 11, '#25222d'); blob(c, 22, 30, 11, 10, '#25222d');
    poly(c, [13, 24, 14, 12, 20, 21], '#25222d'); poly(c, [26, 21, 31, 11, 32, 24], '#25222d');
    c.strokeStyle = '#25222d'; c.lineWidth = 4; c.beginPath(); c.moveTo(48, 42); c.quadraticCurveTo(60, 30 + f * 3, 54, 16); c.stroke();
    c.fillRect(22, 50, 4, 8); c.fillRect(40, 50, 4, 8);
    eyes(c, 18, 26, 29, 3, '#7dff6a', '#000', f === 1);
    blob(c, 22, 34, 1.5, 1, '#f5a0a0');
    c.fillStyle = '#8a7aa8'; c.fillRect(16, 8, 1, 1); c.fillRect(46, 12, 1, 1);
  };
  S.abuRigl = (c, f) => { // أبو رجل مسلوخة
    c.fillStyle = '#4a3a30'; poly(c, [22, 22, 44, 22, 50, 54, 16, 54], '#5a4a3e'); // tattered galabeya
    for (let i = 0; i < 6; i++) poly(c, [16 + i * 6, 54, 19 + i * 6, 60 + (i % 2) * 2, 22 + i * 6, 54], '#5a4a3e');
    c.fillStyle = '#c0392b'; c.fillRect(34, 54, 5, 9); c.fillStyle = '#e06050'; c.fillRect(35, 56, 2, 5); // the flayed leg
    c.fillStyle = '#8a7a6a'; c.fillRect(25, 55, 4, 8);
    blob(c, 33, 16, 9, 10, '#b89b7a'); blob(c, 33, 9, 10, 5, '#2b2420'); // head & dark hair
    eyes(c, 29, 37, 17, 2, '#ff3b3b', '#000', f === 1);
    c.fillStyle = '#1b1028'; c.fillRect(29, 22, 8, 2);
    c.strokeStyle = '#b89b7a'; c.lineWidth = 3; c.beginPath(); c.moveTo(22, 28); c.lineTo(10, 40 + f * 2); c.stroke(); c.beginPath(); c.moveTo(44, 28); c.lineTo(54, 38 - f * 2); c.stroke();
    c.fillStyle = '#b89b7a'; for (let i = 0; i < 3; i++) c.fillRect(8 + i * 2, 40 + f * 2, 1, 4);
  };
  S.umGhoula = (c, f) => { // أمنا الغولة
    blob(c, 32, 40, 20, 20, '#5d6b2e');
    c.fillStyle = '#2b2a20'; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(12 + i * 5, 20); c.quadraticCurveTo(10 + i * 5 + Math.sin(f + i) * 3, 40, 14 + i * 5, 56); c.lineTo(16 + i * 5, 20); c.fill(); }
    blob(c, 32, 30, 14, 13, '#7d8a3e'); eyes(c, 26, 38, 27, 3, '#ffcc33', '#600', f === 1);
    c.fillStyle = '#1b1028'; c.fillRect(24, 34, 16, 5); c.fillStyle = '#fff'; poly(c, [25, 34, 27, 38, 29, 34], '#fff'); poly(c, [35, 34, 37, 38, 39, 34], '#fff');
    c.fillStyle = '#e8b64c'; c.fillRect(20, 48, 24, 2);
  };
  S.tramGhost = (c, f) => { // شبح الترام
    c.globalAlpha = .9; c.fillStyle = grad(c, 0, 10, 0, 56, [[0, '#d8f0ff'], [1, '#6fa8d0']]);
    c.beginPath(); c.moveTo(14, 22); c.lineTo(50, 22); c.lineTo(52, 48); for (let i = 0; i < 5; i++) c.lineTo(48 - i * 8, 48 + ((i + f) % 2) * 6); c.lineTo(12, 48); c.closePath(); c.fill();
    c.fillStyle = '#2c4fa8'; c.fillRect(14, 36, 38, 3); c.fillStyle = '#f2c230'; c.fillRect(14, 22, 38, 3);
    c.fillStyle = '#1b1028'; c.fillRect(18, 27, 7, 6); c.fillRect(38, 27, 7, 6); c.fillStyle = '#9ff'; c.fillRect(20, 29, 3, 2); c.fillRect(40, 29, 3, 2);
    c.fillStyle = '#555'; c.fillRect(31, 8, 2, 14); c.fillRect(24, 8, 16, 2);
    c.globalAlpha = 1;
  };

  S.zuweilaIfrit = (c, f) => { // the gate's ifrit: bigger, chained, burning with the green seal-fire
    c.fillStyle = 'rgba(80,220,120,.25)'; blob(c, 48, 46, 40, 44, 'rgba(80,220,120,.18)');
    for (let i = 0; i < 7; i++) { const x = 20 + i * 9, h = 12 + ((i * 5 + f * 3) % 9); poly(c, [x - 4, 92, x, 92 - h, x + 4, 92], i % 2 ? '#5fe08a' : '#2fae5a'); }
    c.save(); c.translate(6, 4); c.scale(1.35, 1.35); S.ifrit(c, f); c.restore();
    c.strokeStyle = '#8a8f9a'; c.lineWidth = 2;
    for (const [x0, y0, x1, y1] of [[18, 52, 2, 76], [78, 52, 94, 76]]) { c.beginPath(); for (let k = 0; k <= 6; k++) { const x = x0 + (x1 - x0) * k / 6, y = y0 + (y1 - y0) * k / 6; c.rect(x - 2, y - 1.5, 4, 3); } c.stroke(); }
    c.fillStyle = '#5fe08a'; blob(c, 48, 62, 4, 4, '#5fe08a'); blob(c, 48, 62, 2, 2, '#fff');
  };
  // =============== GIZA ===============
  S.scorpion = (c, f) => { // عقرب ذهبي
    const g = '#e8b64c', d = '#a8762c';
    blob(c, 32, 42, 12, 7, g); blob(c, 22, 42, 5, 5, g);
    for (let i = 0; i < 4; i++) { c.strokeStyle = d; c.lineWidth = 2; c.beginPath(); c.moveTo(28 + i * 4, 46); c.lineTo(24 + i * 6, 56); c.stroke(); }
    c.strokeStyle = g; c.lineWidth = 5; c.beginPath(); c.moveTo(42, 40); c.quadraticCurveTo(56, 30, 50, 14 + f * 2); c.stroke();
    poly(c, [48, 16 + f * 2, 56, 10 + f * 2, 50, 8 + f * 2], '#c0392b');
    c.lineWidth = 3; c.strokeStyle = g; c.beginPath(); c.moveTo(20, 40); c.lineTo(8, 32); c.stroke(); poly(c, [4, 28, 12, 30, 6, 36], d); poly(c, [4, 28, 10, 24, 12, 30], g);
    eyes(c, 20, 25, 39, 1.5, '#1b1028', '#1b1028');
  };
  S.mummy = (c, f, big) => { // مومياء
    const w = '#e8dcc0', d = '#b8a888';
    c.fillStyle = w; c.fillRect(22, 12, 20, 48); blob(c, 32, 14, 11, 10, w);
    c.fillStyle = d; for (let y = 8; y < 60; y += 5) { c.fillRect(21, y, 22, 1); c.fillRect(22 + (y % 3) * 3, y + 2, 8, 1); }
    c.fillStyle = w; c.save(); c.translate(42, 26); c.rotate(-0.3 - f * .1); c.fillRect(0, 0, 18, 6); c.restore(); c.save(); c.translate(22, 26); c.rotate(Math.PI + 0.3 + f * .1); c.fillRect(0, -6, 18, 6); c.restore();
    c.fillStyle = '#1b1028'; c.fillRect(25, 12, 14, 5); eyes(c, 28, 36, 14, 1.6, '#7dff6a', '#7dff6a');
    if (big) { c.fillStyle = '#1d3f8f'; c.fillRect(20, 30, 24, 4); c.fillStyle = '#e8b64c'; c.fillRect(20, 30, 24, 1); }
    c.fillStyle = w; poly(c, [40, 56, 50, 62, 42, 60], w);
  };
  S.ghostCamel = (c, f) => { // جمل شبح
    c.globalAlpha = .85; const b = '#c9e8e0', d = '#7fb5b0';
    blob(c, 30, 32, 16, 10, b); blob(c, 28, 24, 7, 6, b);
    c.fillStyle = b; c.fillRect(16, 38, 3, 18); c.fillRect(24, 38, 3, 16 + f * 2); c.fillRect(34, 38, 3, 18); c.fillRect(41, 38, 3, 16 - f * 2 + 2);
    c.lineWidth = 5; c.strokeStyle = b; c.beginPath(); c.moveTo(44, 30); c.quadraticCurveTo(52, 24, 50, 12); c.stroke(); blob(c, 54, 12, 6, 4, b);
    eyes(c, 55, 55, 11, 1.5, '#6ff', '#055');
    c.fillStyle = '#c0392b'; c.fillRect(22, 21, 14, 4); c.fillStyle = '#e8b64c'; c.fillRect(22, 25, 14, 1);
    c.globalAlpha = 1;
  };
  S.priest = (c, f) => { // حارس الهرم (boss): giant mummified priest with was-sceptre
    c.save(); c.scale(1.45, 1.45); c.translate(-2, -6); S.mummy(c, f, true); c.restore();
    c.fillStyle = '#e8b64c'; c.fillRect(82, 10, 3, 80); c.fillRect(78, 8, 10, 4); poly(c, [78, 8, 76, 2, 82, 6], '#e8b64c');
    c.fillStyle = 'rgba(160,255,140,.35)'; blob(c, 82, 8, 8, 8, 'rgba(160,255,140,.35)');
  };

  // =============== ALEXANDRIA ===============
  S.seaSpirit = (c, f) => { // طيف البحر
    c.fillStyle = grad(c, 0, 10, 0, 60, [[0, '#9fe4ff'], [1, '#1f6eab']]);
    c.beginPath(); c.moveTo(8, 58); c.bezierCurveTo(6, 30, 18, 8, 36, 10); c.bezierCurveTo(58, 12, 58, 34, 46, 38); c.bezierCurveTo(38, 40, 36, 30, 42, 28); c.bezierCurveTo(30, 26, 30, 46, 46, 48); c.lineTo(58, 58); c.closePath(); c.fill();
    c.fillStyle = '#e8f6ff'; for (let i = 0; i < 6; i++) blob(c, 12 + i * 8, 56 + Math.sin(f * 3 + i) * 2, 4, 2, '#e8f6ff');
    eyes(c, 26, 36, 20, 2.5, '#fff', '#0b3a66', f === 1);
  };
  S.gull = (c, f) => { // نورس مسحور
    blob(c, 32, 34, 12, 8, '#f4f4f0'); blob(c, 22, 28, 7, 6, '#f4f4f0');
    const wy = f ? -8 : 4;
    poly(c, [30, 30, 6, 22 + wy, 18, 34], '#c8ccd4'); poly(c, [34, 30, 58, 22 + wy, 46, 34], '#c8ccd4'); poly(c, [6, 22 + wy, 10, 20 + wy, 14, 26 + wy], '#333');
    poly(c, [14, 28, 8, 30, 14, 31], '#f2b330');
    eyes(c, 20, 20, 27, 1.5, '#c07cff', '#300'); c.fillStyle = '#f2b330'; c.fillRect(28, 42, 2, 6); c.fillRect(36, 42, 2, 6);
  };
  S.mermaid = (c, f) => { // عروس البحر (boss) — the corniche "Bride of the Sea"
    const sk = '#9fd6c8', tail = '#2fa08a';
    c.fillStyle = grad(c, 0, 50, 0, 92, [[0, tail], [1, '#1b5f6e']]);
    c.beginPath(); c.moveTo(34, 50); c.bezierCurveTo(30, 70, 50, 78, 62, 84); c.lineTo(76, 76 + f * 3); c.lineTo(72, 92); c.lineTo(56, 90); c.bezierCurveTo(30, 86, 22, 70, 26, 50); c.fill();
    c.fillStyle = '#7fe6c8'; for (let i = 0; i < 6; i++) blob(c, 32 + i * 5, 58 + i * 4, 2, 1, '#7fe6c8');
    blob(c, 31, 42, 10, 12, sk); blob(c, 32, 22, 9, 10, sk);
    c.fillStyle = '#1b3f5a'; c.beginPath(); c.moveTo(22, 20); c.bezierCurveTo(18, 40, 10 + f * 3, 60, 8, 70); c.lineTo(18, 62); c.bezierCurveTo(22, 46, 28, 30, 40, 16); c.bezierCurveTo(36, 10, 26, 10, 22, 20); c.fill();
    eyes(c, 29, 36, 22, 1.8, '#e8fbff', '#0b3a66', f === 1);
    c.fillStyle = '#e8b64c'; c.fillRect(24, 10, 16, 3); poly(c, [26, 10, 28, 4, 30, 10], '#e8b64c'); poly(c, [32, 10, 34, 2, 36, 10], '#e8b64c'); // crown of shells
    c.strokeStyle = '#e8b64c'; c.lineWidth = 2; c.beginPath(); c.moveTo(44, 30); c.lineTo(58, 8); c.stroke(); poly(c, [54, 6, 58, 0, 62, 6, 58, 12], '#e8b64c'); // trident
    c.fillStyle = '#f4f0e8'; blob(c, 28, 38, 2, 2, '#f4f0e8'); blob(c, 34, 38, 2, 2, '#f4f0e8');
  };

  // =============== SIWA ===============
  S.sandSoldier = (c, f) => { // جندي من جيش قمبيز
    const s = '#d9a860', d = '#a8763a';
    c.fillStyle = s; c.fillRect(24, 26, 16, 22); blob(c, 32, 18, 8, 8, s);
    c.fillStyle = d; c.fillRect(22, 10, 20, 6); poly(c, [24, 10, 32, 2, 40, 10], d); // persian tiara
    c.fillStyle = s; c.fillRect(25, 48, 5, 12); c.fillRect(34, 48, 5, 12);
    blob(c, 18, 36, 8, 11, '#c08a40'); blob(c, 18, 36, 4, 6, '#e8b64c'); // shield
    c.fillStyle = '#6b4226'; c.fillRect(46, 4, 2, 56); poly(c, [44, 6, 47, 0, 50, 6], '#ccc'); // spear
    eyes(c, 29, 35, 19, 1.4, '#1b1028', '#1b1028', f === 1);
    c.fillStyle = 'rgba(220,170,90,.8)'; for (let i = 0; i < 5; i++) c.fillRect(20 + i * 6 + f, 58 + (i % 2) * 2, 3, 2);
  };
  S.mirage = (c, f) => { // طيف السراب
    for (let k = 0; k < 3; k++) { c.globalAlpha = .35 + k * .2; blob(c, 32 + Math.sin(f * 2 + k) * 4, 34 - k * 3, 20 - k * 4, 14 - k * 3, ['#ffd38a', '#ffb3c8', '#bfe8ff'][k]); }
    c.globalAlpha = 1; for (let i = 0; i < 5; i++) eyes(c, 16 + i * 8, 16 + i * 8, 30 + (i % 2) * 6, 2, '#fff', '#a0306a');
    c.fillStyle = 'rgba(255,255,255,.7)'; for (let y = 46; y < 60; y += 4) c.fillRect(10 + ((y + f * 3) % 8), y, 44, 1);
  };
  S.fennec = (c, f) => { // فنك
    const b = '#efc88c', d = '#c99a5c';
    blob(c, 32, 44, 12, 9, b); blob(c, 30, 30, 9, 8, b);
    poly(c, [22, 30, 12, 6 - f, 27, 24], b); poly(c, [34, 24, 44, 4 + f, 40, 30], b); poly(c, [21, 26, 15, 11, 25, 24], '#f2a8a0'); poly(c, [36, 24, 42, 10, 39, 28], '#f2a8a0');
    blob(c, 47, 46, 8, 4, b); blob(c, 53, 45, 3, 3, '#fff6e8');
    eyes(c, 27, 34, 30, 2, '#1b1028', '#1b1028', f === 1); blob(c, 30, 35, 1.5, 1, '#1b1028');
    c.fillStyle = 'rgba(255,220,90,.6)'; blob(c, 30, 30, 18, 18, 'rgba(255,220,90,.12)');
  };
  S.cambyses = (c, f) => { // قائد قمبيز (boss)
    c.save(); c.scale(1.45, 1.45); c.translate(-1, -6); S.sandSoldier(c, f); c.restore();
    c.fillStyle = '#8a2a2a'; c.fillRect(30, 40, 30, 4); poly(c, [30, 44, 22, 80, 40, 70], '#8a2a2a'); // cape
    c.fillStyle = '#e8b64c'; c.fillRect(34, 12, 24, 3);
  };

  // =============== LUXOR ===============
  S.naddaha = (c, f) => { // النداهة
    c.globalAlpha = .95;
    c.fillStyle = grad(c, 0, 14, 0, 62, [[0, '#f4f4f8'], [1, 'rgba(180,200,230,.4)']]);
    c.beginPath(); c.moveTo(32, 12); c.bezierCurveTo(48, 16, 48, 40, 52, 60); for (let i = 0; i < 6; i++) c.lineTo(50 - i * 7, 56 + ((i + f) % 2) * 6); c.bezierCurveTo(16, 40, 16, 16, 32, 12); c.fill();
    c.fillStyle = '#0c0a12'; c.beginPath(); c.moveTo(22, 14); c.bezierCurveTo(14, 30, 12 + f * 2, 48, 16, 58); c.lineTo(22, 40); c.lineTo(42, 40); c.lineTo(48, 58); c.bezierCurveTo(52, 48, 50, 30, 42, 14); c.bezierCurveTo(36, 6, 28, 6, 22, 14); c.fill();
    blob(c, 32, 22, 7, 9, '#e8e0ea');
    eyes(c, 29, 35, 22, 1.3, '#1b1028', '#1b1028', f === 1); c.fillStyle = '#a03050'; c.fillRect(30, 27, 4, 1);
    c.globalAlpha = 1;
    c.strokeStyle = '#e8e0ea'; c.lineWidth = 2; c.beginPath(); c.moveTo(40, 32); c.quadraticCurveTo(54, 28, 58, 20 + f * 2); c.stroke();
  };
  S.scarab = (c, f) => { // جعران
    blob(c, 32, 14, 9, 9, '#ffb32a'); c.fillStyle = 'rgba(255,200,60,.3)'; blob(c, 32, 14, 14, 14, 'rgba(255,200,60,.25)');
    blob(c, 32, 40, 14, 15, '#2a7a8a'); c.fillStyle = '#1b4f5a'; c.fillRect(31, 28, 2, 26); blob(c, 26, 34, 4, 6, '#4fb0c0');
    blob(c, 32, 26, 8, 5, '#1f5a66');
    for (let i = 0; i < 3; i++) { c.strokeStyle = '#1b3a40'; c.lineWidth = 2; c.beginPath(); c.moveTo(20, 34 + i * 7); c.lineTo(10, 30 + i * 9 + f); c.stroke(); c.beginPath(); c.moveTo(44, 34 + i * 7); c.lineTo(54, 30 + i * 9 - f); c.stroke(); }
    eyes(c, 28, 36, 25, 1.4, '#ffe14d', '#000');
  };
  S.jackal = (c, f) => { // ابن آوى
    const b = '#2a2632', d = '#15121a';
    blob(c, 34, 42, 15, 9, b); blob(c, 22, 30, 8, 8, b); poly(c, [16, 30, 4, 34, 16, 36], b);
    poly(c, [18, 24, 18, 8, 24, 22], b); poly(c, [24, 22, 28, 8, 30, 26], b);
    c.fillStyle = b; c.fillRect(22, 48, 4, 12); c.fillRect(42, 48, 4, 12); c.fillRect(30, 48, 4, 10 + f);
    c.lineWidth = 4; c.strokeStyle = b; c.beginPath(); c.moveTo(48, 40); c.quadraticCurveTo(58, 44, 58, 54); c.stroke();
    eyes(c, 20, 20, 28, 1.6, '#ffcc33', '#000'); c.fillStyle = '#e8b64c'; c.fillRect(20, 36, 10, 2); // gold collar
  };
  S.anubis = (c, f) => { // ظل أنوبيس (boss)
    c.fillStyle = 'rgba(80,40,140,.35)'; blob(c, 48, 52, 42, 40, 'rgba(80,40,140,.25)');
    const b = '#1d1a26';
    c.fillStyle = b; c.fillRect(34, 36, 28, 40); poly(c, [30, 76, 66, 76, 72, 94, 24, 94], b);
    c.fillStyle = '#e8b64c'; c.fillRect(30, 36, 36, 6); for (let i = 0; i < 6; i++) c.fillRect(31 + i * 6, 42, 3, 4);
    c.fillStyle = '#1d3f8f'; c.fillRect(30, 40, 36, 2);
    blob(c, 48, 26, 10, 10, b); poly(c, [40, 26, 22, 32, 40, 34], b); poly(c, [42, 20, 42, 0, 48, 16], b); poly(c, [52, 16, 58, 0, 56, 22], b);
    eyes(c, 42, 42, 24, 2, '#ffe14d', '#000', f === 1);
    c.fillStyle = '#e8b64c'; c.fillRect(70, 20, 3, 70); c.fillRect(66, 18, 10, 3); // was sceptre
    c.fillStyle = b; c.fillRect(62, 46, 10, 6);
  };

  // =============== ASWAN ===============
  S.croc = (c, f) => { // تمساح
    const g = '#4f7a3a', d = '#33522a';
    blob(c, 34, 42, 20, 9, g); poly(c, [14, 38, 0, 40 - f * 3, 0, 44, 14, 48], g);
    c.fillStyle = '#e8e0c0'; for (let i = 0; i < 4; i++) poly(c, [2 + i * 3, 42 - f * 3, 3 + i * 3, 45, 4 + i * 3, 42 - f * 3], '#fff');
    poly(c, [52, 38, 64, 30, 60, 44], g);
    c.fillStyle = d; for (let i = 0; i < 6; i++) poly(c, [20 + i * 5, 34, 22 + i * 5, 29, 24 + i * 5, 34], d);
    c.fillStyle = g; c.fillRect(20, 48, 5, 8); c.fillRect(42, 48, 5, 8);
    eyes(c, 16, 16, 34, 2, '#ffcc33', '#000');
  };
  S.reedSpirit = (c, f) => { // روح البردي
    c.strokeStyle = '#3c7a2e'; c.lineWidth = 3;
    for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(24 + i * 4, 60); c.quadraticCurveTo(22 + i * 5 + Math.sin(f + i) * 3, 30, 14 + i * 9, 12); c.stroke(); blob(c, 14 + i * 9, 10, 5, 3, '#9fd45a'); }
    blob(c, 32, 38, 10, 12, '#5aa544'); eyes(c, 28, 36, 36, 2, '#fff', '#1b4010', f === 1);
    c.fillStyle = '#1b4010'; c.fillRect(30, 42, 4, 1);
  };
  S.sobek = (c, f) => { // سوبك (boss) — crocodile-headed god of Kom Ombo
    const g = '#3f6a32';
    c.fillStyle = '#e8e0c0'; c.fillRect(32, 44, 30, 30); poly(c, [28, 74, 66, 74, 70, 94, 24, 94], '#e8e0c0');
    c.fillStyle = '#e8b64c'; c.fillRect(30, 44, 34, 6); c.fillStyle = '#2fc0b0'; c.fillRect(30, 48, 34, 2);
    c.fillStyle = g; c.fillRect(24, 48, 8, 22); c.fillRect(62, 48, 8, 22);
    blob(c, 48, 32, 12, 11, g); poly(c, [40, 28, 12, 30, 12, 38, 40, 40], g);
    c.fillStyle = '#fff'; for (let i = 0; i < 6; i++) poly(c, [14 + i * 4, 37, 15 + i * 4, 40, 16 + i * 4, 37], '#fff');
    c.fillStyle = '#4f7a3a'; for (let i = 0; i < 4; i++) c.fillRect(14 + i * 6, 29, 3, 2);
    eyes(c, 44, 44, 28, 2.2, '#ff5d3b', '#000', f === 1);
    c.fillStyle = '#e8b64c'; blob(c, 48, 14, 8, 8, '#e8b64c'); poly(c, [40, 16, 38, 2, 44, 12], '#d8d0c0'); poly(c, [56, 16, 58, 2, 52, 12], '#d8d0c0'); // sun disc & plumes
    c.fillStyle = '#c0392b'; blob(c, 48, 14, 4, 4, '#c0392b');
  };

  // =============== SINAI ===============
  S.wolf = (c, f) => { // ذئب الجبل
    const b = '#8a8f9a', d = '#5a5f6a';
    blob(c, 34, 40, 16, 10, b); blob(c, 20, 30, 9, 8, b); poly(c, [12, 30, 2, 32, 12, 36], b); poly(c, [16, 24, 16, 12, 22, 22], b); poly(c, [22, 22, 28, 12, 28, 26], b);
    c.fillStyle = d; c.fillRect(20, 48, 4, 12); c.fillRect(42, 48, 4, 12); c.fillRect(30, 48, 4, 10);
    c.lineWidth = 5; c.strokeStyle = b; c.beginPath(); c.moveTo(48, 36); c.quadraticCurveTo(60, 30 + f * 3, 58, 20); c.stroke();
    eyes(c, 18, 18, 28, 1.6, '#ffe14d', '#000'); blob(c, 30, 42, 6, 6, '#c8ccd4');
  };
  S.eagle = (c, f) => { // عقاب سيناء
    const b = '#6b4a2a', l = '#e8dcc0';
    const wy = f ? -10 : 2;
    poly(c, [30, 30, 2, 16 + wy, 6, 30 + wy, 24, 40], b); poly(c, [34, 30, 62, 16 + wy, 58, 30 + wy, 40, 40], b);
    blob(c, 32, 36, 9, 12, b); blob(c, 32, 22, 7, 7, l); poly(c, [30, 24, 32, 30, 35, 24], '#f2b330');
    eyes(c, 29, 35, 21, 1.3, '#ffcc33', '#000');
    poly(c, [26, 46, 32, 58, 38, 46], b);
  };
  S.reefSpirit = (c, f) => { // طيف الشعاب
    c.globalAlpha = .9; blob(c, 32, 24, 16, 12, '#ff9ec7'); blob(c, 32, 22, 12, 8, '#ffc4de');
    c.strokeStyle = '#ff9ec7'; c.lineWidth = 2;
    for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(20 + i * 5, 32); c.quadraticCurveTo(18 + i * 5 + Math.sin(f * 2 + i) * 5, 46, 22 + i * 5, 60); c.stroke(); }
    c.globalAlpha = 1; eyes(c, 27, 37, 24, 2, '#fff', '#6a1040', f === 1);
  };
  S.blueDjinn = (c, f) => { // جني البلو هول (boss)
    c.fillStyle = grad(c, 0, 10, 0, 94, [[0, '#7fd8ff'], [1, '#0f2e6e']]);
    c.beginPath(); c.moveTo(48, 14); c.bezierCurveTo(78, 18, 80, 52, 60, 62); c.quadraticCurveTo(56 + Math.sin(f) * 6, 80, 46 + Math.sin(f) * 8, 94); c.quadraticCurveTo(42, 74, 36, 62); c.bezierCurveTo(16, 52, 18, 18, 48, 14); c.fill();
    c.fillStyle = '#5fb3e0'; c.save(); c.translate(48, 40); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 18, -6); c.quadraticCurveTo(s * 40, -10, s * 38, -26 - f * 3); c.lineTo(s * 30, -24); c.quadraticCurveTo(s * 30, -6, s * 14, 2); c.fill(); } c.restore();
    c.fillStyle = '#e8b64c'; c.fillRect(34, 12, 28, 4); blob(c, 48, 10, 6, 6, '#e8b64c'); blob(c, 48, 10, 3, 3, '#c0392b');
    eyes(c, 41, 55, 32, 3, '#fff', '#0b2a66', f === 1);
    c.fillStyle = '#0b2a66'; c.fillRect(40, 44, 16, 2); c.fillStyle = '#e8b64c'; c.fillRect(46, 46, 4, 6);
  };

  // =============== CAPITAL ===============
  S.drone = (c, f) => { // روبوت مسحور
    c.fillStyle = '#3a4250'; c.fillRect(14, 26, 36, 16); c.fillStyle = '#5a6578'; c.fillRect(14, 26, 36, 3);
    c.fillStyle = '#888'; c.fillRect(6, 22, 52, 2); c.fillRect(31, 14, 2, 12);
    c.fillStyle = '#bbb'; c.fillRect(2 - f * 2, 20, 12 + f * 4, 2); c.fillRect(50 - f * 2, 20, 12 + f * 4, 2);
    blob(c, 32, 34, 7, 7, '#120a20'); blob(c, 32, 34, 5, 5, '#e8b64c'); blob(c, 32, 34, 3, 3, '#120a20');
    c.fillStyle = '#ff3b6b'; c.fillRect(31, 33, 2, 2);
    c.fillStyle = '#3a4250'; c.fillRect(20, 42, 3, 8); c.fillRect(41, 42, 3, 8);
  };
  S.smokeSerpent = (c, f) => { // دخان عبيب
    c.strokeStyle = '#4a2a6e'; c.lineWidth = 9; c.lineCap = 'round';
    c.beginPath(); c.moveTo(10, 56); c.bezierCurveTo(30, 60, 50, 50 + f * 3, 40, 38); c.bezierCurveTo(30, 28, 14, 34, 22, 20); c.stroke();
    c.strokeStyle = '#7a4aae'; c.lineWidth = 3; c.stroke();
    blob(c, 26, 16, 9, 7, '#4a2a6e'); eyes(c, 23, 30, 15, 1.6, '#ff5d9e', '#300');
    c.fillStyle = '#ff5d9e'; c.fillRect(17, 20, 6, 1); c.fillRect(16, 21, 2, 2);
  };
  S.azzam = (c, f) => { // عزّام — villain in a suit, crowned in eclipse
    c.fillStyle = 'rgba(40,10,60,.5)'; blob(c, 48, 50, 36, 44, 'rgba(60,20,90,.35)');
    c.fillStyle = '#1d1a26'; c.fillRect(30, 40, 36, 40); poly(c, [28, 80, 68, 80, 70, 94, 26, 94], '#1d1a26');
    poly(c, [42, 40, 48, 56, 54, 40], '#f4f0e8'); poly(c, [46, 42, 48, 60, 50, 42], '#7a1a2a');
    c.fillStyle = '#1d1a26'; c.fillRect(22, 42, 10, 28); c.fillRect(64, 42, 10, 28);
    blob(c, 48, 26, 11, 13, '#c9946a'); c.fillStyle = '#2a2a2a'; c.fillRect(37, 14, 22, 6); c.fillRect(37, 18, 3, 8); c.fillRect(56, 18, 3, 8);
    c.fillStyle = '#c8c8c8'; c.fillRect(39, 14, 18, 2); // silver temples
    eyes(c, 43, 53, 26, 1.6, '#ff5d9e', '#300', f === 1);
    c.fillStyle = '#4a2a1a'; c.fillRect(42, 33, 12, 2);
    // eclipse halo
    c.strokeStyle = '#e8b64c'; c.lineWidth = 2; c.beginPath(); c.arc(48, 22, 20, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
    blob(c, 48, 2, 6, 6, '#e8b64c'); blob(c, 50, 2, 5, 5, '#120a20');
    c.fillStyle = '#e8b64c'; c.fillRect(70, 60, 4, 4); // ring
  };
  S.apophis = (c, f) => { // أبوفيس — the serpent of chaos who tries to swallow the sun
    const b = '#3a1d5a', l = '#7a4aae', g = '#e8b64c';
    c.lineCap = 'round';
    c.strokeStyle = b; c.lineWidth = 16; c.beginPath(); c.moveTo(6, 90); c.bezierCurveTo(30, 96, 90, 92, 80, 70); c.bezierCurveTo(70, 50, 20, 64, 26, 42); c.bezierCurveTo(30, 28, 54, 34, 58, 22); c.stroke();
    c.strokeStyle = l; c.lineWidth = 4; c.stroke();
    c.fillStyle = g; for (let i = 0; i < 10; i++) { const t = i / 10; const x = 10 + t * 70, y = 90 - Math.sin(t * Math.PI) * 10; c.fillRect(x, y, 2, 2); }
    // head
    poly(c, [44, 22, 70, 8, 86, 18 + f * 2, 70, 30], b); poly(c, [70, 26, 92, 30 - f * 4, 72, 32], '#2a1040');
    c.fillStyle = '#fff'; poly(c, [76, 28, 78, 33, 80, 28], '#fff'); poly(c, [84, 28, 86, 32, 87, 28], '#fff');
    eyes(c, 64, 64, 16, 3, '#ff3b3b', '#000', f === 1);
    // the sun being swallowed
    blob(c, 90, 10, 6, 6, '#ffcc33'); blob(c, 93, 9, 5, 5, '#120a20');
    c.fillStyle = 'rgba(255,90,160,.5)'; for (let i = 0; i < 5; i++) c.fillRect(46 + i * 4, 20 - i * 2, 2, 2);
  };
  S.cultist = (c, f) => { // تابع الكسوف (used in trainer intros)
    c.fillStyle = '#2b1f45'; poly(c, [20, 24, 44, 24, 50, 62, 14, 62], '#2b1f45'); blob(c, 32, 20, 12, 13, '#2b1f45');
    blob(c, 32, 22, 7, 8, '#120a20'); eyes(c, 29, 35, 22, 1.2, '#ff5d9e', '#ff5d9e');
    blob(c, 32, 40, 5, 5, '#e8b64c'); blob(c, 33, 39, 4, 4, '#2b1f45');
  };

  const BIG = new Set(['zuweilaIfrit', 'priest', 'mermaid', 'cambyses', 'anubis', 'sobek', 'blueDjinn', 'azzam', 'apophis']);
  G.art.isBig = id => BIG.has(id);
  G.art.battler = function (id, f = 0) {
    const key = id + '|' + f + '|' + (G.R || 1);
    if (cache.has(key)) return cache.get(key);
    // painted at 2× density: crisp, finely outlined detail when shown at 1× size on the HD canvas
    const big = BIG.has(id), sz = big ? 96 : 64, D = Math.max(2, Math.min(4, G.R || 1));
    const [cv, c] = U.canvas((sz + 2) * D, (sz + 2) * D);
    c.imageSmoothingEnabled = true;
    c.scale(D, D); c.translate(1, 1);
    (S[id] || S.ifrit)(c, f, sz);
    // volumetric light: warm key light top-left, cool core shadow bottom-right
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'source-atop';
    const W2 = cv.width;
    let g = c.createRadialGradient(W2 * .3, W2 * .22, 0, W2 * .3, W2 * .22, W2 * .75);
    g.addColorStop(0, 'rgba(255,248,225,.30)'); g.addColorStop(.5, 'rgba(255,248,225,.06)'); g.addColorStop(1, 'rgba(255,248,225,0)');
    c.fillStyle = g; c.fillRect(0, 0, W2, W2);
    g = c.createLinearGradient(W2 * .2, W2 * .1, W2 * .85, W2 * .95);
    g.addColorStop(0, 'rgba(30,10,60,0)'); g.addColorStop(.55, 'rgba(30,10,60,0)'); g.addColorStop(1, 'rgba(30,10,60,.38)');
    c.fillStyle = g; c.fillRect(0, 0, W2, W2);
    c.globalCompositeOperation = 'source-over';
    U.outline(cv, '#120a1e', 70, { depth: D });
    for (let i = 1; i < Math.round(D * .6); i++) U.outline(cv, '#120a1e', 70, { shade: false, flat: true });
    cv.lw = sz + 2; cv.lh = sz + 2;
    cache.set(key, cv);
    return cv;
  };
  G.art.spiritPainters = S;

  // ---------------- battle backdrops ----------------
  G.art.battleBg = function (region, W, Hh) {
    const RS = G.R || 1;
    const key = 'bg|' + region + '|' + W + 'x' + Hh + '|' + RS;
    if (cache.has(key)) return cache.get(key);
    const [cv, c] = U.canvas(W * RS, Hh * RS);
    c.scale(RS, RS);
    const B = {
      cairo: { sky: ['#ffb86b', '#ff8a6b', '#6b4a8a'], ground: '#9b8d7b', g2: '#76695a', sil: 'cairo' },
      giza: { sky: ['#ffe2a8', '#f6b26b', '#d97a50'], ground: '#e3b06a', g2: '#c58f4f', sil: 'pyramids' },
      tomb: { sky: ['#1a1018', '#2a1a20', '#120a10'], ground: '#5c4b3c', g2: '#463729', sil: 'tomb' },
      alex: { sky: ['#bfe8ff', '#7fc6f0', '#3d8fe0'], ground: '#f1ddae', g2: '#dcc38f', sil: 'sea' },
      siwa: { sky: ['#ffd9a0', '#ffb070', '#e88a5a'], ground: '#e3b06a', g2: '#c58f4f', sil: 'oasis' },
      luxor: { sky: ['#2a1a4a', '#6a3a7a', '#e87a5a'], ground: '#d4b386', g2: '#a88554', sil: 'temple' },
      aswan: { sky: ['#a8e4ff', '#6fc6e8', '#3aa0c8'], ground: '#e8c48a', g2: '#c9a06a', sil: 'nile' },
      sinai: { sky: ['#ffcfa0', '#e8806a', '#7a3a5a'], ground: '#c98a6a', g2: '#a8664a', sil: 'mountains' },
      capital: { sky: ['#140a2a', '#3a1d5a', '#7a3a8a'], ground: '#9aa0aa', g2: '#6a707a', sil: 'city' },
      eclipse: { sky: ['#050210', '#1a0a2a', '#3a1040'], ground: '#2a2040', g2: '#1a1430', sil: 'eclipse' },
    }[region] || {};
    const sky = B.sky || ['#88c', '#446', '#223'];
    const hz = Math.floor(Hh * .52);
    const g = c.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, sky[0]); g.addColorStop(.6, sky[1]); g.addColorStop(1, sky[2]);
    c.fillStyle = g; c.fillRect(0, 0, W, hz);
    // dithered horizon bands for a pixel look
    for (let y = 0; y < hz; y += 2) for (let x = (y / 2) % 2; x < W; x += 2) if (G.U.hash(x, y, 4) > .985) { c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(x, y, 1, 1); }
    const R = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
    const SUN = (x, y, r, rgb, moon) => { // glowing sun / moon with bloom
      const g = c.createRadialGradient(x, y, 0, x, y, r * 5); g.addColorStop(0, `rgba(${rgb},.55)`); g.addColorStop(.25, `rgba(${rgb},.2)`); g.addColorStop(1, `rgba(${rgb},0)`);
      c.fillStyle = g; c.fillRect(x - r * 5, y - r * 5, r * 10, r * 10);
      c.fillStyle = `rgb(${rgb})`; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
      if (moon) { c.fillStyle = 'rgba(200,190,170,.5)'; c.beginPath(); c.arc(x - r * .3, y - r * .2, r * .3, 0, 7); c.arc(x + r * .35, y + r * .3, r * .2, 0, 7); c.fill(); }
    };
    const sil = B.sil;
    // static sky elements only — every silhouette/landmark is now an individual parallax piece (art_scene.js)
    if (G.scenery && G.scenery.has(region)) {
      const SCN = G.scenery.scenes[region];
      if (SCN.stars) for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(255,255,255,${.3 + G.U.hash(i, 5) * .7})`; c.fillRect(G.U.hash(i, 3) * W, G.U.hash(i, 4) * hz * .8, 1, 1); }
      const sunPos = { cairo: [.78, .3, 9, '255,236,190'], giza: [.72, .3, 9, '255,243,200'], alex: [.15, .2, 8, '255,252,235'], siwa: [.22, .42, 10, '255,220,160'], luxor: [.82, .3, 6, '255,248,224', 1], aswan: [.8, .18, 8, '255,252,235'], sinai: [.3, .45, 10, '255,210,170'], capital: [.18, .22, 6, '230,220,255', 1] }[region];
      if (sunPos) SUN(W * sunPos[0], hz * sunPos[1], sunPos[2], sunPos[3], sunPos[4]);
      if (sil === 'eclipse') { const cx = W / 2, cy = hz * .38; c.fillStyle = 'rgba(255,200,90,.25)'; c.beginPath(); c.arc(cx, cy, 30, 0, 7); c.fill(); c.fillStyle = '#ffe9a0'; c.beginPath(); c.arc(cx, cy, 20, 0, 7); c.fill(); c.fillStyle = '#050210'; c.beginPath(); c.arc(cx + 3, cy - 1, 19, 0, 7); c.fill(); }
      if (SCN.indoor) { c.fillStyle = '#1e140f'; c.fillRect(0, 0, W, hz); }
      if (SCN.sea || SCN.river) { // water band on the horizon, lighter toward the sky
        const wb = SCN.sea ? 22 : 14, wg = c.createLinearGradient(0, hz - wb, 0, hz);
        wg.addColorStop(0, SCN.sea ? '#4a9ed6' : '#3f96c8'); wg.addColorStop(1, '#1f6eab');
        c.fillStyle = wg; c.fillRect(0, hz - wb, W, wb);
        for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(220,245,255,.7)'; c.fillRect((i * 37.3) % W, hz - wb + 2 + (i * 7) % (wb - 3), 3 + (i % 3) * 2, .7); }
      }
    } else {
    const dark = 'rgba(40,20,50,.55)';
    if (sil === 'pyramids') {
      SUN(W * .72, 19, 8, '255,243,200');
      for (const [x, s] of [[W * .2, 46], [W * .45, 60], [W * .7, 34]]) for (let i = 0; i < s; i++) { R(x - i, hz - s + i, i * 2, 1, i < s * .9 ? '#d9955a' : '#c58f4f'); R(x, hz - s + i, i, 1, '#b8743e'); }
    } else if (sil === 'cairo') {
      let x = 0; const rr = G.U.rng(7);
      while (x < W) { const w = 10 + rr() * 16, h = 14 + rr() * 30; R(x, hz - h, w, h, '#5a3a5a'); if (rr() > .6) { R(x + w / 2 - 1, hz - h - 18, 3, 18, '#5a3a5a'); R(x + w / 2 - 2, hz - h - 20, 5, 3, '#5a3a5a'); } x += w; }
      for (let i = 0; i < 40; i++) R(rr() * W, hz - rr() * 40, 1, 1, '#ffd98a');
    } else if (sil === 'sea') {
      R(0, hz - 20, W, 20, '#2f86c0'); for (let i = 0; i < 30; i++) R((i * 37) % W, hz - 18 + (i * 7) % 16, 6, 1, '#bfe8ff');
      R(W * .75, hz - 34, 18, 14, '#d8c8a8'); R(W * .79, hz - 44, 8, 10, '#d8c8a8');
      R(W * .12, 16, 18, 4, 'rgba(255,255,255,.7)'); R(W * .14, 13, 10, 3, 'rgba(255,255,255,.7)');
    } else if (sil === 'oasis') {
      SUN(W * .2, 26, 9, '255,240,192');
      for (let i = 0; i < 6; i++) { const x = W * (.1 + i * .16); R(x, hz - 26, 2, 26, '#5a3a20'); for (let k = -1; k <= 1; k += 2) for (let j = 0; j < 8; j++) R(x + k * j, hz - 26 + j * .6, 2, 2, '#3a6a30'); }
      R(0, hz - 6, W, 6, '#c08a50');
    } else if (sil === 'temple') {
      for (let i = 0; i < 40; i++) R(G.U.hash(i, 1) * W, G.U.hash(i, 2) * hz * .7, 1, 1, '#fff');
      SUN(W * .8, 19, 6, '255,248,224', true);
      for (let i = 0; i < 7; i++) { const x = i * W / 6; R(x, hz - 44, 12, 44, '#4a2a3a'); R(x - 3, hz - 48, 18, 5, '#4a2a3a'); }
    } else if (sil === 'nile') {
      R(0, hz - 14, W, 14, '#2f86c0'); for (let i = 0; i < 20; i++) R((i * 41) % W, hz - 12 + (i * 5) % 10, 5, 1, '#bfe8ff');
      R(W * .55, hz - 40, 1.5, 28, '#5b371d'); for (let y = 0; y < 26; y++) R(W * .55, hz - 40 + y, y * .7, 1, '#f4efe4');
      for (let x = 0; x < W; x += 3) R(x, hz - 20 - Math.abs(Math.sin(x / 30)) * 10, 3, 6, '#c9906a');
    } else if (sil === 'mountains') {
      for (let x = 0; x < W; x++) { const h = 30 + Math.abs(Math.sin(x / 23)) * 26 + Math.sin(x / 7) * 4; R(x, hz - h, 1, h, '#8a3a3a'); const h2 = 14 + Math.abs(Math.sin(x / 13 + 2)) * 16; R(x, hz - h2, 1, h2, '#a8564a'); }
      SUN(W * .3, 20, 7, '255,232,192');
    } else if (sil === 'city') {
      for (let i = 0; i < 50; i++) R(G.U.hash(i, 1) * W, G.U.hash(i, 2) * hz * .6, 1, 1, '#fff');
      let x = 0; const rr = G.U.rng(9);
      while (x < W) { const w = 8 + rr() * 14, h = 20 + rr() * 50; R(x, hz - h, w, h, '#24183a'); for (let k = 0; k < h / 4; k++) if (rr() > .6) R(x + 2 + rr() * (w - 4), hz - h + k * 4 + 2, 2, 2, '#ffd98a'); x += w + 2; }
      const tx = W * .6; for (let y = 0; y < 90; y++) { const hw = 2 + y * .07; R(tx - hw, hz - 90 + y, hw * 2, 1, '#3a2a5a'); }
    } else if (sil === 'tomb') {
      for (let i = 0; i < W; i += 16) { R(i, 0, 1, hz, '#3a2a20'); }
      for (let i = 0; i < 12; i++) G.art.glyph(c, 10 + i * (W / 12), hz * .4, i, 'rgba(232,182,76,.5)');
    } else if (sil === 'eclipse') {
      for (let i = 0; i < 80; i++) R(G.U.hash(i, 3) * W, G.U.hash(i, 4) * hz, 1, 1, '#fff');
      const cx = W / 2, cy = hz * .4;
      c.fillStyle = 'rgba(255,200,90,.25)'; c.beginPath(); c.arc(cx, cy, 30, 0, 7); c.fill();
      c.fillStyle = '#ffe9a0'; c.beginPath(); c.arc(cx, cy, 20, 0, 7); c.fill();
      c.fillStyle = '#050210'; c.beginPath(); c.arc(cx + 3, cy - 1, 19, 0, 7); c.fill();
    }
    }
    // atmospheric haze where sky meets land
    let hg = c.createLinearGradient(0, hz - 40, 0, hz + 6);
    hg.addColorStop(0, 'rgba(255,255,255,0)'); hg.addColorStop(1, sil === 'tomb' || sil === 'eclipse' || sil === 'city' ? 'rgba(120,60,160,.25)' : 'rgba(255,246,230,.45)');
    c.fillStyle = hg; c.fillRect(0, hz - 40, W, 46);
    // ground with perspective: light near the horizon, deep toward the viewer
    const gcol = B.ground || '#888';
    hg = c.createLinearGradient(0, hz, 0, Hh);
    hg.addColorStop(0, U.shade(gcol, .18)); hg.addColorStop(.35, gcol); hg.addColorStop(1, U.shade(gcol, -.3));
    c.fillStyle = hg; c.fillRect(0, hz, W, Hh - hz);
    // perspective furrows converging on a vanishing point
    c.strokeStyle = U.shade(gcol, -.12); c.globalAlpha = .35; c.lineWidth = .6;
    for (let i = -12; i <= 12; i++) { c.beginPath(); c.moveTo(W / 2 + i * 6, hz); c.lineTo(W / 2 + i * 60, Hh); c.stroke(); }
    for (let k = 1; k < 7; k++) { const y = hz + (Hh - hz) * Math.pow(k / 7, 1.8); c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    c.globalAlpha = 1;
    for (let i = 0; i < 260; i++) { const x = G.U.hash(i, 9) * W, yk = G.U.hash(i, 8), y = hz + (Hh - hz) * yk * yk; c.fillStyle = G.U.hash(i, 7) > .5 ? U.shade(gcol, .25) : U.shade(gcol, -.25); c.fillRect(x, y, .6 + yk * 2, .6 + yk); }
    cache.set(key, cv);
    return cv;
  };
})();
