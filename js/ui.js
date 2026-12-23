'use strict';
// ============================================================
//  UI — DOM overlay widgets driven by G.input each frame
// ============================================================
(function () {
  const root = G.uiRoot;
  const I = G.input;
  const stack = [];
  const UI = G.ui = {};
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
  const esc = s => String(G.tr(s)).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const fill = t => String(G.tr(t)).replace(/\{P\}/g, G.state ? G.state.name : '');
  UI.active = () => stack.length > 0;
  UI.top = () => stack[stack.length - 1];
  UI.update = function (dt) { const w = stack[stack.length - 1]; if (w) w.update(dt); };
  function push(w) { w.born = performance.now(); stack.push(w); if (w.el && !w.el.parentNode) root.appendChild(w.el); return w; }
  function pop(w) { const i = stack.indexOf(w); if (i >= 0) stack.splice(i, 1); }
  UI.push = push; UI.pop = pop;
  // a tap counts only on the top widget, and not in the instant it appears (so tapping through talk never picks by accident)
  const live = UI.live = w => stack[stack.length - 1] === w && performance.now() - w.born > 220;
  // from item `sel`, the nearest item in direction `d` as drawn on screen (works for any grid, in both reading directions)
  UI.near = function (rows, sel, d) {
    const c = rows.map(r => { const b = r.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; });
    const [x, y] = c[sel], h = d === 'left' || d === 'right', sg = d === 'left' || d === 'up' ? -1 : 1;
    let best = sel, bd = Infinity;
    c.forEach(([cx, cy], k) => { const along = (h ? cx - x : cy - y) * sg, off = Math.abs(h ? cy - y : cx - x); if (k === sel || along < 6 || (h && off > along)) return; const v = along + off * .4; if (v < bd) { bd = v; best = k; } });
    return best;
  };
  UI.gridKey = function (rows, sel) { for (const d of ['up', 'down', 'left', 'right']) if (I.repeat(d)) { const n = UI.near(rows, sel, d); if (n !== sel) G.audio.sfx('move'); return n; } return sel; };
  // round ✕ in the corner of a panel: does the same as the back button
  const closer = UI.closer = function (box, fn) { const x = el('button', 'x click', '✕'); x.setAttribute('aria-label', G.tr('رجوع')); x.addEventListener('click', e => { e.stopPropagation(); G.audio.sfx('back'); fn(); }); box.appendChild(x); return x; };
  // a page you only read: any tap, A or B closes it
  function readPage(s, res, delay = 0) {
    s.classList.add('click');
    const done = () => { if (stack[stack.length - 1] !== w) return; G.audio.sfx('back'); pop(w); s.remove(); res(); };
    let t = 0;
    const w = { update(dt) { t += dt; if (t > delay && (I.pressed('a') || I.pressed('b'))) done(); }, onTap() { if (live(w)) done(); } };
    s.addEventListener('click', () => { if (live(w)) done(); });
    if (s.classList.contains('sheet')) closer(s, done);
    push(w);
  }
  UI.clearAll = function () { while (stack.length) { const w = stack.pop(); if (w.el) w.el.remove(); } };

  // ---------------------------------------------------------- dialog
  let dlgEl = null, dlgTimer = null;
  // speaker → look, for dialog portraits
  const SPEAKERS = {
    'جدو': 'jiddo', 'د. ليلى': 'laila', 'كمال الضبع': 'kamal', 'عزّام': 'azzam', 'عزّام الشرقاوي': 'azzam', 'هيباتيا': 'hypatia',
    'الشيخ سالم': 'bedouin', 'الحاجة فاطمة': 'nubianW', 'المعلم': 'cafe', 'الحاج': 'siwan', 'الشيخ أمين': 'siwan', 'عم سيد': 'tarboush',
    'حمادة': 'kid', 'سايحة': 'tourist', 'سايح': 'tourist2', 'تابع الكسوف': 'cult', 'تابعة الكسوف': 'cult2', 'نخبة الكسوف': 'cult',
    'عم حسنين': 'vendor', 'أسطى رمضان': 'driver', 'السواق': 'driver', 'البياع': 'vendor', 'الريس عبده': 'saidi', 'الريس': 'nubianM',
    'الأب يوحنا': 'monk', 'كابتن شريف': 'diver', 'عم جمعة': 'saidi', 'المرشد': 'guide', 'عسكري': 'police', 'عسكري السياحة': 'police',
    'أم حمادة': 'umm', 'سلمى': 'kid2', 'عم محمود الصياد': 'fisher', 'حرامي آثار': 'robber', 'كابتن البلالين': 'guide', 'موظفة المتحف': 'laila',
    'طنط سعاد': 'umm2', 'بتاع الدرة': 'vendor', 'أحمد': 'kid', 'ست سيوية': 'siwanW', 'بياع البلح': 'kid', 'عم الطيب': 'saidi2', 'ماجد': 'kid', 'عم إدريس': 'nubianM',
    'سليمان': 'kid', 'واحد طالع الجبل': 'tourist2', 'موظف': 'suit', 'أمن': 'police', 'ليلى الصغيرة': 'kid2', 'بتاع البردي': 'kid',
  };
  const catURL = {};
  function portraitFor(who, mood, talk) {
    if (!who) return null;
    if (who === 'مشمش') { const cs = G.catStage(); if (!catURL[cs]) { const s = G.art.cat(0, 0, G.catLook()); const [c, x] = U.canvas(96, 96); x.drawImage(s, 1, 2, 32, 30, 0, 6, 96, 90); catURL[cs] = c.toDataURL(); } return catURL[cs]; }
    let look = null;
    if (who === 'سُهى') look = G.flag('sohaTurn') ? G.L.sohaGood : G.L.soha;
    else if (SPEAKERS[who]) look = G.L[SPEAKERS[who]];
    else if (UI.ctxLook) look = UI.ctxLook;
    return look ? G.art.portrait(look, mood, talk) : null;
  }
  UI.say = function (who, text) {
    const rawWho = who || '', mood = G.art.moodOf(rawWho, text); text = fill(text); who = fill(rawWho);
    return new Promise(res => {
      clearTimeout(dlgTimer);
      if (!dlgEl || !dlgEl.isConnected) { dlgEl = el('div', 'frame', '<div class="who"></div><div class="txt"></div><div class="more" hidden>▼</div>'); dlgEl.id = 'dialog'; root.appendChild(dlgEl); }
      const whoEl = dlgEl.querySelector('.who'), txt = dlgEl.querySelector('.txt'), more = dlgEl.querySelector('.more');
      whoEl.textContent = who; whoEl.hidden = !who;
      let pe = dlgEl.querySelector('.portrait');
      const purl = portraitFor(rawWho, mood), open = purl && portraitFor(rawWho, mood, true); // lips move while the words appear
      const HALO = ', radial-gradient(circle at 50% 38%, #fff3c4 0, #e8b64c 46%, #7a4a12 100%)';
      const lips = u => { if (pe && pe.dataset.lips !== u) { pe.dataset.lips = u; pe.style.backgroundImage = `url(${u})` + HALO; } };
      if (purl) { if (!pe) { pe = el('div', 'portrait'); dlgEl.appendChild(pe); } const fresh = pe.dataset.who !== rawWho; pe.dataset.who = rawWho; lips(purl); if (fresh) { pe.classList.remove('in'); void pe.offsetWidth; pe.classList.add('in'); } }
      else if (pe) { pe.remove(); pe = null; }
      txt.textContent = ''; more.hidden = true;
      let i = 0, done = false, n = 0;
      const chars = [...text];
      const w = {
        update(dt) {
          if (!done) {
            const fast = I.pressed('a') || I.pressed('b');
            i += fast ? 9999 : dt * 55;
            const k = Math.min(chars.length, Math.floor(i));
            if (k > n) { if (Math.floor(k / 3) !== Math.floor(n / 3)) G.audio.sfx('blip'); n = k; txt.textContent = chars.slice(0, k).join(''); if (purl && open !== purl) lips(Math.floor(i / 6) % 2 ? purl : open); }
            if (k >= chars.length) { done = true; more.hidden = false; if (purl) lips(purl); }
          } else if (I.pressed('a') || I.pressed('b')) {
            G.audio.sfx('move');
            pop(w);
            dlgTimer = setTimeout(() => { if (dlgEl && !stack.some(s => s.isDlg)) { dlgEl.remove(); dlgEl = null; } }, 40);
            res();
          }
        }, isDlg: true,
      };
      push(w);
    });
  };

  // ---------------------------------------------------------- choice list
  function listWidget(box, items, opts = {}) {
    // items: [{label, off, html}] ; returns promise index (-1 cancel)
    return new Promise(res => {
      let sel = opts.start || 0;
      const rows = items.map((it, k) => { const r = el('div', 'opt' + (it.off ? ' off' : '') + (it.cls ? ' ' + it.cls : ''), (it.html ? G.tr(it.html) : esc(it.label))); box.appendChild(r); return r; });
      const paint = () => { rows.forEach((r, k) => r.classList.toggle('sel', k === sel)); if (opts.onMove) opts.onMove(sel); };
      paint();
      const w = {
        el: opts.own ? box : null,
        update() {
          if (opts.grid) { const n = UI.gridKey(rows, sel); if (n !== sel) { sel = n; paint(); } }
          else if (I.repeat('down')) { sel = (sel + 1) % items.length; G.audio.sfx('move'); paint(); }
          else if (I.repeat('up')) { sel = (sel - 1 + items.length) % items.length; G.audio.sfx('move'); paint(); }
          if (I.pressed('a')) pick(sel);
          else if (I.pressed('b')) back();
        },
        onTap() { if (live(w)) back(); }, // tapping outside the menu closes it
      };
      const pick = k => { if (items[k].off) { G.audio.sfx('bump'); return; } G.audio.sfx('select'); pop(w); res(k); };
      const back = () => { if (opts.cancel === false) return; G.audio.sfx('back'); pop(w); res(-1); };
      push(w);
      (opts.panel || box).classList.add('click');
      rows.forEach((r, k) => { r.classList.add('click'); r.addEventListener('click', () => { if (!live(w)) return; sel = k; paint(); pick(k); }); });
      if (opts.panel) closer(opts.panel, () => { if (stack[stack.length - 1] === w) { pop(w); res(-1); } });
    });
  }
  UI.choose = async function (opts, o = {}) {
    const box = el('div', 'frame menu'); box.id = 'choice';
    box.classList.toggle('talk', !!(dlgEl && dlgEl.isConnected));
    if (o.title) box.appendChild(el('div', 'title-sm', esc(fill(o.title))));
    root.appendChild(box);
    const r = await listWidget(box, opts.map(l => ({ label: fill(l) })), { cancel: o.cancel });
    box.remove();
    return typeof r === 'number' ? r : -1;
  };

  // ---------------------------------------------------------- banner & toast
  UI.banner = function (n, s) {
    const old = document.getElementById('banner'); if (old) old.remove();
    const b = el('div', '', `<div class="n">${esc(n)}</div><div class="s">${esc(s || '')}</div>`); b.id = 'banner';
    root.appendChild(b); setTimeout(() => b.remove(), 3500);
  };
  UI.toast = function (t) {
    const old = document.getElementById('toast'); if (old) old.remove();
    const b = el('div', '', esc(t)); b.id = 'toast'; root.appendChild(b); setTimeout(() => b.remove(), 2500);
  };

  // ---------------------------------------------------------- generic sheet with list + detail
  function sheet(title, hint) {
    const s = el('div', 'frame sheet click', `<h2>${G.tr(title)}</h2><div class="cols"><div class="list menu"></div><div class="side"><div class="detail"></div><button class="act click" hidden></button></div></div><div class="hint">${G.tr(hint || '')}</div>`);
    root.appendChild(s);
    return { s, list: s.querySelector('.list'), detail: s.querySelector('.detail'), act: s.querySelector('.act'), close: () => s.remove() };
  }
  // opts.act(item, i) → label of the action button (falsy: nothing to do with this item)
  // opts.tabs [labels], opts.tab: tabs over the list; ◀ ▶ or a tap switches → resolves 'tab'
  async function scrollList(sh, items, render, opts = {}) {
    let sel = opts.start || 0;
    return new Promise(res => {
      const rows = items.map((it, k) => { const r = el('div', 'opt click' + (it.off ? ' off' : ''), it.html ? G.tr(it.html) : esc(it.label)); r.addEventListener('click', () => { if (!live(w)) return; if (sel !== k) { sel = k; G.audio.sfx('move'); draw(); } }); sh.list.appendChild(r); return r; });
      let idle = 0; // text longer than the panel drifts up by itself after a pause (until someone scrolls it)
      const draw = () => {
        rows.forEach((r, k) => r.classList.toggle('sel', k === sel));
        const r = rows[sel], L = sh.list; // keep the selection in view with a line to spare
        if (r) { const top = r.offsetTop - L.offsetTop, h = r.offsetHeight; if (top - h < L.scrollTop) L.scrollTop = top - h; else if (top + h * 2 > L.scrollTop + L.clientHeight) L.scrollTop = top + h * 2 - L.clientHeight; }
        render(items[sel] || null, sel);
        const label = items.length && opts.act ? opts.act(items[sel], sel) : '';
        sh.act.hidden = !label; sh.act.innerHTML = label ? esc(label) : '';
        sh.detail.scrollTop = 0; idle = 0;
      };
      const end = (v, snd) => { if (stack[stack.length - 1] !== w) return; G.audio.sfx(snd); pop(w); res(v); };
      const w = {
        update(dt) {
          idle += dt; if (idle > 3) sh.detail.scrollTop = (idle - 3) * 14;
          if (opts.tabs && (I.pressed('left') || I.pressed('right'))) { end('tab', 'move'); return; }
          if (I.pressed('b')) { end(-1, 'back'); return; }
          if (!items.length) { if (I.pressed('a')) end(-1, 'back'); return; }
          if (I.repeat('down')) { sel = (sel + 1) % items.length; G.audio.sfx('move'); draw(); }
          else if (I.repeat('up')) { sel = (sel - 1 + items.length) % items.length; G.audio.sfx('move'); draw(); }
          else if (I.pressed('a') && opts.act) end(sel, 'select');
        },
        onTap() { if (live(w)) end(-1, 'back'); },
      };
      sh.detail.addEventListener('pointerdown', () => { idle = -1e9; });
      sh.act.addEventListener('click', () => { if (live(w)) end(sel, 'select'); });
      closer(sh.s, () => { if (stack[stack.length - 1] === w) { pop(w); res(-1); } });
      if (opts.tabs) {
        const bar = el('div', 'tabs');
        opts.tabs.forEach((t, k) => { const b = el('button', 'click' + (k === opts.tab ? ' on' : ''), esc(t)); b.addEventListener('click', () => { if (k !== opts.tab && live(w)) end('tab', 'move'); }); bar.appendChild(b); });
        sh.s.querySelector('h2').after(bar);
      }
      push(w); draw();
    });
  }

  // ---------------------------------------------------------- pause menu
  UI.pause = async function () {
    let start = 0;
    while (true) {
      const st = G.state, mx = G.data.stats(st.lvl).hp, k = U.clamp(st.hp / mx, 0, 1);
      const box = el('div', 'frame'); box.id = 'pause';
      box.innerHTML = `<div class="me"><i class="face" style="background-image:url(${G.art.portrait(G.heroLook())})"></i><div class="who"><b>${esc(st.name)}</b><span>${tx`مستوى ${U.ar(st.lvl)}`} · ${tx`${U.ar(st.money)} جنيه`}${G.life.sky(G.world.m && G.world.m.def) ? ' · ' + esc(G.life.label()) : ''}</span><div class="bar"><i class="${k < .2 ? 'low' : k < .5 ? 'mid' : ''}" style="width:${k * 100}%"></i></div></div></div><div class="tiles menu"></div><div id="goal"><b>🎯 ${esc('هدفك دلوقتي')}:</b> ${esc(G.goal())}</div>`;
      root.appendChild(box);
      const tile = (icon, label, sub, cls) => ({ html: `<i>${icon}</i><span>${esc(label)}</span>${sub ? `<small>${esc(sub)}</small>` : ''}`, cls });
      const on = v => v ? 'شغال' : 'مقفول';
      const items = [
        tile('📖', 'دفتر الحكايات'), tile('🎒', 'الشنطة'), tile('🏅', 'الأختام'),
        tile('🧑', 'بطاقتك'), tile('💾', 'احفظ'), tile('📱', 'كود الحفظ'),
        tile(G.settings.sound ? '🔊' : '🔇', 'الصوت', on(G.settings.sound), 'set'), tile('🌐', G.isEn() ? 'Language' : 'اللغة', G.isEn() ? 'English' : 'العربية', 'set'), tile('✨', 'الرسومات', G.settings.lite ? 'خفيفة' : 'كاملة', 'set'),
      ];
      const r = await listWidget(box.querySelector('.tiles'), items, { start, grid: true, panel: box });
      box.remove();
      if (r < 0) return;
      start = r;
      if (r === 0) await UI.book();
      if (r === 1) await UI.bag(false);
      if (r === 2) await UI.seals();
      if (r === 3) await UI.hero();
      if (r === 4) { G.save(); G.audio.sfx('select'); UI.toast('💾  اتحفظت!'); }
      if (r === 5) await UI.saveCode();
      if (r === 6) G.audio.setOn(!G.settings.sound);
      if (r === 7) G.setLang(G.isEn() ? 'ar' : 'en');
      if (r === 8) { G.settings.lite = !G.settings.lite; G.saveSettings(); G.setQuality(G.settings.lite ? 0 : 2); }
    }
  };

  // ---------------------------------------------------------- save code: copy out / paste in
  function codeBox(title, text, o) {
    return new Promise(res => {
      const s = el('div', 'frame sheet click codebox', `<h2>${esc(title)}</h2><p>${esc(text)}</p>`);
      const ta = el('textarea'); ta.dir = 'ltr'; ta.spellcheck = false; ta.setAttribute('autocapitalize', 'off'); ta.setAttribute('aria-label', G.tr(title));
      if (o.value) { ta.value = o.value; ta.readOnly = true; }
      const note = el('div', 'note'); note.setAttribute('aria-live', 'polite');
      const row = el('div', 'btns'), ok = el('button', '', esc(o.ok)), no = el('button', 'alt', esc('رجوع'));
      row.append(ok, no); s.append(ta, note, row); root.appendChild(s);
      const say = t => { note.textContent = G.tr(t); };
      const close = v => { pop(w); ta.blur(); s.remove(); res(v); };
      const go = () => o.onOk(ta, say, close);
      ok.addEventListener('click', go); no.addEventListener('click', () => { G.audio.sfx('back'); close(null); });
      const w = { update() { if (I.pressed('a')) go(); else if (I.pressed('b')) { G.audio.sfx('back'); close(null); } } };
      push(w);
    });
  }
  UI.saveCode = function () {
    G.save();
    return codeBox('📱 كود الحفظ', 'الكود ده فيه لعبتك كلها. انسخه وابعته لنفسك، وعلى الموبايل التاني اختار «عندي كود حفظ» من أول شاشة.', {
      value: G.saveCode.make(), ok: 'انسخ الكود',
      async onOk(ta, say) {
        let done = false;
        try { await navigator.clipboard.writeText(ta.value); done = true; } catch (e) { }
        if (!done) { ta.focus(); ta.select(); try { done = document.execCommand('copy'); } catch (e) { } if (done) ta.blur(); }
        G.audio.sfx(done ? 'select' : 'bump');
        say(done ? 'اتنسخ! ابعته لنفسك في رسالة.' : 'النسخ مانفعش هنا. حدد الكود وانسخه بإيدك.');
      },
    });
  };
  // resolves to a clean game state, or null
  UI.enterCode = function () {
    return codeBox('📱 عندي كود حفظ', 'الزق الكود هنا.', {
      ok: 'كمّل من الكود',
      onOk(ta, say, close) {
        const st = G.saveCode.read(ta.value);
        if (!st) { G.audio.sfx('bump'); say(ta.value.trim() ? 'الكود ده مش كامل. انسخه تاني كله من أوله لآخره.' : 'الزق الكود الأول.'); return; }
        G.audio.sfx('select'); close(st);
      },
    });
  };

  // ---------------------------------------------------------- bag
  UI.bag = async function (inBattle) {
    while (true) {
      const keys = Object.keys(G.state.bag).filter(k => G.state.bag[k] > 0 && G.data.items[k]);
      const sh = sheet('🎒 الشنطة', tx`صحتك: ${U.ar(Math.ceil(G.state.hp))} / ${U.ar(G.data.stats(G.state.lvl).hp)} · أ: استخدم · ب: رجوع`);
      const items = keys.map(k => ({ k, html: `<img src="${G.art.iconURL(G.data.items[k].icon)}" width="18" style="image-rendering:pixelated;vertical-align:middle;margin-left:.4em">${esc(G.data.items[k].name)} <small>× ${U.ar(G.state.bag[k])}</small>` }));
      const r = await scrollList(sh, items, it => { sh.detail.innerHTML = it ? `<h3>${esc(G.data.items[it.k].name)}</h3>${esc(G.data.items[it.k].desc)}` : G.tr('<h3>الشنطة فاضية</h3>اشتري أكل من أي كشك أو عربية فول.'); }, { act: () => 'استخدم' });
      sh.close();
      if (r < 0 || r === undefined) return null;
      const k = keys[r], it = G.data.items[k];
      if (inBattle) return k;
      if (it.heal) {
        const mx = G.data.stats(G.state.lvl).hp;
        if (G.state.hp >= mx) { await UI.say('', 'صحتك كاملة أصلاً!'); continue; }
        G.state.hp = Math.min(mx, G.state.hp + it.heal); G.state.bag[k]--; G.audio.sfx('heal');
        await UI.say('', tx`${G.state.name} أكل ${it.name}. صحتك بقت ${U.ar(Math.ceil(G.state.hp))}.`);
      } else if (it.repel) {
        G.state.repel = it.repel; G.state.bag[k]--; G.audio.sfx('buff');
        await UI.say('', 'علّقت الخرزة الزرقا.. الأرواح الضعيفة مش هتقرّب.');
      } else await UI.say('', 'ده بيتستخدم في الخناقة بس.');
    }
  };

  // ---------------------------------------------------------- book (bestiary + lore)
  UI.book = async function () {
    let tab = 0, start = 0;
    while (true) {
      const D = G.data;
      let items, render;
      if (tab === 0) {
        const ids = Object.keys(D.spirits).filter(k => k !== 'apophis' || G.state.book[k]);
        const seen = ids.filter(k => G.state.book[k]).length;
        var sh = sheet(tx`📖 دفتر الحكايات — <span style="color:var(--faience)">الأرواح</span> <small style="font-size:.6em;color:var(--dim)">(${U.ar(seen)}/${U.ar(ids.length)})</small>`, tx`أ: خده معاك أو سيبه (${U.ar(G.state.friends.length)}/${U.ar(3)}) · ◀ ▶ المعالم · ب: رجوع`);
        items = ids.map(k => ({ k, html: G.state.book[k] ? `${G.state.friends.includes(k) ? '🤝 ' : ''}${esc(D.spirits[k].name)} ${G.state.book[k] === 2 && !G.state.friends.includes(k) ? '<small>✦</small>' : ''}` : '<span style="opacity:.45">؟؟؟</span>' }));
        render = it => {
          if (!it) return; const sp = D.spirits[it.k], st = G.state.book[it.k];
          if (!st) { sh.detail.innerHTML = '<h3>؟؟؟</h3>لسه ماقابلتش الروح دي.'; return; }
          const img = G.art.battler(sp.sprite || it.k, 0);
          sh.detail.innerHTML = `<img src="${img.toDataURL()}" width="${Math.min(110, img.lw * 1.2)}"><h3>${esc(sp.name)}</h3><span class="tag ${D.types[sp.type].css}" style="color:#111">${esc(D.types[sp.type].name)}</span>${G.tr(st === 2 ? '<span class="tag">✦ اتحررت</span>' : '<span class="tag">اتشافت</span>')}${st === 2 && D.calls[it.k] ? `<p class="call">🤝 <b>${esc(D.calls[it.k].name)}</b>: ${esc(D.calls[it.k].desc)}</p>` : ''}<p style="margin:.3em 0 0">${esc(sp.lore)}</p>`;
        };
      } else {
        const ids = Object.keys(D.lore);
        const read = ids.filter(k => G.state.lore[k]).length;
        var sh = sheet(tx`📖 دفتر الحكايات — <span style="color:var(--faience)">المعالم</span> <small style="font-size:.6em;color:var(--dim)">(${U.ar(read)}/${U.ar(ids.length)})</small>`, '◀ ▶ الأرواح · ب: رجوع');
        items = ids.map(k => ({ k, html: G.state.lore[k] ? esc(D.lore[k].title) : '<span style="opacity:.45">؟؟؟</span>' }));
        render = it => {
          if (!it) return; const l = D.lore[it.k];
          if (!G.state.lore[it.k]) { sh.detail.innerHTML = tx`<h3>؟؟؟</h3>اقرا اللوحة بتاعة المكان ده في <b>${esc(l.region)}</b>.`; return; }
          sh.detail.innerHTML = `<h3>${esc(l.title)}</h3><span class="tag">${esc(l.region)}</span><p style="margin:.3em 0">${esc(l.hist)}</p>${l.myth ? `<p style="margin:0;color:var(--gold-hi)">✦ ${esc(l.myth)}</p>` : ''}`;
        };
      }
      const r = await scrollList(sh, items, render, { tabs: ['الأرواح', 'المعالم'], tab, start, act: tab ? null : it => G.state.friends.includes(it.k) ? 'سيبه يرتاح' : G.state.book[it.k] === 2 && D.calls[it.k] ? '🤝 خده معاك' : '' });
      sh.close();
      if (r === 'tab') { tab = 1 - tab; start = 0; continue; }
      if (r < 0) return;
      start = r;
      const k = items[r].k, F = G.state.friends;
      if (F.includes(k)) { F.splice(F.indexOf(k), 1); UI.toast(tx`«${D.spirits[k].name}» رجع يرتاح.`); }
      else if (G.state.book[k] !== 2) { G.audio.sfx('bump'); UI.toast('لازم تحرر الروح دي الأول.'); }
      else if (!D.calls[k]) { G.audio.sfx('bump'); UI.toast('الروح دي أقوى من إنها تمشي وراك.'); }
      else if (F.length >= 3) { G.audio.sfx('bump'); UI.toast('معاك ٣ خلاص. سيب واحد الأول.'); }
      else { F.push(k); UI.toast(tx`«${D.spirits[k].name}» هييجي معاك!`); }
    }
  };

  // ---------------------------------------------------------- seals
  UI.seals = function () {
    return new Promise(res => {
      const s = el('div', 'frame sheet', tx`<h2>🏅 أختام رع السبعة <small style="font-size:.6em;color:var(--dim)">(${U.ar(G.state.seals.length)}/٧)</small></h2>`);
      const g = el('div', 'seals');
      for (let i = 0; i < 7; i++) { const got = G.state.seals.includes(i); g.appendChild(el('div', 'seal' + (got ? ' got' : ''), `<img src="${G.art.sealURL(i)}" alt=""><div>${esc(got ? G.data.sealNames[i] : '؟؟؟')}</div><div style="font-size:.85em;opacity:.8">${got ? esc(G.data.sealPlaces[i]) : ''}</div>`)); }
      s.appendChild(g); s.appendChild(el('div', 'hint', G.tr('أ / ب: رجوع')));
      root.appendChild(s);
      readPage(s, res);
    });
  };
  UI.sealGet = function (i) {
    return new Promise(res => {
      const s = el('div', 'frame', tx`<div style="text-align:center"><img src="${G.art.sealURL(i)}" style="width:calc(var(--u)*24);image-rendering:pixelated;filter:drop-shadow(0 0 calc(var(--u)*2) ${G.SEAL_COLORS[i]})"><div class="title-sm" style="font-size:1.4em">حصلت على «${G.data.sealNames[i]}»!</div><div style="color:var(--dim)">${G.data.sealPlaces[i]} · ${U.ar(G.state.seals.length)} من ٧</div></div>`);
      s.style.cssText = 'left:20%;right:20%;top:18%;animation:pop .3s ease-out';
      root.appendChild(s);
      let t = 0;
      const w = { update(dt) { t += dt; if (t > .6 && (I.pressed('a') || I.pressed('b'))) { pop(w); s.remove(); res(); } } };
      push(w);
    });
  };

  // ---------------------------------------------------------- hero card
  UI.hero = function () {
    return new Promise(res => {
      const st = G.state, S = G.data.stats(st.lvl), D = G.data;
      const s = el('div', 'frame sheet');
      const look = G.heroLook();
      const img = G.art.personBig(look, 0, 4).toDataURL();
      const mv = st.moves.map(k => { const m = D.moves[k]; return `<div class="statrow"><span><span class="tag ${D.types[m.type].css}" style="color:#111">${esc(D.types[m.type].name)}</span>${esc(m.name)}</span><b>${m.pow ? U.ar(m.pow) : '—'}</b></div>`; }).join('');
      const mins = Math.floor(st.play / 60);
      s.innerHTML = tx`<h2>🧑 ${esc(st.name)} <small style="font-size:.6em;color:var(--dim)">حارس الحكايات</small></h2><div class="cols"><div class="list" style="flex-basis:38%"><img src="${img}" style="width:45%;image-rendering:pixelated;float:left">
        <div class="statrow"><span>المستوى</span><b>${U.ar(st.lvl)}</b></div><div class="statrow"><span>الصحة</span><b>${U.ar(Math.ceil(st.hp))}/${U.ar(S.hp)}</b></div>
        <div class="statrow"><span>الهجوم</span><b>${U.ar(Math.round(S.atk))}</b></div><div class="statrow"><span>الدفاع</span><b>${U.ar(Math.round(S.def))}</b></div><div class="statrow"><span>السرعة</span><b>${U.ar(Math.round(S.spd))}</b></div>
        <div class="statrow"><span>خبرة للمستوى الجاي</span><b>${U.ar(D.xpNeed(st.lvl) - st.xp)}</b></div><div class="statrow"><span>الفلوس</span><b>${U.ar(st.money)} ج</b></div><div class="statrow"><span>وقت اللعب</span><b>${U.ar(mins)} دقيقة</b></div></div>
        <div class="detail"><h3>الحركات</h3>${mv}<p class="hint">التميمة: عين حورس · الرفيقة: مشمش 🐈</p></div></div><div class="hint">أ / ب: رجوع</div>`;
      root.appendChild(s);
      readPage(s, res);
    });
  };

  // ---------------------------------------------------------- lore plaque
  UI.lore = function (id) {
    const l = G.data.lore[id]; if (!l) return Promise.resolve();
    const first = !G.state.lore[id];
    G.state.lore[id] = 1;
    return new Promise(res => {
      const s = el('div', 'frame sheet', tx`<h2>📜 ${esc(l.title)} <small style="font-size:.6em;color:var(--dim)">${esc(l.region)}</small></h2><div class="detail" style="border:0;padding:0;font-size:.92em;overflow:auto">${esc(l.hist)}${l.myth ? `<p style="color:var(--gold-hi)">✦ ${esc(l.myth)}</p>` : ''}</div><div class="hint">${first ? '✦ اتضافت لدفتر الحكايات · ' : ''}أ / ب: رجوع</div>`);
      root.appendChild(s);
      if (first) G.audio.jingle('item');
      readPage(s, res);
    });
  };

  // ---------------------------------------------------------- shop
  UI.shop = async function (list) {
    if (!list) return;
    while (true) {
      const sh = sheet('🛒 الكشك', tx`معاك: ${U.ar(G.state.money)} جنيه · أ: اشتري · ب: رجوع`);
      const items = list.map(k => ({ k, html: tx`<img src="${G.art.iconURL(G.data.items[k].icon)}" width="18" style="image-rendering:pixelated;vertical-align:middle;margin-left:.4em">${esc(G.data.items[k].name)} <small>${U.ar(G.data.items[k].price)} ج</small>`, off: G.state.money < G.data.items[k].price }));
      const r = await scrollList(sh, items, it => { const d = G.data.items[it.k]; sh.detail.innerHTML = tx`<h3>${esc(d.name)}</h3>${esc(d.desc)}<p>معاك منه: ${U.ar(G.state.bag[it.k] || 0)}</p>`; }, { act: () => 'اشتري' });
      sh.close();
      if (r < 0) return;
      const k = list[r], d = G.data.items[k];
      const maxN = Math.floor(G.state.money / d.price);
      if (maxN < 1) { await UI.say('البياع', 'الفلوس مش مكفية يا باشا.'); continue; }
      const qs = [1, 3, 5, 10].filter(n => n <= maxN);
      const q = await UI.choose(qs.map(n => tx`${U.ar(n)}  —  ${U.ar(n * d.price)} ج`), { title: 'كام واحد؟' });
      if (q < 0) continue;
      const n = qs[q];
      G.state.money -= n * d.price; G.state.bag[k] = (G.state.bag[k] || 0) + n;
      G.audio.sfx('coin');
      await UI.say('البياع', U.pick(['بالهنا والشفا!', 'اتفضل يا باشا، نورتنا!', 'ربنا يكرمك! تعالى تاني.']));
    }
  };

  // ---------------------------------------------------------- name entry
  UI.nameEntry = function (def) {
    return new Promise(res => {
      const s = el('div', 'frame', tx`<div class="title-sm">اسمك إيه يا بطل؟</div><input id="hero-name" maxlength="10" autocomplete="off"><br><button id="hero-ok">تمام</button>`); s.id = 'namebox';
      root.appendChild(s);
      const inp = s.querySelector('input'); inp.value = def; setTimeout(() => { inp.focus(); inp.select(); }, 50);
      const done = () => { const v = inp.value.trim() || def; pop(w); s.remove(); inp.blur(); res(v.slice(0, 10)); };
      s.querySelector('button').addEventListener('click', done);
      const w = { update() { if (I.pressed('enter-field')) done(); } };
      push(w);
    });
  };

  // ---------------------------------------------------------- credits
  UI.credits = function () {
    return new Promise(res => {
      const s = el('div', 'frame sheet', tx`<div style="text-align:center;overflow:hidden;flex:1;position:relative"><div id="roll" style="position:absolute;left:0;right:0;top:100%;text-align:center;line-height:2">
        <div style="font-family:var(--f-title);font-size:2em;color:var(--gold-hi)">أختام المحروسة</div>
        <div>— النهاية —</div><br>
        <div class="title-sm">البطل</div><div>${esc(G.state.name)}</div>
        <div class="title-sm">الرفيقة</div><div>مشمش، من نسل باستت 🐈</div>
        <div class="title-sm">الأماكن</div><div>خان الخليلي · باب زويلة · الأهرامات · أبو الهول · المتحف المصري الكبير</div><div>قلعة قايتباي · مكتبة الإسكندرية · واحة سيوة · الكرنك · وادي الملوك</div><div>أبو سمبل · معبد فيلة · النوبة · دير سانت كاترين · دهب · البرج الأيقوني</div><br>
        <div class="title-sm">الحكايات الشعبية</div><div>العفاريت · النداهة · أبو رجل مسلوخة · أمنا الغولة</div><br>
        <div class="title-sm">الأساطير</div><div>رع · أبوفيس · إيزيس · أنوبيس · سوبك · ماعت · حورس</div><br>
        <div>كل الأماكن دي حقيقية.. روح شوفها بنفسك يوم! 🇪🇬</div><br><div>شكراً إنك لعبت</div></div></div><div class="hint">أ: كمّل</div>`);
      root.appendChild(s);
      const roll = s.querySelector('#roll'); let y = 0, t = 0;
      const w = { update(dt) { t += dt; y += dt * 22; roll.style.transform = `translateY(-${y}px)`; if (t > 1.5 && I.pressed('a')) { pop(w); s.remove(); res(); } } };
      push(w);
    });
  };
})();
