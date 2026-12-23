'use strict';
// ============================================================
//  أختام المحروسة — core: namespace, utilities, screen, save
// ============================================================
const G = window.G = {
  T: 16,          // tile size (internal pixels)
  W: 320, H: 180, // internal resolution (recomputed on resize)
  scale: 1,
  t: 0,           // seconds since start
  frame: 0,
  scene: null,
  busy: 0,        // >0 while a cutscene/script runs
  state: null,    // the save-game state
};

// ---------------- utilities ----------------
const U = G.U = {
  clamp: (v, a, b) => v < a ? a : v > b ? b : v,
  lerp: (a, b, t) => a + (b - a) * t,
  ease: t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
  easeOut: t => 1 - Math.pow(1 - t, 3),
  easeBack: t => { const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
  // deterministic hash → [0,1)
  hash(x, y, s = 0) {
    let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0;
    h = (h ^ (h >>> 13)) * 1274126177 | 0;
    h = h ^ (h >>> 16);
    return (h >>> 0) / 4294967296;
  },
  rng(seed) { // mulberry32
    let a = seed >>> 0;
    return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  },
  rnd: (a, b) => a + Math.random() * (b - a),
  irnd: (a, b) => Math.floor(a + Math.random() * (b - a + 1)),
  pick: arr => arr[Math.floor(Math.random() * arr.length)],
  wait: ms => new Promise(r => setTimeout(r, ms)),
  // Eastern Arabic digits
  ar(n) { return G.settings.lang === 'en' ? String(n) : String(n).replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[d]); },
  canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; },
  // color helpers
  hex2rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; },
  shade(h, f) { // f<0 darker, f>0 lighter
    let [r, g, b] = U.hex2rgb(h);
    if (f < 0) { r *= 1 + f; g *= 1 + f; b *= 1 + f; } else { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; }
    return '#' + [r, g, b].map(v => Math.round(U.clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
  },
  mix(a, b, t) { const A = U.hex2rgb(a), B = U.hex2rgb(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); },
};

// Add a 1px dark outline around opaque pixels of a canvas (Game-Boy-Advance style sprites)
U.outline = function (src, color = '#1b1028', threshold = 90, opt = {}) {
  // Binarise alpha, add light from the top-left (rim) and shade toward the bottom-right,
  // then a 1px "selective" outline tinted by the neighbouring colour (modern pixel-art style).
  const w = src.width, h = src.height;
  const sx = src.getContext('2d');
  const img = sx.getImageData(0, 0, w, h), d = img.data;
  for (let i = 3; i < d.length; i += 4) d[i] = d[i] > threshold ? 255 : 0;
  const o = new Uint8ClampedArray(d.length);
  const [cr, cg, cb] = U.hex2rgb(color);
  const A = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3];
  const shade = opt.shade !== false, depth = opt.depth || 1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    if (d[i + 3]) {
      let r = d[i], g = d[i + 1], b = d[i + 2];
      if (shade) {
        let k = 0;
        if (!A(x, y - depth) || !A(x - depth, y)) k = .16;        // rim light
        if (!A(x, y + depth) || !A(x + depth, y)) k = -.2;        // core shadow
        else if (!A(x, y + depth * 2) || !A(x + depth * 2, y)) k = Math.min(k, -.08);
        if (k > 0) { r += (255 - r) * k; g += (255 - g) * k; b += (255 - b) * k * .8; }
        else if (k < 0) { r *= 1 + k; g *= 1 + k; b *= 1 + k * .6; } // shadows lean cool
      }
      o[i] = r; o[i + 1] = g; o[i + 2] = b; o[i + 3] = 255; continue;
    }
    // outline: pick neighbouring colour, darken heavily, mix toward ink
    let n = -1;
    if (x > 0 && d[i - 1]) n = i - 4; else if (x < w - 1 && d[i + 7]) n = i + 4;
    else if (y > 0 && d[i - w * 4 + 3]) n = i - w * 4; else if (y < h - 1 && d[i + w * 4 + 3]) n = i + w * 4;
    if (n >= 0) {
      const t = opt.flat ? 1 : (y < h - 1 && d[i + w * 4 + 3] ? .78 : .62); // top edges a bit lighter
      o[i] = d[n] * (1 - t) * .55 + cr * t; o[i + 1] = d[n + 1] * (1 - t) * .55 + cg * t; o[i + 2] = d[n + 2] * (1 - t) * .55 + cb * t; o[i + 3] = 255;
    }
  }
  img.data.set(o);
  sx.putImageData(img, 0, 0);
  return src;
};

U.flip = function (src) {
  const [c, x] = U.canvas(src.width, src.height);
  x.translate(src.width, 0); x.scale(-1, 1); x.drawImage(src, 0, 0);
  return c;
};

