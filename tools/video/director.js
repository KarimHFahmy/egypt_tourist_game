// Renders a LinkedIn promo video of the game, frame-perfect, using a virtual clock.
// usage: node director.js <ar|en> <outdir>
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const LANG = process.argv[2] || 'ar', OUT = process.argv[3] || 'frames_' + LANG;
const FPS = 30, W = 1080, H = 1350;
fs.mkdirSync(OUT, { recursive: true });

// ---------------------------------------------------------------- virtual time shim (runs before the game)
const SHIM = `(() => {
  let now = 0, tid = 1; const timers = [], rafs = [];
  performance.now = () => now; const D0 = Date.now(); Date.now = () => D0 + now;
  window.requestAnimationFrame = cb => { rafs.push(cb); return rafs.length; };
  window.cancelAnimationFrame = () => {};
  window.setTimeout = (fn, ms = 0, ...a) => { const id = tid++; timers.push({ id, t: now + (+ms || 0), fn: () => fn(...a) }); return id; };
  window.setInterval = (fn, ms) => { const id = tid++; timers.push({ id, t: now + ms, iv: Math.max(1, ms), fn }); return id; };
  window.clearTimeout = window.clearInterval = id => { const i = timers.findIndex(x => x.id === id); if (i >= 0) timers.splice(i, 1); };
  window.__now = () => now;
  window.__step = ms => {
    const end = now + ms;
    for (;;) { timers.sort((a, b) => a.t - b.t); const n = timers[0]; if (!n || n.t > end) break; now = Math.max(now, n.t); if (n.iv) n.t += n.iv; else timers.shift(); try { n.fn(); } catch (e) { console.error(e); } }
    now = end;
    const cbs = rafs.splice(0); for (const cb of cbs) { try { cb(now); } catch (e) { console.error(e); } }
    // CSS animations & transitions follow the virtual clock too
    for (const a of document.getAnimations()) { if (a.__v0 === undefined) { a.__v0 = now; a.pause(); } a.currentTime = now - a.__v0; }
  };
  const CODES = { a: 'KeyZ', b: 'KeyX', down: 'ArrowDown', up: 'ArrowUp' };
  window.__press = k => { const code = CODES[k]; window.dispatchEvent(new KeyboardEvent('keydown', { code })); setTimeout(() => window.dispatchEvent(new KeyboardEvent('keyup', { code })), 60); };
  let autoT = null; window.__autoA = ms => { if (autoT) clearInterval(autoT); autoT = ms ? setInterval(() => window.__press('a'), ms) : null; };
  // reading-paced auto-advance: waits until a line has fully typed, then holds it long enough to read
  window.__plan = []; let arT = null, lastKey = '', since = 0, busyPress = false;
  const tick = () => {
    if (busyPress) return;
    const dlg = document.getElementById('dialog'), more = dlg && dlg.isConnected && dlg.querySelector('.more') && !dlg.querySelector('.more').hidden;
    const choice = document.getElementById('choice'), bm = document.getElementById('bmenu');
    const bmMsg = bm && bm.querySelector('.msg'), bmReady = bmMsg && bmMsg.innerHTML.includes('▼'), bmGrid = bm && bm.querySelector('.grid');
    let key, wait;
    if (choice) { key = 'c' + choice.innerText; wait = 1800; }
    else if (bmGrid) { key = 'g' + bm.innerText; wait = 1400; }
    else if (more) { const t = dlg.querySelector('.txt').textContent; key = 'd' + t; wait = Math.min(4200, 1000 + t.length * 38); }
    else if (bmReady) { const t = bmMsg.textContent; key = 'b' + t; wait = Math.min(3500, 900 + t.length * 35); }
    else { lastKey = ''; return; }
    if (key !== lastKey) { lastKey = key; since = now; return; }
    if (now - since < wait) return;
    lastKey = '#done' + key; busyPress = true;
    const downs = choice && window.__plan.length ? window.__plan.shift() : 0;
    let t = 0; for (let i = 0; i < downs; i++) { setTimeout(() => window.__press('down'), t); t += 260; }
    setTimeout(() => { window.__press('a'); busyPress = false; }, t + (downs ? 300 : 0));
  };
  window.__autoRead = on => { if (arT) clearInterval(arT); arT = on ? setInterval(tick, 100) : null; lastKey = ''; busyPress = false; };
})();`;

