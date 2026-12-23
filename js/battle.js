'use strict';
// ============================================================
//  Battle — turn-based duels with spirits
//  scene draws on canvas; HUD & menus are DOM (crisp Arabic)
// ============================================================
(function () {
  const D = G.data, I = G.input;
  const B = G.battle = {};
  let st = null;
  const esc = s => String(G.tr(s)).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const stageMul = s => s >= 0 ? (2 + s) / 2 : 2 / (2 - s);
  const accMul = s => s >= 0 ? (3 + s) / 3 : 3 / (3 - s);
  const Q = n => G.isEn() ? '“' + G.tr(n) + '”' : '«' + n + '»';
  const STATN = { atk: 'الهجوم', def: 'الدفاع', acc: 'الدقة', spd: 'السرعة' };

  // ---------------------------------------------------------- combatants
  function makeFoe(id, lv) {
    const sp = D.spirits[id], base = D.stats(lv), b = sp.b;
    const hp = Math.round(base.hp * b[0] / 100 * (sp.boss ? .62 : .8));
    return {
      id, sp, name: sp.name, type: sp.type, lv, hp, max: hp, shown: hp,
      atk: 5 + (base.atk - 5) * b[1] / 100, def: 5 + (base.def - 5) * b[2] / 100, spd: 5 + (base.spd - 5) * b[3] / 100,
      st: { atk: 0, def: 0, acc: 0, spd: 0 }, moves: sp.moves, sprite: sp.sprite || id, isFoe: true,
    };
  }
  function makeHero() {
    const s = G.state, S = D.stats(s.lvl);
    return { name: s.name, lv: s.lvl, hp: s.hp, max: S.hp, shown: s.hp, atk: S.atk, def: S.def, spd: S.spd, st: { atk: 0, def: 0, acc: 0, spd: 0 }, type: 'tale', isFoe: false };
  }
  function refreshHero() { const S = D.stats(G.state.lvl), h = st.hero; h.lv = G.state.lvl; h.max = S.hp; h.atk = S.atk; h.def = S.def; h.spd = S.spd; }

  // ---------------------------------------------------------- DOM HUD
  const root = G.uiRoot;
  // the health just lost lingers behind the bar for a moment
  const trail = (e, o) => { if (o.ghost > o.shown) e.querySelector('.bar').insertAdjacentHTML('afterbegin', `<u style="width:${o.ghost / o.max * 100}%"></u>`); };
  function hud() {
    if (B.aborted) return;
    const mk = (id) => { let e = document.getElementById(id); if (!e) { e = document.createElement('div'); e.id = id; e.className = 'frame hp'; root.appendChild(e); } return e; };
    const f = st.foe, h = st.hero;
    if (f && st.showFoe) {
      const e = mk('hp-foe'); const k = Math.max(0, f.shown / f.max);
      e.innerHTML = tx`<div class="nm"><span>${esc(f.name)}<span class="el ${D.types[f.type].css}">${D.types[f.type].name}</span></span><span class="lv">م${U.ar(f.lv)}</span></div><div class="bar"><i class="${k < .2 ? 'low' : k < .5 ? 'mid' : ''}" style="width:${k * 100}%"></i></div>`;
      trail(e, f);
      const tags = [f.sleep > 0 && 'متجمد', f.dot && D.dots[f.dot.kind].name].filter(Boolean);
      if (tags.length) e.insertAdjacentHTML('beforeend', `<div class="fx">${tags.map(x => `<span>${esc(x)}</span>`).join('')}</div>`);
    } else { const e = document.getElementById('hp-foe'); if (e) e.remove(); }
    if (st.showMe) {
      const e = mk('hp-me'); const k = Math.max(0, h.shown / h.max);
      const xk = G.state.xp / D.xpNeed(G.state.lvl);
      e.innerHTML = tx`<div class="nm"><span>${esc(h.name)}</span><span class="lv">م${U.ar(h.lv)}</span></div><div class="bar"><i class="${k < .2 ? 'low' : k < .5 ? 'mid' : ''}" style="width:${k * 100}%"></i></div><div class="num">${U.ar(Math.max(0, Math.ceil(h.shown)))} / ${U.ar(h.max)}</div><div class="xp"><i style="width:${Math.min(100, xk * 100)}%"></i></div>`;
      trail(e, h);
    }
  }
  function menuBox() {
    let e = document.getElementById('bmenu');
    if (!e) { e = document.createElement('div'); e.id = 'bmenu'; e.className = 'frame'; root.appendChild(e); }
    return e;
  }
  function clearHud() { for (const id of ['hp-foe', 'hp-me', 'bmenu']) { const e = document.getElementById(id); if (e) e.remove(); } }

  // typewriter message that waits for A
  function msg(text, o = {}) {
    if (B.aborted) return new Promise(() => {});
    text = String(G.tr(text)).replace(/\{P\}/g, G.state.name);
    return new Promise(res => {
      const box = menuBox();
      box.innerHTML = '<div class="msg"></div>';
      const m = box.firstChild; const ch = [...text];
      let i = 0, n = 0, done = false, t = 0;
      const w = {
        update(dt) {
          t += dt;
          if (!done) {
            if (I.pressed('a') || I.pressed('b')) i = 1e9; else i += dt * 60;
            const k = Math.min(ch.length, Math.floor(i));
            if (k !== n) { n = k; m.textContent = ch.slice(0, k).join(''); if (k % 3 === 0) G.audio.sfx('blip'); }
            if (k >= ch.length) { done = true; t = 0; if (!o.auto) m.insertAdjacentHTML('beforeend', ' <span style="color:var(--gold-hi)">▼</span>'); }
          } else if (o.auto ? t > o.auto : (I.pressed('a') || I.pressed('b'))) { G.ui.pop(w); res(); }
        },
      };
      G.ui.push(w);
    });
  }

  // grid of buttons: items [{ html, cls }] → index, or -1 (back). One tap picks.
  function grid(items, o = {}) {
    if (B.aborted) return new Promise(() => {});
    return new Promise(res => {
      const box = menuBox();
      box.innerHTML = `${o.prompt ? `<div class="msg">${esc(G.tr(o.prompt).replace(/\{P\}/g, G.state.name))}</div>` : ''}<div class="grid ${o.cls || ''}"></div>`;
      const g = box.querySelector('.grid');
      const rows = items.map(it => { const r = document.createElement('div'); r.className = 'opt click ' + (it.cls || ''); r.innerHTML = it.html; g.appendChild(r); return r; });
      let sel = U.clamp(o.start || 0, 0, items.length - 1);
      const paint = () => rows.forEach((r, k) => r.classList.toggle('sel', k === sel));
      paint();
      const end = (v, snd) => { if (G.ui.top() !== w) return; G.audio.sfx(snd); G.ui.pop(w); res(v); };
      const w = {
        update() {
          const n = G.ui.gridKey(rows, sel); if (n !== sel) { sel = n; paint(); }
          if (I.pressed('a')) end(sel, 'select');
          else if (I.pressed('b') && o.cancel) end(-1, 'back');
        },
        onTap() { if (o.cancel && G.ui.live(w)) end(-1, 'back'); },
      };
      rows.forEach((r, k) => r.addEventListener('click', () => { if (!G.ui.live(w)) return; sel = k; paint(); end(k, 'select'); }));
      if (o.cancel) G.ui.closer(box, () => { if (G.ui.top() === w) { G.ui.pop(w); res(-1); } });
      G.ui.push(w);
    });
  }

  // ---------------------------------------------------------- FX particles
  function addP(p) { st.parts.push(Object.assign({ t: 0, life: 1, vx: 0, vy: 0, g: 0, size: 2, col: '#fff' }, p)); }
  // portrait: the battlefield is the part of the screen above the command panel
  const viewH = () => G.tall ? Math.round(G.H - (52 * G.u + (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sab')) || 0)) / G.cssScale) + 6 : G.H;
  const FOE_Y = .44, heroY = () => G.tall ? .84 : .67;
  function pos(who) { // centre of a combatant on screen
    const W = G.W, H = viewH();
    if (who.isAlly) return { x: W * .47, y: H * heroY() - 42 };
    if (who.isCat) return { x: W * .27 + 41, y: H * heroY() - 8 };
    return who.isFoe ? { x: W * .70, y: H * FOE_Y - 27 } : { x: W * .27, y: H * heroY() - 31 };
  }

  // ---------------------------------------------------------- acting: every fighter has one running animation
  // [length, moment of contact/release] in seconds
  const ANIM = { lunge: [.66, .32], leap: [.8, .36], cast: [.72, .34], hurt: [.6, 0], dodge: [.5, .1], hop: [.5, .2], cheer: [1e9, 0], down: [1e9, 0] };
  const calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  // start an animation; resolves at its contact moment
  function act(o, n) { o.anim = { n, t0: st.t }; return U.wait(ANIM[n][1] * 1000); }
  const REST = { x: 0, y: 0, r: 0, sx: 1, sy: 1, k: 1, white: 0, fr: 0 };
  // where the running animation puts the fighter right now, relative to its place
  function pose(o) {
    const A = o.anim; if (!A) return REST;
    const el = st.t - A.t0, [dur, at] = ANIM[A.n];
    if (el >= dur) { o.anim = null; return REST; }
    const p = Object.assign({}, REST), me = pos(o), to = pos(o.isFoe ? st.hero : st.foe || { isFoe: true });
    const vx = to.x - me.x, vy = to.y - me.y, sg = Math.sign(vx), out = q => 1 - (1 - q) * (1 - q);
    if (A.n === 'lunge' || A.n === 'leap') {
      const wind = at * .55, far = A.n === 'leap' ? .86 : .66;
      let d;
      if (el < wind) { const q = out(el / wind); d = -.07 * q; p.sx = 1 + .1 * q; p.sy = 1 - .14 * q; }
      else if (el < at) { const q = (el - wind) / (at - wind); d = U.lerp(-.07, far, q * q); p.sx = .92; p.sy = 1.1; p.r = sg * .22 * q; }
      else if (el < at + .08) { d = far; p.sx = 1.12; p.sy = .9; p.r = sg * .12; }
      else { const q = (el - at - .08) / (dur - at - .08); d = far * (1 - U.ease(q)); p.y = -Math.sin(q * Math.PI) * 14; }
      p.x += vx * d; p.y += vy * d;
      if (A.n === 'leap' && el >= wind && el < at) p.y -= Math.sin((el - wind) / (at - wind) * Math.PI) * 30;
      p.k = 1 + Math.max(0, d) * (o.isFoe ? .4 : -.25); // nearer is bigger
    } else if (A.n === 'cast') {
      if (el < at) { const q = out(el / at); p.y = -3 * q; p.sx = 1 - .05 * q; p.sy = 1 + .07 * q; p.x = -vx * .03 * q; p.white = .35 * q * q; p.fr = 3; }
      else { const q = (el - at) / (dur - at), e = Math.exp(-q * 4); p.x = vx * .07 * e; p.y = vy * .05 * e; p.r = sg * .07 * e; p.sx = 1 + .08 * e; p.sy = 1 - .06 * e; p.fr = q < .75 ? 4 : 0; }
    } else if (A.n === 'hurt') {
      const q = el / dur, e = Math.exp(-q * 4.5);
      p.x = -vx * .09 * e + Math.sin(el * 46) * 3 * e; p.y = -vy * .05 * e; p.r = -sg * .16 * e; p.sx = 1 - .08 * e; p.sy = 1 + .05 * e;
      p.white = el < .1 ? .95 : el > .18 && el < .24 ? .5 : 0; p.fr = q < .7 ? 5 : 0;
    } else if (A.n === 'dodge') { const q = Math.sin(Math.min(1, el / dur) * Math.PI); p.x = -sg * 24 * q; p.r = -sg * .14 * q; p.y = -5 * q; }
    else if (A.n === 'hop') { const q = el / dur; p.y = -Math.sin(q * Math.PI) * 12; p.sx = 1 + .1 * Math.cos(q * Math.PI * 2); p.sy = 2 - p.sx; p.fr = 6; }
    else if (A.n === 'cheer') { const q = (el * 1.7) % 1; p.y = el < 1.8 ? -Math.sin(q * Math.PI) * 9 : 0; p.fr = 6; }
    else if (A.n === 'down') { const q = out(Math.min(1, el / .5)); p.y = 12 * q; p.sy = 1 - .16 * q; p.r = -.1 * q; p.fr = 5; }
    return p;
  }
  // camera: look at a fighter (or null for the whole field) with some zoom
  function look(o, z) { st.camT = o && !calm ? { o, z } : null; }
  const hitStop = s => { st.freeze = calm ? 0 : s; };
  const TINT = { sun: '#ffd35a', nile: '#6cc4f5', sand: '#f0b070', shadow: '#b07cff', tale: '#fff0c8' };
  // wind up, then let go: light gathers in the caster and flies to the target
  async function castAt(actor, target, mv, fly) {
    const big = mv.pow >= 75, col = TINT[mv.type] || '#fff', a = pos(actor);
    look(actor, big ? 1.45 : 1.14); st.rush = big && !calm ? 1 : 0;
    if (big) { st.dim = .45; await U.wait(180); }
    const hand = { x: a.x + (actor.isFoe ? 0 : actor === st.hero ? 20 : 0), y: a.y + (actor === st.hero ? -8 : 0) };
    for (let i = 0; i < (big ? 26 : 14); i++) { const g = U.rnd(0, 6.28), r = U.rnd(18, 38); addP({ x: hand.x + Math.cos(g) * r, y: hand.y + Math.sin(g) * r, vx: -Math.cos(g) * r / .32, vy: -Math.sin(g) * r / .32, life: .32, kind: 'star', col, delay: U.rnd(0, .1) }); }
    await act(actor, 'cast');
    st.rush = 0;
    look(target, big ? 1.4 : 1.16);
    if (fly) { const b = pos(target), life = big ? .26 : .22; addP({ x: hand.x, y: hand.y - 6, tx: b.x, ty: b.y, life, kind: 'orb', col, size: big ? 9 : 6 }); G.audio.sfx('run'); await U.wait(life * 1000); }
  }
  async function playFx(kind, from, to, big) {
    const a = pos(from), b = pos(to), more = big ? 1.8 : 1;
    const s = st;
    switch (kind) {
      case 'sun': G.audio.sfx('sun');
        if (big) { addP({ x: b.x, y: -30, tx: b.x, ty: b.y - 4, life: .5, kind: 'disc', col: '#ffcf4a', size: 24 }); }
        for (let i = 0; i < 26; i++) { const ang = i / 26 * Math.PI * 2; addP({ x: b.x + Math.cos(ang) * 60, y: b.y + Math.sin(ang) * 40, vx: -Math.cos(ang) * 120, vy: -Math.sin(ang) * 80, life: .5, col: i % 2 ? '#ffe14d' : '#fff6c8', size: 2, kind: 'ray' }); }
        await U.wait(420); s.flash = { col: '255,230,120', a: big ? .5 : .28 }; for (let i = 0; i < 18 * more; i++) addP({ x: b.x, y: b.y, vx: U.rnd(-90, 90), vy: U.rnd(-90, 60), life: .6, col: '#ffd35a', size: 2 }); break;
      case 'nile': G.audio.sfx('nile');
        for (let i = 0; i < 24 * more; i++) { const k = i / (24 * more); addP({ x: a.x, y: a.y, tx: b.x, ty: b.y, delay: k * .35, life: .55, col: i % 3 ? '#5fb3e0' : '#e8f6ff', size: 3, kind: 'arc', h: 40 }); }
        await U.wait(560); for (let i = 0; i < 20 * more; i++) addP({ x: b.x + U.rnd(-10, 10), y: b.y + 10, vx: U.rnd(-70, 70), vy: U.rnd(-120, -40), g: 300, life: .7, col: '#9fe4ff', size: 2 }); break;
      case 'sand': G.audio.sfx('sand');
        for (let i = 0; i < 70 * more; i++) addP({ x: b.x, y: b.y, r: U.rnd(6, 40), ang: U.rnd(0, 7), spin: U.rnd(6, 10), life: U.rnd(.6, 1), col: U.pick(['#e8a263', '#f4dca6', '#c58f4f']), size: U.pick([1, 2]), kind: 'swirl', delay: U.rnd(0, .2) });
        await U.wait(620); break;
      case 'shadow': G.audio.sfx('shadow'); s.dark = .5;
        for (let i = 0; i < 8 * more; i++) addP({ x: b.x, y: b.y + 20, ang: -Math.PI / 2 + U.rnd(-1, 1), len: U.rnd(30, 50), life: .7, col: '#5a2a8a', kind: 'tendril', delay: i * .04 });
        for (let i = 0; i < 20; i++) addP({ x: b.x + U.rnd(-20, 20), y: b.y + U.rnd(-10, 20), vx: 0, vy: U.rnd(-40, -10), life: .9, col: '#c49bff', size: 2, delay: U.rnd(0, .3) });
        await U.wait(620); s.dark = 0; break;
      case 'tale': G.audio.sfx('tale');
        for (let i = 0; i < 6; i++) addP({ x: b.x + U.rnd(-30, 30), y: b.y + U.rnd(-20, 10), vy: -30, life: 1, kind: 'text', txt: U.pick(['هههه', 'ههه', '😂', '!!']), col: '#fff6c8', delay: i * .08 });
        for (let i = 0; i < 14; i++) addP({ x: b.x, y: b.y, vx: U.rnd(-80, 80), vy: U.rnd(-80, 40), life: .8, kind: 'star', col: '#ffe39a' });
        await U.wait(800); break;
      case 'heal': G.audio.sfx('heal');
        for (let i = 0; i < 26; i++) addP({ x: a.x + U.rnd(-24, 24), y: a.y + U.rnd(0, 30), vy: U.rnd(-50, -25), life: 1, kind: 'star', col: U.pick(['#7dffb0', '#ffe39a', '#fff']), delay: U.rnd(0, .4) });
        await U.wait(900); break;
      case 'buff': G.audio.sfx('buff');
        for (let i = 0; i < 10; i++) addP({ x: a.x + U.rnd(-24, 24), y: a.y + 30, vy: -70, life: .7, kind: 'arrow', up: true, col: '#ffcf5a', delay: i * .05 });
        await U.wait(700); break;
      case 'debuff': G.audio.sfx('debuff');
        for (let i = 0; i < 10; i++) addP({ x: b.x + U.rnd(-24, 24), y: b.y - 20, vy: 70, life: .7, kind: 'arrow', up: false, col: '#7ab8ff', delay: i * .05 });
        await U.wait(700); break;
      default: // physical hit
        for (let i = 0; i < 3; i++) addP({ x: b.x - 20 + i * 10, y: b.y - 20, life: .25, kind: 'slash', col: '#fff', delay: i * .07 });
        await U.wait(300);
    }
  }
  async function hitReact(who, crit) {
    G.audio.sfx(crit ? 'crit' : 'hit');
    act(who, 'hurt'); hitStop(crit ? .14 : .07); st.shake = calm ? 0 : crit ? 7 : 3.5;
    const pp = pos(who); addP({ x: pp.x, y: pp.y + 4, life: .45, kind: 'ring' });
    for (let i = 0; i < (crit ? 16 : 8); i++) { const g = U.rnd(0, 6.28), v = U.rnd(60, 150); addP({ x: pp.x, y: pp.y, vx: Math.cos(g) * v, vy: Math.sin(g) * v, life: U.rnd(.2, .4), kind: 'spark', col: '#fff6d8' }); }
    if (crit) { addP({ x: pp.x, y: pp.y + 4, life: .6, kind: 'ring', delay: .1 }); st.flash = { col: '255,255,255', a: calm ? .2 : .55 }; look(who, 1.45); }
    await U.wait(420);
  }
  // animate HP bar
  function drainTo(who, target) {
    return new Promise(res => {
      const from = who.shown; who.ghost = from; const t0 = performance.now(), dur = Math.min(900, 250 + Math.abs(from - target) * 12);
      const step = () => { const k = Math.min(1, (performance.now() - t0) / dur); who.shown = from + (target - from) * U.ease(k); hud(); if (k < 1) requestAnimationFrame(step); else { who.ghost = 0; hud(); res(); } };
      step();
    });
  }
  function floatNum(who, n, col, size) { const p = pos(who); addP({ x: p.x + U.rnd(-6, 6), y: p.y - (G.tall ? 18 : 6), vy: G.tall ? -26 : -16, life: 1.1, kind: 'num', txt: U.ar(n), col: col || '#fff', size: size || 13 }); }

  // ---------------------------------------------------------- the rules
  async function useMove(user, target, mk) {
    const mv = D.moves[mk];
    await msg(tx`${user.isFoe ? Q(user.name) : '{P}'} استخدم «${mv.name}»!`, { auto: .5 });
    if (mv.kind !== 'heal' && mv.kind !== 'buff') {
      const acc = mv.acc * accMul(user.st.acc);
      if (Math.random() * 100 > acc) { if (user.isFoe && mv.fx === 'hit') act(user, 'lunge'); else await castAt(user, target, mv, mv.kind === 'dmg' && mv.fx !== 'nile'); G.audio.sfx('run'); await act(target, 'dodge'); await U.wait(320); look(null); await msg(user.isFoe ? 'الضربة جت جنبك!' : tx`«${target.name}» زاغ من الضربة!`); return; }
    }
    if (mv.kind === 'dmg') {
      const dmg = await strike(user, target, mv);
      if (mv.drain && target.hp >= 0) { const h = Math.round(dmg * mv.drain); user.hp = Math.min(user.max, user.hp + h); await drainTo(user, user.hp); await msg(tx`«${user.name}» مص طاقة!`, { auto: .7 }); }
      if (mv.side && target.hp > 0) await applyStage(target, mv.side.stat, mv.side.st, true);
    } else if (mv.kind === 'heal') {
      act(user, 'hop'); await playFx('heal', user, user);
      const h = Math.round(user.max * mv.amt);
      user.hp = Math.min(user.max, user.hp + h);
      floatNum(user, h, '#7dffb0');
      await drainTo(user, user.hp);
      await msg(tx`${user.isFoe ? Q(user.name) : '{P}'} رجّع صحته!`, { auto: .7 });
    } else if (mv.kind === 'buff') {
      act(user, 'hop'); await playFx('buff', user, user);
      await applyStage(user, mv.stat, mv.st);
    } else if (mv.kind === 'debuff') {
      await castAt(user, target, mv); await playFx(mv.fx === 'tale' ? 'tale' : 'debuff', user, target); look(null);
      await applyStage(target, mv.stat, mv.st);
    }
  }
  // one damaging hit: effect, crit, element, HP bar. Returns the damage dealt
  // (actor: who acts it out, when a spirit friend strikes for the hero)
  async function strike(user, target, mv, actor = user) {
    const big = mv.pow >= 75;
    if (mv.fx === 'hit' && actor !== st.hero) { // body blow: rush in, connect, spring back
      look(target, big ? 1.35 : 1.14); if (big) st.dim = .4;
      G.audio.sfx('run'); await act(actor, 'lunge'); playFx('hit', actor, target);
    } else { await castAt(actor, target, mv, mv.fx !== 'nile'); await playFx(mv.fx, actor, target, big); }
    const eff = D.eff(mv.type, target.type);
    const crit = Math.random() < 1 / 14;
    const A = user.atk * stageMul(user.st.atk), Df = target.def * stageMul(target.st.def);
    let dmg = ((user.lv * .4 + 2) * mv.pow * (A / Df)) / 18 + 2;
    dmg = Math.max(1, Math.round(dmg * eff * (crit ? 1.5 : 1) * (target.shield > 0 ? .5 : 1) * U.rnd(.86, 1)));
    target.hp = Math.max(0, target.hp - dmg);
    await hitReact(target, crit);
    floatNum(target, dmg, eff > 1 ? '#ffe14d' : eff < 1 ? '#b9aed6' : '#fff', crit || eff > 1 ? 19 : eff < 1 ? 11 : 14);
    look(null);
    await drainTo(target, target.hp);
    if (crit) await msg('ضربة جامدة!', { auto: .7 });
    if (eff > 1) await msg('الضربة دي فعّالة جداً!', { auto: .8 });
    else if (eff < 1) await msg('الضربة مش مؤثرة أوي..', { auto: .8 });
    return dmg;
  }
  async function applyStage(who, stat, d, quiet) {
    const old = who.st[stat];
    who.st[stat] = U.clamp(old + d, -4, 4);
    const nm = who.isFoe ? Q(who.name) : '{P}';
    if (who.st[stat] === old) return msg(tx`${STATN[stat]} بتاع ${nm} مش هيتغير أكتر من كده!`, { auto: .8 });
    if (quiet) G.audio.sfx(d > 0 ? 'buff' : 'debuff');
    const up = d > 0, big = Math.abs(d) > 1;
    await msg(tx`${STATN[stat]} بتاع ${nm} ${up ? (big ? 'علي جامد!' : 'علي!') : (big ? 'وقع جامد!' : 'قل!')}`, { auto: .8 });
  }
  function foeChoose(f) {
    // light AI: prefer effective / strong moves, buff sometimes, avoid useless repeats
    const opts = f.moves.map(k => {
      const m = D.moves[k]; let w = 1;
      if (m.kind === 'dmg') w = m.pow / 40 * D.eff(m.type, 'tale');
      if (m.kind === 'buff') w = f.st[m.stat] >= 2 ? .05 : .6;
      if (m.kind === 'debuff') w = st.hero.st[m.stat] <= -2 ? .05 : .5;
      if (m.kind === 'heal') w = f.hp < f.max * .4 ? 2 : .05;
      return [k, w];
    });
    let tot = 0; for (const [, w] of opts) tot += w;
    let r = Math.random() * tot;
    for (const [k, w] of opts) { r -= w; if (r <= 0) return k; }
    return opts[0][0];
  }

  // ---------------------------------------------------------- xp
  async function gainXp(f) {
    const s = G.state;
    let xp = Math.round(f.sp.xp * f.lv / 3 * (st.trainer ? 1.5 : 1));
    if (!xp) return;
    await msg(tx`{P} خد ${U.ar(xp)} نقطة خبرة!`, { auto: .9 });
    while (xp > 0) {
      const need = D.xpNeed(s.lvl) - s.xp;
      const add = Math.min(need, xp);
      s.xp += add; xp -= add; hud();
      if (s.xp >= D.xpNeed(s.lvl)) {
        const oldMax = D.stats(s.lvl).hp;
        s.lvl++; s.xp = 0;
        const nm = D.stats(s.lvl).hp; s.hp = Math.min(nm, st.hero.hp + (nm - oldMax)); st.hero.hp = s.hp;
        refreshHero(); st.hero.shown = st.hero.hp; hud();
        G.audio.jingle('level');
        for (let i = 0; i < 20; i++) addP({ x: pos(st.hero).x + U.rnd(-25, 25), y: pos(st.hero).y + 20, vy: U.rnd(-70, -30), life: 1, kind: 'star', col: '#ffe39a', delay: U.rnd(0, .3) });
        await msg(tx`{P} طلع المستوى ${U.ar(s.lvl)}! 🎉`);
        const lm = D.learn[s.lvl];
        if (lm) { clearMenu(); await G.S.learn(lm); }
      }
    }
  }
  function clearMenu() { const e = document.getElementById('bmenu'); if (e) e.innerHTML = ''; }

  // ---------------------------------------------------------- main flow
  // abort(): freeze an in-flight battle (used when a cutscene/trailer jumps away)
  B.abort = function () { B.aborted = true; clearHud(); if (G.scene === scene && B.prevScene) G.scene = B.prevScene; G.fx.wipe = null; G.fx.fade = 0; };
  B.start = async function (o) {
    B.aborted = false;
    const s0 = G.state;
    st = {
      o, t: 0, parts: [], hero: makeHero(), foe: null, queue: o.foes.map(([id, lv]) => ({ id, lv })),
      trainer: o.trainer, boss: o.boss, showFoe: false, showMe: false, intro: 0, foeIn: 0, trainerX: 1, dark: 0, shake: 0, flash: null,
      bg: o.bg || (G.world.m && G.world.m.def.region) || 'cairo', faint: 0, cat: { isCat: true }, friend: { isAlly: true }, cam: { x: G.W / 2, y: G.H / 2, z: 1.03 }, camT: null, freeze: 0, rush: 0, dim: 0, called: new Set(), ally: null, allyIn: 0, heroIn: 0, w0: Math.random() * 400, landT: null,
    };
    G.busy++;
    G.audio.play(o.music || (o.trainer ? 'battle' : 'battle'));
    await G.battleWipe(o.boss ? 1100 : 850);
    const prev = G.scene; B.prevScene = prev;
    G.scene = scene; G.fx.wipe = null;
    await tween(v => st.intro = v, 600);
    st.showMe = true; hud();
    let result = 'win';
    try {
      if (o.trainer && !o.trainer.solo) {
        await msg(tx`«${o.trainer.name}» عايز يتخانق!`);
      }
      while (st.queue.length) {
        const q = st.queue.shift();
        st.foe = makeFoe(q.id, q.lv);
        G.state.book[q.id] = Math.max(G.state.book[q.id] || 0, 1);
        if (o.trainer && !o.trainer.solo) { await tween(v => st.trainerX = 1 - v, 350); await msg(tx`«${o.trainer.name}» حضّر «${st.foe.name}»!`, { auto: .7 }); }
        G.audio.sfx('appear');
        look(st.foe, 1.3); st.foeIn = 1; st.landT = st.t; st.dust = 0; await U.wait(650);
        st.showFoe = true; hud(); setTimeout(() => { if (st.camT && st.camT.o === st.foe) look(null); }, 500);
        if (!o.trainer) await msg(o.boss ? tx`«${st.foe.name}» ظهر قدامك!` : tx`روح تايهة ظهرت! «${st.foe.name}»!`);
        else if (o.trainer.solo) await msg(tx`«${st.foe.name}» بيتحداك!`);
        const r = await duel();
        if (r === 'run') { result = 'run'; break; }
        if (r === 'lose') { result = 'lose'; break; }
        // foe freed
        G.audio.sfx('free');
        const wasFree = G.state.book[st.foe.id] === 2;
        G.state.book[st.foe.id] = 2;
        look(st.foe, 1.25); await tween(v => st.faint = v, st.foe.sp.boss ? 1700 : 950, true);
        st.showFoe = false; look(null); hud(); act(st.hero, 'cheer'); act(st.cat, 'hop');
        await msg(st.foe.sp.boss ? tx`«${st.foe.name}» اتهزم!` : tx`«${st.foe.name}» اتحرر ورجع لزمنه!`, { auto: 1 });
        await gainXp(st.foe);
        { const id = st.foe.id, F = G.state.friends;
          if (D.calls[id] && !wasFree && F.length < 3) {
            F.push(id); G.audio.jingle('item');
            await msg(tx`«${st.foe.name}» عايز يرد الجميل! هييجي لما تنادي عليه 🤝`);
            if (F.length === 1) await msg('مشمش: في الخناقة اختار «نادي روح». وممكن تغيّر اللي معاك من دفتر الحكايات.');
          } }
        if (!o.trainer && st.foe.sp.money) { const m = Math.round(st.foe.sp.money * st.foe.lv / 5); if (m) { G.S.money(m); await msg(tx`لقيت ${U.ar(m)} جنيه على الأرض!`, { auto: .9 }); } }
        st.faint = 0; st.foeIn = 0; if (st.queue.length) st.hero.anim = null; // stays gone until the next one drops in
        if (st.queue.length && o.trainer) { st.trainerX = 0; }
      }
      if (result === 'win' && o.trainer && o.trainer.money) {
        st.trainerX = 1; await tween(v => st.trainerX = 1 - v, 350);
        G.S.money(o.trainer.money); G.audio.sfx('coin');
        await msg(tx`كسبت ${U.ar(o.trainer.money)} جنيه من «${o.trainer.name}»!`);
      }
    } catch (e) { console.error(e); }
    G.state.hp = Math.max(result === 'lose' ? 0 : 1, Math.round(st.hero.hp));
    if (result === 'win') G.audio.jingle('win');
    await G.fadeTo(1, 300);
    clearHud();
    G.scene = prev;
    G.fx.wipe = null;
    await G.fadeTo(0, 300);
    G.busy--;
    return result;
  };
  function tween(fn, ms, even) { return new Promise(res => { const t0 = performance.now(); const step = () => { const k = Math.min(1, (performance.now() - t0) / ms); fn(even ? k : U.easeOut(k)); if (k < 1) requestAnimationFrame(step); else res(); }; step(); }); }

  let lastCmd = 0, lastMove = 0;
  async function duel() {
    const h = st.hero, f = st.foe;
    while (true) {
      // ---- player decision
      let action = null;
      while (!action) {
        const cmds = [{ v: 0, html: '⚔️', t: 'اتخانق', cls: 'fight' }, { v: 4, html: '🤝', t: 'نادي روح', cls: 'call' }, { v: 1, html: '🎒', t: 'الشنطة', cls: 'bag' }, { v: 2, html: '🐈', t: 'اسأل مشمش', cls: 'cat' }, { v: 3, html: '🏃', t: 'اهرب', cls: 'run' }].filter(x => x.v !== 4 || G.state.friends.length);
        const ci = await grid(cmds.map(x => ({ html: `<i>${x.html}</i> ${esc(x.t)}`, cls: x.cls })), { cls: 'cmds' + (cmds.length === 4 ? ' four' : ''), prompt: '{P} هيعمل إيه؟', start: Math.max(0, cmds.findIndex(x => x.v === lastCmd)) });
        const c = lastCmd = cmds[ci].v;
        if (c === 0) {
          const ms = G.state.moves;
          const mi = await grid(ms.map(k => {
            const m = D.moves[k], e = m.kind === 'dmg' ? D.eff(m.type, f.type) : 1;
            const eff = e === 1 ? '' : `<em class="${e > 1 ? 'up' : 'dn'}">${e > 1 ? '▲ ' : '▼ '}${esc(e > 1 ? 'فعّالة جداً' : 'ضعيفة')}</em>`;
            return { cls: 'card c-' + m.type, html: `<b>${esc(m.name)}</b><span class="ty">${esc(D.types[m.type].name)}</span><small>${m.pow ? tx`قوة ${U.ar(m.pow)}` + ' · ' : ''}${tx`دقة ${U.ar(m.acc)}`}</small>${eff}` };
          }), { cls: 'moves', cancel: true, start: Math.min(lastMove, ms.length - 1) });
          if (mi >= 0) { lastMove = mi; action = { kind: 'move', mk: ms[mi] }; }
        } else if (c === 1) {
          clearMenu();
          const it = await G.ui.bag(true);
          if (it) action = { kind: 'item', it };
        } else if (c === 2) {
          G.audio.sfx('meow');
          const T = D.types[f.type];
          const weak = Object.keys(D.types).find(k => D.types[k].beats === f.type);
          await msg(T.beats ? tx`مشمش: «${f.name}» عنصره «${T.name}». اضربه بـ«${D.types[weak].name}»!` : tx`مشمش: «${f.name}» عنصره «حكاية».. مفيش حاجة بتأثر عليه زيادة. اضرب بأقوى حاجة!`);
          if (T.beats) await msg(tx`مشمش: وخلي بالك.. «${T.name}» بيغلب «${D.types[T.beats].name}».`);
        } else if (c === 4) {
          const F = G.state.friends;
          const fi = await grid(F.map(k => { const used = st.called.has(k); return { cls: 'card c-' + D.spirits[k].type + (used ? ' off' : ''), html: `<b>${esc(D.spirits[k].name)}</b><span class="ty">${esc(D.calls[k].name)}</span><small>${esc(used ? 'ساعدك خلاص في الخناقة دي.' : D.calls[k].desc)}</small>` }; }), { cls: 'moves friends', cancel: true });
          if (fi >= 0) {
            if (st.called.has(F[fi])) { G.audio.sfx('bump'); await msg(tx`«${D.spirits[F[fi]].name}» تعب.. ساعدك مرة في الخناقة دي.`); }
            else action = { kind: 'call', id: F[fi] };
          }
        } else if (c === 3) {
          if (st.trainer || st.boss || st.o.noRun) { await msg('مينفعش تهرب من خناقة زي دي!'); continue; }
          const chance = .55 + (h.spd - f.spd) / 60;
          if (Math.random() < chance) { G.audio.sfx('run'); await msg('هربت بسلام! 🏃'); return 'run'; }
          await msg('محاولة الهروب فشلت!'); action = { kind: 'none' };
        }
      }
      clearMenu();
      // ---- order
      const foeMove = foeChoose(f);
      const heroFirst = action.kind !== 'move' || (h.spd * stageMul(h.st.spd) + U.rnd(0, 2)) >= (f.spd * stageMul(f.st.spd) + U.rnd(0, 2));
      const heroAct = async () => {
        if (action.kind === 'move') await useMove(h, f, action.mk);
        else if (action.kind === 'item') await useItem(action.it);
        else if (action.kind === 'call') await callFriend(action.id);
      };
      const foeAct = async () => {
        if (f.hp <= 0 || h.hp <= 0) return;
        if (f.sleep > 0) { f.sleep--; await msg(tx`«${f.name}» مش قادر يتحرك!`, { auto: .8 }); hud(); }
        else await useMove(f, h, foeMove);
        if (h.shield > 0 && --h.shield === 0) await msg('الحماية خلصت.', { auto: .7 });
      };
      if (heroFirst) { await heroAct(); if (f.hp > 0) await catAssist(); await foeAct(); }
      else { await foeAct(); if (h.hp > 0) { await heroAct(); if (f.hp > 0) await catAssist(); } }
      if (h.hp > 0 && f.hp > 0 && f.dot) await dotTick(f);
      if (h.hp <= 0 && G.catStage() === 2 && !st.catLife) await catLife(h);
      G.state.hp = h.hp;
      if (h.hp <= 0) {
        G.audio.sfx('faint'); act(h, 'down'); look(h, 1.2);
        await msg('{P} مبقاش قادر يكمل...');
        G.audio.jingle('lose');
        return 'lose';
      }
      if (f.hp <= 0) return 'win';
    }
  }
  // ---- spirit friends
  async function callFriend(id) {
    const c = D.calls[id], sp = D.spirits[id], h = st.hero, f = st.foe;
    st.called.add(id);
    await msg(tx`{P} نادى على «${sp.name}»!`, { auto: .5 });
    G.audio.sfx('free');
    st.ally = sp.sprite || id;
    { const p = pos(st.friend); for (let i = 0; i < 24; i++) addP({ x: p.x, y: p.y + 20, r: U.rnd(8, 26), ang: U.rnd(0, 7), spin: U.rnd(8, 13), vy: -40, life: U.rnd(.5, .9), col: U.pick(['#ffe39a', '#fff6d8', '#e8b64c']), size: 1, kind: 'swirl', delay: U.rnd(0, .2) }); }
    st.friend.anim = null; look(st.friend, 1.18);
    await tween(v => st.allyIn = v, 450);
    await msg(tx`«${sp.name}»: «${c.name}»!`, { auto: .5 });
    if (c.pow) {
      const dmg = await strike(h, f, c, st.friend);
      if (c.drain) { const a = Math.min(h.max - h.hp, Math.round(dmg * c.drain)); if (a > 0) { h.hp += a; floatNum(h, a, '#7dffb0'); await drainTo(h, h.hp); } }
    } else if (c.fx === 'heal' || c.fx === 'buff') { act(st.friend, 'hop'); await playFx(c.fx, h, h); }
    else { await castAt(st.friend, f, { pow: 0, type: sp.type }); await playFx(c.fx, st.friend, f); act(f, 'hurt'); }
    look(null);
    if (c.heal) { const a = Math.min(h.max - h.hp, Math.round(h.max * c.heal)); h.hp += a; floatNum(h, a, '#7dffb0'); await drainTo(h, h.hp); await msg(tx`${'{P}'} رجّع صحته!`, { auto: .7 }); }
    if (c.shield) { h.shield = c.shield; await msg('{P} محمي! نص الضرر بس هيوصله.', { auto: .9 }); }
    for (const [stat, d] of c.me || []) await applyStage(h, stat, d, true);
    if (f.hp > 0) {
      if (c.foe) await applyStage(f, c.foe[0], c.foe[1], true);
      if (c.sleep) { f.sleep = f.sp.boss ? 1 : c.sleep; hud(); }
      if (c.dot) { f.dot = { kind: c.dot[0], n: c.dot[1] }; hud(); await msg(tx`«${f.name}» بقى ${D.dots[c.dot[0]].name}!`, { auto: .8 }); }
    }
    await tween(v => st.allyIn = 1 - v, 350);
    st.ally = null;
  }
  async function dotTick(f) {
    const d = D.dots[f.dot.kind], n = Math.max(1, Math.round(f.max * d.frac * (f.sp.boss ? .5 : 1)));
    f.hp = Math.max(0, f.hp - n); act(f, 'hurt'); G.audio.sfx('hit');
    floatNum(f, n, '#c49bff');
    await drainTo(f, f.hp);
    await msg(tx`«${f.name}» ${d.name}.. وصحته بتقل!`, { auto: .7 });
    if (--f.dot.n <= 0) f.dot = null;
    hud();
  }
  // Bastet's form: cats have seven souls, and Meshmesh lends one (once per battle)
  async function catLife(h) {
    st.catLife = true;
    await msg('{P} كان هيقع...', { auto: .8 });
    G.audio.sfx('meow'); act(st.cat, 'hop'); look(h, 1.3); h.anim = null;
    st.flash = { col: '255,225,130', a: .8 }; G.audio.jingle('heal');
    await playFx('heal', h, h);
    h.hp = Math.round(h.max * .35); floatNum(h, h.hp, '#7dffb0');
    await drainTo(h, h.hp);
    look(null);
    await msg('مشمش: لسه بدري! خد روح من السبعة بتوعي.');
  }
  async function catAssist() {
    const help = D.catHelp[G.catStage()];
    if (!G.flag('cat') || Math.random() > help.chance || st.foe.hp <= 0) return;
    const f = st.foe; G.audio.sfx('meow');
    look(f, 1.16); await act(st.cat, 'leap');
    const dmg = Math.max(2, Math.round(f.max * (f.sp.boss ? Math.min(help.dmg, .08) : help.dmg)));
    f.hp = Math.max(0, f.hp - dmg);
    playFx(G.catStage() === 2 ? 'sun' : 'hit', st.hero, f); await hitReact(f);
    floatNum(f, dmg, '#ffb35a');
    look(null); await drainTo(f, f.hp);
    await msg(U.pick([tx`مشمش خربشت «${f.name}»!`, tx`مشمش نطت على «${f.name}» وعضته!`, tx`مشمش عملت «فششش» في وش «${f.name}»!`]), { auto: .8 });
  }
  async function useItem(k) {
    const it = D.items[k], h = st.hero;
    G.state.bag[k]--;
    await msg(tx`{P} استخدم «${it.name}»!`, { auto: .5 });
    act(h, 'hop');
    if (it.heal) { await playFx('heal', h, h); const a = Math.min(h.max - h.hp, it.heal); h.hp += a; floatNum(h, a, '#7dffb0'); await drainTo(h, h.hp); await msg(tx`صحتك رجعت ${U.ar(Math.round(a))}!`, { auto: .7 }); }
    if (it.cure) { h.st.acc = Math.max(0, h.st.acc); h.st.atk = Math.max(0, h.st.atk); h.st.def = Math.max(0, h.st.def); h.st.spd = Math.max(0, h.st.spd); }
    if (it.battle) { await playFx('buff', h, h); await applyStage(h, it.battle.stat, it.battle.st); }
    if (it.repel) { await msg('الخرزة الزرقا لمعت.. بس الروح دي مش خايفة.'); G.state.repel = it.repel; }
  }

  // ---------------------------------------------------------- scene draw
  const scene = {
    update(dt) {
      if (!st) return;
      if (st.freeze > 0) { st.freeze -= dt; return; } // a blow lands: everything holds for an instant
      st.t += dt;
      const c = st.cam, T = st.camT, at = T ? pos(T.o) : { x: G.W / 2 + (calm ? 0 : Math.sin(st.t * .5) * 3), y: (st.vh || G.H) / 2 }, k = 1 - Math.exp(-dt * (T ? 9 : 5));
      c.x += (at.x - c.x) * k; c.y += (at.y - c.y) * k; c.z += ((T ? T.z : 1.03) - c.z) * k;
      if (!T && st.dim) st.dim = Math.max(0, st.dim - dt * 2);
      const f = st.foe, hp = pos(st.hero); // ailments you can see
      if (f && st.showFoe && f.hp > 0 && Math.random() < dt * 5) {
        const p = pos(f);
        if (f.dot) addP({ x: p.x + U.rnd(-20, 20), y: p.y + U.rnd(-5, 24), vy: U.rnd(-32, -16), life: .9, kind: 'star', col: { burn: '#ff8a3a', poison: '#8fe04a', curse: '#c49bff' }[f.dot.kind] });
        if (f.sleep > 0 && Math.random() < .4) addP({ x: p.x + 14, y: p.y - 22, vx: 8, vy: -16, life: 1.4, kind: 'text', txt: 'z', col: '#cfe4ff' });
      }
      if (st.hero.shield > 0 && Math.random() < dt * 8) { const g = U.rnd(0, 6.28); addP({ x: hp.x + Math.cos(g) * 30, y: hp.y + Math.sin(g) * 36, life: .5, kind: 'star', col: '#ffe39a' }); }
      for (const p of st.parts) {
        if (p.delay > 0) { p.delay -= dt; continue; }
        p.t += dt; p.vy += (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      }
      st.parts = st.parts.filter(p => p.t < p.life);
      if (st.shake > 0) st.shake = Math.max(0, st.shake - dt * 20);
      if (st.flash) { st.flash.a -= dt * 2; if (st.flash.a <= 0) st.flash = null; }
    },
    draw(ctx) {
      if (!st) return;
      const W = G.W, H = st.vh = st.vh && st.vhFor === G.H ? st.vh : viewH(), t = st.t;
      st.vhFor = G.H;
      ctx.save();
      if (st.shake) ctx.translate(Math.round(U.rnd(-st.shake, st.shake)), Math.round(U.rnd(-st.shake, st.shake) * .5));
      const zoomed = f => { const z = 1 + (st.cam.z - 1) * f; ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-U.clamp(U.lerp(W / 2, st.cam.x, f), W / 2 / z, W - W / 2 / z), -U.clamp(U.lerp(H / 2, st.cam.y, f), H / 2 / z, H - H / 2 / z)); };
      ctx.save(); zoomed(.45);
      ctx.save(); ctx.imageSmoothingEnabled = true; ctx.drawImage(G.art.battleBg(st.bg, W, H), 0, 0, W, H); ctx.restore();
      // parallax scenery: one constant world clock drives every layer (already moving at open)
      const worldX = (st.w0 + t) * 12;
      if (G.scenery.has(st.bg)) G.scenery.draw(ctx, st.bg, worldX, W, H, Math.floor(H * .52), { t });
      // squint-test dim: the backdrop recedes so the combatants stay the focal point
      { const dg = ctx.createLinearGradient(0, 0, 0, H); dg.addColorStop(0, 'rgba(25,12,40,.06)'); dg.addColorStop(.52, 'rgba(25,12,40,.14)'); dg.addColorStop(.6, 'rgba(25,12,40,0)'); ctx.fillStyle = dg; ctx.fillRect(0, 0, W, H); }
      { const mul = G.life.battleMul(); if (mul) { ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = mul; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; } }
      if (st.dim) { ctx.fillStyle = `rgba(16,6,34,${st.dim})`; ctx.fillRect(0, 0, W, H); }
      ctx.restore();
      if (st.rush && !G.lowFx) { // speed lines while a big move charges
        ctx.save(); ctx.translate(W / 2, H / 2); ctx.fillStyle = 'rgba(255,246,216,.2)';
        for (let i = 0; i < 34; i++) { const g = i / 34 * 6.283 + (Math.floor(t * 18) * 1.7 + i * 2.3) % .16, r0 = Math.min(W, H) * (.42 + ((i * 37 + Math.floor(t * 18) * 13) % 20) / 90), R = Math.hypot(W, H); ctx.beginPath(); ctx.moveTo(Math.cos(g) * r0, Math.sin(g) * r0); ctx.lineTo(Math.cos(g - .014) * R, Math.sin(g - .014) * R); ctx.lineTo(Math.cos(g + .014) * R, Math.sin(g + .014) * R); ctx.fill(); }
        ctx.restore();
      }
      ctx.save(); zoomed(1);
      const k = st.intro;
      const ex = U.lerp(W + 90, W * .70, k), ey = H * FOE_Y;
      const px = U.lerp(-90, W * .27, k), py = H * heroY();
      // platforms: soft drop shadow, shaded disc, rim light, little tufts/stones around the edge
      const pc = PLAT[st.bg] || PLAT.cairo;
      const plat = (x, y, rx, ry) => {
        let g = ctx.createRadialGradient(x, y + ry * .6, 0, x, y + ry * .6, rx * 1.15);
        g.addColorStop(0, 'rgba(20,8,30,.45)'); g.addColorStop(1, 'rgba(20,8,30,0)');
        ctx.save(); ctx.translate(x, y + ry * .6); ctx.scale(1, ry / rx); ctx.translate(-x, -(y + ry * .6)); ctx.fillStyle = g; ctx.fillRect(x - rx * 1.2, y + ry * .6 - rx * 1.2, rx * 2.4, rx * 2.4); ctx.restore();
        ctx.fillStyle = U.shade(pc[0], -.32); ctx.beginPath(); ctx.ellipse(x, y + 2.5, rx, ry, 0, 0, 7); ctx.fill();
        g = ctx.createRadialGradient(x - rx * .3, y - ry * .5, 1, x, y, rx);
        g.addColorStop(0, U.shade(pc[0], .25)); g.addColorStop(.7, pc[0]); g.addColorStop(1, U.shade(pc[0], -.15));
        ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill();
        ctx.strokeStyle = 'rgba(255,250,230,.35)'; ctx.lineWidth = .8; ctx.beginPath(); ctx.ellipse(x, y, rx - 1, ry - .8, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
        ctx.fillStyle = pc[1];
        for (let i = 0; i < 22; i++) { const an = i / 22 * Math.PI * 2 + .2, bx = x + Math.cos(an) * rx * .97, by = y + Math.sin(an) * ry * .97; if (pc[2] === 'grass') { ctx.fillRect(bx - .4, by - 2.5, .8, 2.5); ctx.fillRect(bx + .6, by - 1.8, .7, 1.8); } else ctx.fillRect(bx - .8, by - .6, 1.6 + (i % 3) * .5, 1.2); }
      };
      plat(ex, ey, 48, 11); plat(px, py, 60, 13);
      const sc = H < 170 ? .8 : 1;
      // trainer (front-facing, big)
      if (st.trainer && st.trainerX > 0.01 && st.trainer.look) {
        const img = G.art.person(st.trainer.look, 0, 0, Math.max(1, Math.round(1.5 * G.R * sc)));
        const s = 3 * sc, w = img.lw * s, h = img.lh * s;
        ctx.drawImage(img, ex - w / 2 + (1 - st.trainerX) * (W * .4), ey - h + 8, w, h);
      }
      // foe
      if (st.foe && (st.showFoe || st.foeIn > 0)) {
        const f = st.foe, img = G.art.battler(f.sprite, Math.floor(t * 2) % 2);
        const s = sc * (f.sp.boss && H < 230 ? .82 : 1), w = img.lw * s, h = img.lh * s;
        const bob = Math.sin(t * 2.2) * 2, breath = 1 + Math.sin(t * 2.6) * .018;
        const P = pose(f), a = st.faint > 0 ? 1 - st.faint : 1;
        // aura glow behind the spirit
        const ag = ctx.createRadialGradient(ex, ey - h * .45, 2, ex, ey - h * .45, w * .7);
        ag.addColorStop(0, f.sp.boss ? 'rgba(170,80,255,.35)' : 'rgba(220,200,255,.20)'); ag.addColorStop(1, 'rgba(170,80,255,0)');
        ctx.globalAlpha = a; ctx.fillStyle = ag; ctx.fillRect(ex - w, ey - h * 1.2, w * 2, h * 1.5);
        // landing: ease-in fall that stops dead at contact → squash (1.12 wide × .78 tall, ~.07s) → damped spring
        const el = st.landT != null ? t - st.landT : 9;
        let yOff = 0, lx = 1, ly = 1;
        if (el < .32) { const q = el / .32; yOff = -(1 - q * q) * (ey + 10); }
        else if (el < .39) { lx = 1.12; ly = .78; if (!st.dust) { st.dust = 1; dustBurst(ex, ey + 8, w); } }
        else if (el < 1) { const q = (el - .39) / .6, sp = Math.exp(-q * 5) * Math.cos(q * 9); lx = 1 + .12 * sp; ly = 1 - .22 * sp; }
        const fy = ey + 6 + yOff, cut = st.faint > 0 ? Math.max(0, st.faint * 1.25 - .25) : 0; // freed: turns to light, then melts away from the top down
        ctx.save(); ctx.translate(ex + P.x, fy + P.y); ctx.translate(0, -h * .4); ctx.rotate(P.r); ctx.translate(0, h * .4);
        ctx.scale(lx * P.sx * P.k / breath, ly * P.sy * P.k * breath);
        const part = (im, al) => { if (al <= 0 || cut >= 1) return; ctx.globalAlpha = al; const c0 = Math.floor(im.height * cut); ctx.drawImage(im, 0, c0, im.width, im.height - c0, -w / 2, -h + bob + h * cut, w, h * (1 - cut)); };
        part(img, 1);
        part(whiteSil(img), Math.max(el < .5 ? .7 * (1 - el / .5) : 0, P.white, Math.min(1, st.faint * 4)));
        ctx.restore();
        ctx.globalAlpha = 1;
        if (cut > 0 && cut < 1) for (let i = 0; i < 3; i++) addP({ x: ex + U.rnd(-.3, .3) * w, y: fy - h * (1 - cut) + U.rnd(-3, 3), vx: U.rnd(-14, 14), vy: U.rnd(-70, -25), life: U.rnd(.6, 1.2), kind: Math.random() < .15 ? 'glyph' : 'star', n: U.irnd(0, 7), col: U.pick(['#ffe39a', '#fff6d8', '#ffd35a']) });
      }
      // spirit friend: rises beside the hero, half-transparent and gold-lit
      if (st.ally && st.allyIn > 0.01) {
        const img = G.art.battler(st.ally, Math.floor(t * 2) % 2), s = .8 * sc, w = img.lw * s, h = img.lh * s;
        const ax = W * .47, ay = py - 13 + (1 - st.allyIn) * 24 + Math.sin(t * 3) * 1.5;
        const g = ctx.createRadialGradient(ax, ay - h * .5, 2, ax, ay - h * .5, w * .8);
        g.addColorStop(0, 'rgba(255,225,140,.55)'); g.addColorStop(1, 'rgba(255,225,140,0)');
        ctx.globalAlpha = st.allyIn; ctx.fillStyle = g; ctx.fillRect(ax - w, ay - h * 1.4, w * 2, h * 1.8);
        const P = pose(st.friend); ctx.save(); ctx.translate(ax + P.x, ay + P.y); ctx.rotate(P.r); ctx.scale(-P.sx * P.k, P.sy * P.k); // mirrored: it faces the foe
        ctx.globalAlpha = st.allyIn * .95; ctx.drawImage(img, -w / 2, -h, w, h); if (P.white) { ctx.globalAlpha = P.white; ctx.drawImage(whiteSil(img), -w / 2, -h, w, h); } ctx.restore(); ctx.globalAlpha = 1;
      }
      // hero (back view)
      {
        const P = pose(st.hero), img = G.art.person(G.heroLook(), 1, P.fr, Math.max(1, Math.round(1.5 * G.R * sc)));
        const s = 3 * sc, w = img.lw * s, h = img.lh * s;
        const br = 1 + Math.sin(t * 2.1) * .012;
        ctx.save(); ctx.translate(px + P.x, py + h * .22 + P.y); ctx.rotate(P.r); ctx.scale(P.sx / br, P.sy * br);
        ctx.drawImage(img, -w / 2, -h, w, h);
        if (P.white) { ctx.globalAlpha = P.white; ctx.drawImage(whiteSil(img), -w / 2, -h, w, h); }
        ctx.restore();
        if (st.hero.shield > 0) { const g = ctx.createRadialGradient(px, py - h * .28, 18, px, py - h * .28, 44); g.addColorStop(0, 'rgba(255,227,154,0)'); g.addColorStop(.85, `rgba(255,227,154,${.22 + Math.sin(t * 4) * .06})`); g.addColorStop(1, 'rgba(255,227,154,0)'); ctx.fillStyle = g; ctx.fillRect(px - 44, py - h * .28 - 44, 88, 88); }
        if (G.flag('cat')) {
          const ci = G.art.cat(1, Math.floor(t * 1.4) % 4 === 0 ? 1 : 0, G.catLook(), Math.max(1, Math.round((G.catStage() === 2 ? 1.35 : 1.1) * G.R * sc))), cs = (G.catStage() === 2 ? 2.7 : 2.2) * sc;
          const C = pose(st.cat), jy = 0;
          ctx.save(); { const cx = px + w * .45 + ci.lw * cs / 2, cy = py + 10; ctx.translate(cx + C.x, cy + C.y); ctx.rotate(C.r); ctx.scale(C.sx * C.k, C.sy * C.k); ctx.translate(-cx, -cy); }
          if (G.catStage() === 2) {
            const gx = px + w * .45 + ci.lw * cs / 2, gy = py - ci.lh * cs * .45 + 10 + jy, r = ci.lw * cs * .8, g = ctx.createRadialGradient(gx, gy, 2, gx, gy, r);
            g.addColorStop(0, `rgba(255,214,110,${.55 + Math.sin(t * 2.4) * .1})`); g.addColorStop(1, 'rgba(255,214,110,0)');
            ctx.fillStyle = g; ctx.fillRect(gx - r, gy - r, r * 2, r * 2);
          }
          ctx.drawImage(ci, px + w * .45, py - ci.lh * cs + 10 + jy, ci.lw * cs, ci.lh * cs);
          ctx.restore();
        }
      }
      // code light grade: warm pool on the combatants + vignette (keeps the playfield the focal point)
      ctx.save(); ctx.globalCompositeOperation = 'soft-light';
      for (const [lx2, ly2, r2] of [[ex, ey - 25, 80], [px, py - 30, 95]]) { const g = ctx.createRadialGradient(lx2, ly2, 0, lx2, ly2, r2); g.addColorStop(0, 'rgba(255,240,205,.55)'); g.addColorStop(1, 'rgba(255,240,205,0)'); ctx.fillStyle = g; ctx.fillRect(lx2 - r2, ly2 - r2, r2 * 2, r2 * 2); }
      ctx.restore();
      const vg = ctx.createRadialGradient(W / 2, H * .5, Math.min(W, H) * .35, W / 2, H * .5, Math.hypot(W, H) * .6);
      vg.addColorStop(0, 'rgba(10,4,20,0)'); vg.addColorStop(1, 'rgba(10,4,20,.32)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
      // particles
      for (const p of st.parts) {
        if (p.delay > 0 || p.kind === 'ring') continue;
        const q = p.t / p.life, a = 1 - q;
        ctx.globalAlpha = Math.max(0, a); ctx.fillStyle = p.col;
        if (p.kind === 'ray') { ctx.fillRect(Math.round(p.x), Math.round(p.y), 3, 3); ctx.globalAlpha *= .4; ctx.fillRect(Math.round(p.x - p.vx * .03), Math.round(p.y - p.vy * .03), 3, 3); }
        else if (p.kind === 'spark') { ctx.strokeStyle = p.col; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * .06, p.y - p.vy * .06); ctx.stroke(); }
        else if (p.kind === 'orb') { ctx.globalAlpha = 1; for (let i = 5; i >= 0; i--) { const k = Math.max(0, q - i * .07), x = U.lerp(p.x, p.tx, k), y = U.lerp(p.y, p.ty, k) - Math.sin(k * Math.PI) * 14; ctx.globalAlpha = 1 - i * .17; ctx.fillStyle = i ? p.col : '#fffdf0'; ctx.beginPath(); ctx.arc(x, y, p.size * (i ? .75 - i * .1 : .6), 0, 7); ctx.fill(); } }
        else if (p.kind === 'disc') { const k = Math.min(1, q * 1.15), y = U.lerp(p.y, p.ty, k * k), g = ctx.createRadialGradient(p.x, y, 2, p.x, y, p.size * 2); g.addColorStop(0, '#fffbe0'); g.addColorStop(.35, '#ffe07a'); g.addColorStop(.5, 'rgba(255,170,50,.8)'); g.addColorStop(1, 'rgba(255,150,40,0)'); ctx.globalAlpha = q < .85 ? 1 : (1 - q) / .15; ctx.fillStyle = g; ctx.fillRect(p.x - p.size * 2, y - p.size * 2, p.size * 4, p.size * 4); }
        else if (p.kind === 'arc') { const kk = Math.min(1, q * 1.4); const x = U.lerp(p.x, p.tx, kk), y = U.lerp(p.y, p.ty, kk) - Math.sin(kk * Math.PI) * p.h; ctx.fillRect(Math.round(x), Math.round(y), p.size, p.size); }
        else if (p.kind === 'swirl') { const ang = p.ang + p.t * p.spin, rr = p.r * (1 - q * .3); ctx.fillRect(Math.round(p.x + Math.cos(ang) * rr), Math.round(p.y + Math.sin(ang) * rr * .5), p.size + 1, p.size); }
        else if (p.kind === 'tendril') { ctx.strokeStyle = p.col; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(p.x, p.y); const L = p.len * Math.min(1, q * 2); for (let i = 1; i <= 6; i++) { const kk = i / 6; ctx.lineTo(p.x + Math.cos(p.ang) * L * kk + Math.sin(kk * 8 + t * 6) * 4, p.y + Math.sin(p.ang) * L * kk); } ctx.stroke(); }
        else if (p.kind === 'text' || p.kind === 'num') { const pop = p.kind === 'num' ? p.size * (q < .12 ? .6 + q * 6.6 : Math.max(1, 1.4 - (q - .12) * 4)) : 10; if (p.kind === 'num') ctx.globalAlpha = Math.min(1, (1 - q) * 3); ctx.font = `800 ${pop}px Cairo, sans-serif`; ctx.textAlign = 'center'; ctx.fillStyle = '#1b1028'; const tt = G.tr(p.txt); ctx.fillText(tt, Math.round(p.x) + 1, Math.round(p.y) + 1); ctx.fillStyle = p.col; ctx.fillText(tt, Math.round(p.x), Math.round(p.y)); }
        else if (p.kind === 'star') { const x = Math.round(p.x), y = Math.round(p.y); ctx.fillRect(x, y - 1, 1, 3); ctx.fillRect(x - 1, y, 3, 1); }
        else if (p.kind === 'arrow') { const x = Math.round(p.x), y = Math.round(p.y); ctx.fillRect(x, y, 2, 6); if (p.up) { ctx.fillRect(x - 2, y + 1, 6, 1); ctx.fillRect(x - 1, y, 4, 1); } else { ctx.fillRect(x - 2, y + 4, 6, 1); ctx.fillRect(x - 1, y + 5, 4, 1); } }
        else if (p.kind === 'slash') { ctx.fillRect(Math.round(p.x), Math.round(p.y + q * 30), 2, 14); ctx.fillRect(Math.round(p.x + 2), Math.round(p.y + q * 30 + 4), 1, 10); }
        else if (p.kind === 'glyph') { G.art.glyph(ctx, Math.round(p.x), Math.round(p.y), p.n, p.col); }
        else ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'lighter';
      for (const p of st.parts) {
        if (p.delay > 0) continue;
        const q = p.t / p.life;
        if (p.kind === 'ring') { ctx.strokeStyle = `rgba(255,240,210,${(1 - q) * .8})`; ctx.lineWidth = 2 * (1 - q) + .5; ctx.beginPath(); ctx.ellipse(p.x, p.y, 6 + q * 34, (6 + q * 34) * .6, 0, 0, 7); ctx.stroke(); continue; }
        if (!['ray', 'arc', 'star', 'swirl', 'arrow', 'orb'].includes(p.kind) && !(p.kind === undefined && p.glow)) continue;
        let x = p.x, y = p.y;
        if (p.kind === 'arc') { const kk = Math.min(1, q * 1.4); x = U.lerp(p.x, p.tx, kk); y = U.lerp(p.y, p.ty, kk) - Math.sin(kk * Math.PI) * p.h; }
        if (p.kind === 'orb') { x = U.lerp(p.x, p.tx, q); y = U.lerp(p.y, p.ty, q) - Math.sin(q * Math.PI) * 14; }
        if (p.kind === 'swirl') { const ang = p.ang + p.t * p.spin, rr = p.r * (1 - q * .3); x = p.x + Math.cos(ang) * rr; y = p.y + Math.sin(ang) * rr * .5; }
        const rgb = U.hex2rgb(p.col.startsWith('#') ? p.col : '#ffffff').join(','), r = p.kind === 'swirl' ? 3 : p.kind === 'orb' ? p.size * 3 : 5;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${(1 - q) * .55})`); g.addColorStop(1, `rgba(${rgb},0)`);
        ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.restore();
      if (st.dark) { ctx.fillStyle = `rgba(20,0,40,${st.dark})`; ctx.fillRect(0, 0, W, H); }
      if (st.flash) { ctx.fillStyle = `rgba(${st.flash.col},${Math.max(0, st.flash.a)})`; ctx.fillRect(0, 0, W, H); }
      ctx.restore();
    },
  };
  B.scene = scene;
  // platform colours per battleground: [top, detail, style]
  const PLAT = {
    cairo: ['#b8a68e', '#7a6a58', 'stone'], giza: ['#e8c084', '#b08048', 'stone'], tomb: ['#7a6450', '#3e3024', 'stone'],
    alex: ['#f4e2b8', '#c8a870', 'stone'], siwa: ['#e8bc7e', '#8aa04a', 'grass'], luxor: ['#dcc093', '#9a7a4e', 'stone'],
    aswan: ['#8fc46a', '#3f7a2e', 'grass'], sinai: ['#cf926e', '#8a4e34', 'stone'], capital: ['#b8bcc8', '#5a6070', 'stone'], eclipse: ['#4a3a6a', '#2a1a40', 'stone'],
  };
  const whiteCache = new WeakMap();
  function dustBurst(x, y, w) { // anchored slightly below the contact seam, fanning upward
    for (let i = 0; i < 16; i++) { const a = Math.PI * (1 + i / 15); addP({ x: x + Math.cos(a) * w * .25, y: y + 2, vx: Math.cos(a) * U.rnd(30, 70), vy: Math.sin(a) * U.rnd(20, 45), g: 60, life: .55, size: U.pick([2, 3]), col: U.pick(['#efe2c4', '#d9c8a4', '#fff6e0']) }); }
    st.shake = Math.max(st.shake, 2);
  }
  function whiteSil(src) {
    let c = whiteCache.get(src); if (c) return c;
    const [cv, x] = U.canvas(src.width, src.height); x.drawImage(src, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height);
    whiteCache.set(src, cv); return cv;
  }
})();