// ---------------- screen ----------------
G.cv = document.getElementById('screen');
G.ctx = G.cv.getContext('2d');
G.stage = document.getElementById('stage');
G.uiRoot = document.getElementById('ui');
G.touch = document.getElementById('touch');
G.isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;

// G.tall: portrait screens. The world fills the whole screen and the controls float over it.
// G.inset: game pixels at the bottom that the floating controls cover (the camera keeps the hero above them).
G.quality = 2; // 2 full · 1 no costly effects · 0 also a smaller canvas (set by the player or when the device is slow)
G.resize = function () {
  if (G.isTouch) G.touch.hidden = false;
  const root = document.documentElement, wrap = document.getElementById('wrap');
  const tall = G.tall = window.innerHeight > window.innerWidth * 1.2;
  root.classList.toggle('tall', tall); root.classList.toggle('touch', G.isTouch);
  const cs = getComputedStyle(wrap);
  const availW = wrap.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  const availH = wrap.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  const dpr = window.devicePixelRatio || 1;
  const pw = Math.floor(availW * dpr), ph = Math.floor(availH * dpr);
  // integer scale in *device* pixels so every game pixel is the same size
  let s, iw, ih;
  if (tall) { // about 12 tiles across on a phone, a few more on a tablet
    s = Math.max(1, Math.round(pw / U.clamp(availW / 2, 176, 270)));
    iw = Math.ceil(pw / s); ih = Math.ceil(ph / s);
  } else {
    s = Math.max(1, Math.floor(Math.min(pw / 256, ph / 160)));
    iw = Math.floor(pw / s); ih = Math.floor(ph / s);
    while ((iw > 400 || ih > 240) && s < 40) { s++; iw = Math.floor(pw / s); ih = Math.floor(ph / s); }
    if (ih > iw * 1.05) ih = Math.floor(iw * 1.05);
  }
  G.W = iw; G.H = ih; G.scale = s;
  // HD layer: the canvas runs at (up to) device resolution; pixel art is drawn scaled
  // with smoothing off, while lights, shadows, gradients and text stay smooth.
  G.R = Math.max(1, Math.min(s, G.quality === 0 ? 2 : tall ? 3 : 4));
  G.cv.width = iw * G.R; G.cv.height = ih * G.R;
  const cssW = iw * s / dpr, cssH = ih * s / dpr;
  G.stage.style.width = cssW + 'px';
  G.stage.style.height = cssH + 'px';
  G.cssScale = s / dpr;
  root.style.setProperty('--u', (G.u = Math.min(Math.min(cssH, cssW * 1.05) / 100, tall ? 5.2 : 99)) + 'px');
  G.inset = tall && G.isTouch ? Math.round(G.touch.querySelector('.dpad').offsetHeight * dpr / s) + 14 : 0;
  G.ctx.imageSmoothingEnabled = false;
  if (G.scene && G.scene.resize) G.scene.resize();
};
G.setQuality = q => { if (q === G.quality) return; G.quality = q; G.lowFx = q < 2; G.resize(); };
// a pointer event → game pixel coordinates
G.toGame = e => { const r = G.stage.getBoundingClientRect(); return [(e.clientX - r.left) / G.cssScale, (e.clientY - r.top) / G.cssScale]; };
window.addEventListener('resize', () => G.resize());

// ---------------- game state & save ----------------
G.newState = function () {
  return {
    v: 1,
    name: G.tr ? G.tr('يوسف') : 'يوسف', gender: 'm',
    map: 'home', x: 5, y: 6, dir: 0,
    lvl: 3, xp: 0, hp: 33,
    moves: ['eye_ray', 'joke'],
    bag: { bread: 3 },
    money: 150,
    seals: [],
    flags: {},
    book: {},      // spirits met/freed
    friends: [],   // freed spirits that answer your call in battle (max 3)
    lore: {},      // landmarks read
    unlocked: ['cairo'],
    lastHeal: { map: 'home', x: 5, y: 6 },
    steps: 0, repel: 0,
    play: 0,
    clock: 8.5,    // time of day, 0–24
  };
};
G.flag = (k, v) => { if (v === undefined) return !!G.state.flags[k]; G.state.flags[k] = v; };
G.hasSave = () => { try { return !!localStorage.getItem('mahrousa_save'); } catch (e) { return false; } };
G.save = function () {
  try { localStorage.setItem('mahrousa_save', JSON.stringify(G.state)); return true; } catch (e) { return false; }
};
G.load = function () {
  try { const s = JSON.parse(localStorage.getItem('mahrousa_save')); if (s && s.v) { G.state = Object.assign(G.newState(), s); G.mendSave(s); return true; } } catch (e) { }
  return false;
};
// bring older saves up to date
G.mendSave = function (s) {
  // every seal opens the next road, even if the game was closed (or a fight lost) before the scene that does it
  ['giza', 'alex', 'siwa', 'luxor', 'aswan', 'sinai', 'capital'].forEach((id, i) => { if (G.state.seals.includes(i) && !G.state.unlocked.includes(id)) G.state.unlocked.push(id); });
  if (G.state.flags.boss7) G.state.flags.sohaTurn = true;
  // saves from before spirit friends existed: the first freed spirits join automatically
  if (Array.isArray(s.friends)) return;
  G.state.friends = Object.keys(G.state.book).filter(k => G.state.book[k] === 2 && G.data.calls[k]).slice(0, 3);
};