// ---------------------------------------------------------------- copy (captions)
const C = {
  ar: {
    head: 'أختام المحروسة', headSub: 'مغامرة ريترو في شوارع مصر',
    s: [
      ['لو حواديت مصر بقت لعبة؟', 'حكايات ٧٠٠٠ سنة.. في مغامرة واحدة'],
      ['حكاية بتبدأ من خان الخليلي', 'جدو، وتميمة، وقطة بتتكلم'],
      ['لف شوارع القاهرة القديمة', 'شارع المعز والفوانيس'],
      ['ريّح على القهوة', 'كوباية شاي بالنعناع ترجّعلك صحتك'],
      ['الطعمية بتشفي.. والخرزة الزرقا بتحميك', 'أكل الشارع المصري هو العلاج'],
      ['اتخانق مع أرواح من حواديتنا', 'عفاريت، النداهة، أبو رجل مسلوخة'],
      ['حل فوازير أبو الهول', 'عشان تدخل الهرم الأكبر'],
      ['من إسكندرية لأسوان.. لسيناء', 'إسكندرية · سيوة · الأقصر · أسوان · دهب'],
      ['لم أختام رع السبعة', 'وأنقذ مصر من الكسوف'],
      ['تاريخ حقيقي في كل مَعلم', 'وحكاية من خيالنا فوقيه'],
    ],
    end: ['أختام المحروسة', 'تاريخنا يستاهل يتلعب'],
  },
  en: {
    head: 'The Seals of Al-Mahrousa', headSub: 'A retro adventure across Egypt',
    s: [
      ["What if Egypt's legends were a game?", '7,000 years of stories, one adventure'],
      ['A tale that begins in Khan el-Khalili', 'with Grandpa, an amulet and a talking cat'],
      ['Explore Old Cairo', 'Al-Muizz Street and its lanterns'],
      ['Rest at the ahwa', 'a cup of mint tea restores your health'],
      ['Taameya heals. A blue bead protects.', 'Egyptian street food is your potion'],
      ['Battle spirits from Egyptian folklore', 'ifrits, En-Naddaha and more'],
      ["Solve the Sphinx's riddles", 'to enter the Great Pyramid'],
      ['From Alexandria to Aswan… to Sinai', 'Alexandria · Siwa · Luxor · Aswan · Dahab'],
      ['Collect the 7 Seals of Ra', 'and save Egypt from the eclipse'],
      ['Real history in every landmark', 'with a touch of legend'],
    ],
    end: ['The Seals of Al-Mahrousa', 'Our history deserves to be played'],
  },
}[LANG];