// ---------------- save codes: carry a game to another phone / browser / address ----------------
G.saveCode = (() => {
  const sum = b => { let h = 2166136261; for (const c of b) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
  const b64 = str => { const u = new TextEncoder().encode(str); let r = ''; for (const c of u) r += String.fromCharCode(c); return btoa(r).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const un64 = b => new TextDecoder().decode(Uint8Array.from(atob(b.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));
  const num = (v, lo, hi, d) => Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d;
  // rebuild the state field by field: a pasted code is outside data, only known keys and types get in
  function clean(s) {
    const D = G.data, n = G.newState(), own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
    if (!s || s.v !== 1 || !own(G.maps, s.map)) return null;
    const pickMap = (src, ok, val) => { const o = {}; if (src && typeof src === 'object') for (const k of Object.keys(src)) if (ok(k)) { const v = val(src[k]); if (v) o[k] = v; } return o; };
    const pickList = (src, ok) => Array.isArray(src) ? [...new Set(src.filter(ok))] : [];
    n.name = String(s.name || n.name).replace(/[<>&"'{}]/g, '').slice(0, 10) || n.name;
    n.gender = ['m', 'f', 'h'].includes(s.gender) ? s.gender : 'm';
    n.map = s.map; n.x = Math.round(num(s.x, 0, 99, 5)); n.y = Math.round(num(s.y, 0, 99, 5)); n.dir = Math.round(num(s.dir, 0, 3, 0));
    n.lvl = Math.round(num(s.lvl, 1, 100, 3)); n.xp = Math.round(num(s.xp, 0, D.xpNeed(n.lvl) - 1, 0)); n.hp = Math.round(num(s.hp, 1, D.stats(n.lvl).hp, 1));
    n.money = Math.round(num(s.money, 0, 999999, 0)); n.steps = Math.round(num(s.steps, 0, 1e9, 0)); n.repel = Math.round(num(s.repel, 0, 999, 0)); n.play = num(s.play, 0, 1e9, 0); n.clock = num(s.clock, 0, 24, 8.5);
    n.moves = pickList(s.moves, k => typeof k === 'string' && own(D.moves, k)).slice(0, 4); if (!n.moves.length) n.moves = ['eye_ray', 'joke'];
    n.bag = pickMap(s.bag, k => own(D.items, k), v => Math.round(num(v, 0, 999, 0)));
    n.seals = pickList(s.seals, i => Number.isInteger(i) && i >= 0 && i < 7);
    n.flags = pickMap(s.flags, k => /^\w{1,40}$/.test(k) && k !== '__proto__', v => !!v);
    n.book = pickMap(s.book, k => own(D.spirits, k), v => v === 2 ? 2 : 1);
    n.lore = pickMap(s.lore, k => own(D.lore, k), () => 1);
    n.unlocked = pickList(s.unlocked, k => typeof k === 'string' && own(G.maps, k)); if (!n.unlocked.includes('cairo')) n.unlocked.unshift('cairo');
    const h = s.lastHeal; if (h && own(G.maps, h.map)) n.lastHeal = { map: h.map, x: Math.round(num(h.x, 0, 99, 5)), y: Math.round(num(h.y, 0, 99, 5)) };
    n.friends = pickList(s.friends, k => typeof k === 'string' && own(D.calls, k) && n.book[k] === 2).slice(0, 3);
    return n;
  }
  return {
    make() { const b = b64(JSON.stringify(G.state)); return 'MHR1.' + sum(b) + '.' + b; },
    // returns a clean state, or null when the code is damaged or not ours
    read(code) {
      try {
        const m = /MHR1\.([0-9a-z]+)\.([\w-]+)/.exec(String(code).replace(/\s+/g, ''));
        if (!m || sum(m[2]) !== m[1]) return null;
        return clean(JSON.parse(un64(m[2])));
      } catch (e) { return null; }
    },
  };
})();
G.settings = { sound: true, lang: 'ar', lite: false };
try { const st = JSON.parse(localStorage.getItem('mahrousa_settings') || '{}'); Object.assign(G.settings, st); } catch (e) { }
if (G.settings.lite) { G.quality = 0; G.lowFx = true; }
G.saveSettings = () => { try { localStorage.setItem('mahrousa_settings', JSON.stringify(G.settings)); } catch (e) { } };

// ---------------- transitions (drawn over everything) ----------------
G.fx = { fade: 0, fadeColor: '#000', wipe: null, shake: 0, flash: 0, flashColor: '#fff' };
G.fadeTo = function (target, ms = 350, color = '#000') {
  G.fx.fadeColor = color;
  const from = G.fx.fade, t0 = performance.now();
  return new Promise(res => {
    const step = () => {
      const k = Math.min(1, (performance.now() - t0) / ms);
      G.fx.fade = from + (target - from) * k;
      if (k < 1) requestAnimationFrame(step); else res();
    };
    step();
  });
};
// Pokémon-style battle swirl wipe
G.battleWipe = function (ms = 900) {
  const t0 = performance.now();
  return new Promise(res => {
    G.fx.wipe = { t: 0 };
    const step = () => {
      const k = Math.min(1, (performance.now() - t0) / ms);
      G.fx.wipe.t = k;
      if (k < 1) requestAnimationFrame(step); else res();
    };
    step();
  });
};
G.drawFx = function (ctx) {
  const W = G.W, H = G.H;
  if (G.fx.flash > 0) {
    ctx.globalAlpha = Math.min(1, G.fx.flash); ctx.fillStyle = G.fx.flashColor; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
    G.fx.flash -= 0.08;
  }
  if (G.fx.wipe) {
    const k = G.fx.wipe.t;
    // flashing first 30%, then rotating wedge bars closing in
    if (k < .3) {
      if (Math.floor(k * 20) % 2 === 0) { ctx.fillStyle = 'rgba(255,240,200,.8)'; ctx.fillRect(0, 0, W, H); }
    } else {
      const p = (k - .3) / .7;
      ctx.fillStyle = '#0b0618';
      const cx = W / 2, cy = H / 2, R = Math.hypot(W, H);
      const n = 8;
      for (let i = 0; i < n; i++) {
        const a0 = i / n * Math.PI * 2 + p * 1.2;
        ctx.beginPath(); ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, R, a0, a0 + (Math.PI * 2 / n) * p);
        ctx.closePath(); ctx.fill();
      }
    }
  }
  if (G.fx.fade > 0) {
    ctx.globalAlpha = G.fx.fade; ctx.fillStyle = G.fx.fadeColor; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
  }
};

// ---------------- language (Egyptian Arabic by default, English optional) ----------------
G.EN = G.EN || {};
G.isEn = () => G.settings.lang === 'en';
// translate a whole display string; unknown strings (names, already-English text) pass through
G.tr = s => (G.settings.lang === 'en' && typeof s === 'string' && Object.prototype.hasOwnProperty.call(G.EN, s)) ? G.EN[s] : s;
// tagged template: tx`… ${a} …` looks up the whole sentence with {0},{1} slots so word order can change
window.tx = function (strs, ...vals) {
  if (G.settings.lang === 'en') {
    const key = strs.reduce((a, s, i) => a + s + (i < vals.length ? '{' + i + '}' : ''), '');
    const e = G.EN[key];
    if (e !== undefined) return e.replace(/\{(\d+)\}/g, (m, i) => { const v = vals[+i]; return typeof v === 'string' ? G.tr(v) : v; });
  }
  return strs.reduce((a, s, i) => a + s + (i < vals.length ? vals[i] : ''), '');
};
G.applyLang = function () {
  const en = G.isEn();
  document.documentElement.lang = en ? 'en' : 'ar';
  document.documentElement.dir = en ? 'ltr' : 'rtl';
  document.documentElement.classList.toggle('lang-en', en);
  document.title = en ? 'The Seals of Al-Mahrousa' : 'أختام المحروسة';
  // on-screen controls follow the language too
  const lbl = en ? { a: 'A', b: 'B', start: 'MENU' } : { a: 'أ', b: 'ب', start: 'القايمة' };
  const aria = en ? { up: 'Up', down: 'Down', left: 'Left', right: 'Right' } : { up: 'فوق', down: 'تحت', left: 'شمال', right: 'يمين' };
  document.querySelectorAll('#touch [data-k]').forEach(b => {
    const k = b.dataset.k;
    if (lbl[k]) b.textContent = lbl[k];
    b.setAttribute('aria-label', aria[k] || lbl[k]);
  });
};
G.setLang = function (l) { G.settings.lang = l; G.saveSettings(); G.applyLang(); };
G.applyLang();