const OVERLAY_CSS = `
  #wrap { padding: 210px 0 400px !important; justify-content: flex-start !important; }
  #stage { margin-top: 0; box-shadow: 0 0 0 3px #000, 0 0 0 9px #c99a3a, 0 30px 80px rgba(0,0,0,.7) !important; border-radius: 6px; }
  #vhead { position: fixed; left: 0; right: 0; top: 0; height: 200px; display: flex; flex-direction: column; align-items: center; justify-content: center; z-index: 50; }
  #vhead .t { font-family: ${LANG === 'ar' ? "'Aref Ruqaa'" : "'Lalezar'"}, serif; font-weight: 700; font-size: ${LANG === 'ar' ? 78 : 66}px; line-height: 1.1;
    background: linear-gradient(180deg, #fff6c8 10%, #f2c14e 50%, #b67a1a 90%); -webkit-background-clip: text; color: transparent; filter: drop-shadow(0 4px 0 #3a1c05) drop-shadow(0 0 18px rgba(255,190,80,.45)); }
  #vhead .s { font-family: 'Cairo', sans-serif; font-weight: 700; font-size: 30px; color: #e9dcff; opacity: .9; }
  #vcap { position: fixed; left: 50px; right: 50px; bottom: 70px; height: 290px; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; z-index: 50; direction: ${LANG === 'ar' ? 'rtl' : 'ltr'}; }
  #vcap .m { font-family: ${LANG === 'ar' ? "'Lalezar'" : "'Cairo'"}, sans-serif; font-weight: 800; font-size: ${LANG === 'ar' ? 76 : 64}px; line-height: 1.2; color: #ffe39a; text-shadow: 0 5px 0 #3a1c05, 0 0 30px rgba(255,190,80,.35); }
  #vcap .s { font-family: 'Cairo', sans-serif; font-weight: 700; font-size: 38px; color: #fbf1dc; margin-top: 14px; text-shadow: 0 3px 0 #000; }
  #vcap .bar { width: 160px; height: 6px; border-radius: 3px; background: linear-gradient(90deg, #3fc1b0, #e8b64c, #c0392b); margin-bottom: 26px; }
  #vend { position: fixed; inset: 0; z-index: 80; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; opacity: 0;
    background: radial-gradient(circle at 50% 42%, rgba(70,30,90,.92), rgba(10,6,22,.98) 70%); }
  #vend .t { font-family: ${LANG === 'ar' ? "'Aref Ruqaa'" : "'Lalezar'"}, serif; font-weight: 700; font-size: ${LANG === 'ar' ? 150 : 86}px; line-height: 1.1; white-space: nowrap;
    background: linear-gradient(180deg, #fff6c8 10%, #f2c14e 50%, #b67a1a 90%); -webkit-background-clip: text; color: transparent; filter: drop-shadow(0 6px 0 #3a1c05) drop-shadow(0 0 40px rgba(255,190,80,.5)); padding: 0 40px; }
  #vend .s { font-family: 'Cairo', sans-serif; font-weight: 800; font-size: 48px; color: #fbf1dc; margin-top: 30px; }
  #vend .seals { display: flex; gap: 18px; margin-top: 50px; }
  #vend .seals img { width: 84px; height: 84px; image-rendering: pixelated; filter: drop-shadow(0 0 14px rgba(255,200,90,.6)); }
  #toast, #banner { font-size: 1.15em; }
`;

(async () => {
  const b = await chromium.launch();
  const page = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.addInitScript(SHIM);
  await page.addInitScript(`try { localStorage.setItem('mahrousa_settings', JSON.stringify({ sound: false, lang: '${LANG}' })); localStorage.removeItem('mahrousa_save'); } catch (e) {}`);
  await page.goto('file:///home/user/egypt_tourist_game/index.html?lang=' + LANG);
  await page.waitForTimeout(1500); // fonts (real time)
  await page.evaluate(({ css, C }) => {
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    document.body.insertAdjacentHTML('beforeend', `<div id="vhead"><div class="t">${C.head}</div><div class="s">${C.headSub}</div></div><div id="vcap"><div class="bar"></div><div class="m"></div><div class="s"></div></div>
      <div id="vend"><div class="t">${C.end[0]}</div><div class="s">${C.end[1]}</div><div class="seals"></div></div>`);
    window.__cap = (m, s) => { const c = document.getElementById('vcap'); c.querySelector('.m').textContent = m; c.querySelector('.s').textContent = s; c.animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.2,1,.4,1)', fill: 'both' }); };
    G.resize();
  }, { css: OVERLAY_CSS, C });
  // let the virtual game boot (fonts.ready → boot)
  for (let i = 0; i < 40; i++) await page.evaluate(() => window.__step(1000 / 30));

  let frame = 0;
  const shoot = async (n) => { for (let i = 0; i < n; i++) { await page.evaluate(() => window.__step(1000 / 30)); await page.screenshot({ path: path.join(OUT, String(frame++).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 92 }); } };
  const secs = s => Math.round(s * FPS);
  const run = code => page.evaluate(typeof code === "string" ? code + "\n;0" : code);
  const cap = i => page.evaluate(([m, s]) => window.__cap(m, s), C.s[i]);

  // common: fresh state for gameplay scenes
  const prep = `(() => {
    G.battle.abort(); G.ui.clearAll(); G.uiRoot.innerHTML = '';
    G.state = G.newState(); G.state.name = G.tr('يوسف');
    ['t_cai1','t_cai2','t_cai3','t_giz1','t_giz2','t_giz3','t_alx1','t_alx2','t_alx3','t_siw1','t_siw2','t_lux1','t_lux2','t_lux3','t_asw1','t_asw2','t_asw3','t_sin1','t_sin2','t_sin3'].forEach(k => G.flag(k, true));
    G.scene = G.worldScene; G.busy = 0;
  })()`;

  // scene helpers: shoot until a condition is met (with a minimum/maximum length) + tail
  const marks = [];
  const mark = song => marks.push([frame / FPS, song]);
  const shootUntil = async (cond, minS, maxS, tailS = 1) => {
    const start = frame;
    while (frame - start < secs(maxS)) { await shoot(1); if (frame - start >= secs(minS) && await page.evaluate(cond)) break; }
    await shoot(secs(tailS));
  };
  const K = `const K = p => Object.keys(G.EN).find(k => G.EN[k].startsWith(p));`; // Arabic key from its English text

  // 1 — title
  mark('title'); await cap(0);
  await shoot(secs(4.5));
  // 2 — prologue (short cut of the real cutscene: amulet, eclipse, the seven lights, the talking cat)
  await run(`${prep}; G.flag('prologue', true); G.flag('cat', false); G.world.load('home', 5, 4, 1, { silent: true }); window.__done = 0; window.__autoRead(true);
    ${K}
    G.run(async () => {
      const S = G.S, W = G.world;
      await S.lines([['جدو', K('This is the “Eye of Horus”')]]);
      W.m.def.light = 'eclipse'; S.shake(900, 4); S.flash('#3a1060', .9); await S.wait(500);
      await S.lines([['', K('Suddenly… the world went dark')]]);
      for (let i = 0; i < 7; i++) { W.particles.push({ x: 4 * 16 + 8, y: 1 * 16 + 4, vx: U.rnd(-30, 30), vy: U.rnd(40, 70), life: 2.2, max: 2.2, kind: 'orb', col: G.SEAL_COLORS[i], tx: 5.5 * 16, ty: 9 * 16 }); await S.wait(120); }
      await S.wait(900);
      await S.lines([['', K('Seven coloured lights flew out')]]);
      W.m.def.light = 'warm';
      const cat = W.ent('meshmesh'); cat.def.sprite = 'cat'; cat.sprite = 'cat'; cat.dir = 2;
      await S.emote('meshmesh', '!', 700);
      await S.lines([['مشمش', K('What? First time seeing a talking cat')]]);
      window.__done = 1;
    });`);
  await cap(1);
  await shootUntil('window.__done === 1', 6, 40, 0.6);
  // 3 — walking Al-Muizz
  mark('cairo');
  await run(`window.__autoRead(false); ${prep}; G.flag('prologue', true); G.flag('cat', true); G.world.load('cairo', 19, 1, 0, { silent: true }); G.run(() => G.world.walk('player', 'dddddddddddddddddddd'));`);
  await cap(2);
  await shoot(secs(5.5));
  // 4 — tea at the ahwa (the game's healing spot)
  await run(`${prep}; G.flag('prologue', true); G.flag('cat', true); G.state.hp = 9; G.world.load('cairo', 29, 20, 1, { silent: true });
    window.__done = 0; window.__plan = [0, 1]; window.__autoRead(true);
    G.run('saber', G.world.ent('saber')).then(() => { window.__done = 1; });`);
  await cap(3);
  await shootUntil('window.__done === 1', 6, 30, 1.2);
  // 5 — the bag: baladi bread, taameya, koshari, blue bead
  await run(`window.__autoRead(false); ${prep}; G.flag('cat', true); G.world.load('cairo', 29, 20, 1, { silent: true });
    G.state.bag = { bread: 3, taameya: 2, koshari: 1, bead: 2 }; G.state.hp = 20;
    G.run(() => G.ui.bag(false)); setTimeout(() => window.__press('down'), 2600); setTimeout(() => window.__press('down'), 4400); setTimeout(() => window.__press('down'), 6000);`);
  await cap(4);
  await shoot(secs(8.5));
  // 6 — wild battle
  mark('battle');
  await run(`${prep}; G.flag('cat', true); G.state.lvl = 9; G.state.hp = G.data.stats(9).hp; G.state.moves = ['eye_ray','joke','nile_splash','ankh'];
    G.world.load('cairo', 20, 14, 0, { silent: true }); window.__done = 0; window.__autoRead(true);
    G.run(() => G.S.battle({ foes: [['ifrit', 5]], wild: true })).then(() => { window.__done = 1; });`);
  await cap(5);
  await shootUntil('window.__done === 1', 8, 26, 0.3);
  // 7 — Giza & the Sphinx (solve all three riddles)
  mark('desert');
  await run(`window.__autoRead(false); ${prep}; G.flag('cat', true); G.world.load('giza', 21, 17, 3, { silent: true }); window.__done = 0;
    G.run(async () => { await G.world.walk('player', 'rrrrrrrruu'); G.world.face('player', 2); window.__plan = [0, 1, 2]; window.__autoRead(true); await G.story.sphinx(); window.__done = 1; });`);
  // end the scene once the first riddle is answered correctly
  await cap(6);
  await shootUntil(`(() => { const d = document.querySelector('#dialog .txt'); return window.__done === 1 || (d && d.isConnected && d.textContent === G.tr('صح.')); })()`, 8, 40, 2.2);
  // 8 — montage across Egypt
  mark('nile');
  const tour = [['alex', 14, 11, 'rrrrrrrrrrrr'], ['siwa', 20, 15, 'uuuuuuuu'], ['luxor', 34, 30, 'uuuuuuuuuuu'], ['aswan', 4, 10, 'rrrrrrrrr'], ['sinai', 20, 17, 'llllllll']];
  await run(`window.__autoRead(false)`);
  for (let i = 0; i < tour.length; i++) {
    const [m, x, y, p] = tour[i];
    await run(`${prep}; G.flag('cat', true); G.world.load('${m}', ${x}, ${y}, 0); G.run(() => G.world.walk('player', '${p}'));`);
    if (i === 0) await cap(7);
    await shoot(secs(2.6));
  }
  // 9 — boss: Shadow of Anubis in the tomb (intro + first exchange)
  mark('boss');
  await run(`${prep}; G.flag('cat', true); G.state.lvl = 24; G.state.hp = G.data.stats(24).hp; G.state.moves = ['thebes_curse','sphinx_roar','isis_wings','joke']; G.world.load('tomb', 12, 6, 1, { silent: true }); window.__autoRead(true); G.run(() => G.S.battle({ foes: [['anubisShadow', 22]], boss: true, music: 'boss', noRun: true }));`);
  await cap(8);
  await shoot(secs(12));
  // 10 — lore plaque (real history) — long enough to read
  mark('title');
  await run(`window.__autoRead(false); ${prep}; G.flag('cat', true); G.world.load('giza', 17, 12, 1, { silent: true }); G.run(() => G.ui.lore('pyramids'));`);
  await cap(9);
  await shoot(secs(8));
  // 11 — end card
  await run(`(() => { const s = document.querySelector('#vend .seals'); for (let i = 0; i < 7; i++) s.insertAdjacentHTML('beforeend', '<img src="' + G.art.sealURL(i) + '">'); const e = document.getElementById('vend'); e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, fill: 'both' }); s.querySelectorAll('img').forEach((im, i) => im.animate([{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1.15)', opacity: 1 }, { transform: 'scale(1)' }], { duration: 500, delay: 500 + i * 120, fill: 'both' })); })()`);
  mark('end');
  await shoot(secs(5.5));
  fs.writeFileSync(path.join(OUT, '..', 'timeline_' + LANG + '.json'), JSON.stringify({ marks, dur: frame / FPS }));
  console.log(LANG, 'frames', frame, errs.length ? 'ERRORS:\n' + errs.join('\n') : 'no errors');
  await b.close();
})();
