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
  window.__press = k => { const code = { a: 'KeyZ', b: 'KeyX' }[k]; window.dispatchEvent(new KeyboardEvent('keydown', { code })); setTimeout(() => window.dispatchEvent(new KeyboardEvent('keyup', { code })), 40); };
  let autoT = null; window.__autoA = ms => { if (autoT) clearInterval(autoT); autoT = ms ? setInterval(() => window.__press('a'), ms) : null; };
})();`;

// ---------------------------------------------------------------- copy (captions)
const C = {
  ar: {
    head: 'أختام المحروسة', headSub: 'مغامرة ريترو في شوارع مصر',
    s: [
      ['لو حواديت مصر بقت لعبة؟', 'حكايات ٧٠٠٠ سنة.. في مغامرة واحدة'],
      ['مغامرة في مصر كلها', 'بالعامية المصرية.. وبالإنجليزي كمان'],
      ['لف خان الخليلي وشارع المعز', 'ومعاك مشمش.. القطة اللي بتتكلم 🐈'],
      ['اتخانق مع أرواح من حواديتنا', 'عفاريت، النداهة، أبو رجل مسلوخة 👻'],
      ['حل فوازير أبو الهول', 'عشان تدخل الهرم الأكبر 🔺'],
      ['من إسكندرية لأسوان.. لسيناء', 'إسكندرية · سيوة · الأقصر · أسوان · دهب'],
      ['لم أختام رع السبعة', 'وأنقذ مصر من الكسوف ☀️'],
      ['تاريخ حقيقي في كل مَعلم', 'وحكاية من خيالنا فوقيه'],
    ],
    end: ['أختام المحروسة', 'تاريخنا يستاهل يتلعب 🇪🇬'],
  },
  en: {
    head: 'The Seals of Al-Mahrousa', headSub: 'A retro adventure across Egypt',
    s: [
      ["What if Egypt's legends were a game?", '7,000 years of stories, one adventure'],
      ['An adventure across all of Egypt', 'in Egyptian Arabic & English'],
      ['Explore Old Cairo', 'with Meshmesh, the talking cat 🐈'],
      ['Battle spirits from Egyptian folklore', 'ifrits, En-Naddaha & more 👻'],
      ["Solve the Sphinx's riddles", 'to enter the Great Pyramid 🔺'],
      ['From Alexandria to Aswan… to Sinai', 'Alexandria · Siwa · Luxor · Aswan · Dahab'],
      ['Collect the 7 Seals of Ra', 'and save Egypt from the eclipse ☀️'],
      ['Real history in every landmark', 'with a touch of legend'],
    ],
    end: ['The Seals of Al-Mahrousa', 'Our history deserves to be played 🇪🇬'],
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
    G.battle.abort(); G.ui.clearAll(); G.uiRoot.querySelectorAll('#title,#dialog,#choice,#bmenu,#hp-foe,#hp-me,#banner,#toast').forEach(e => e.remove());
    G.state = G.newState(); G.state.name = G.tr('يوسف');
    ['t_cai1','t_cai2','t_cai3','t_giz1','t_giz2','t_giz3','t_alx1','t_alx2','t_alx3','t_siw1','t_siw2','t_lux1','t_lux2','t_lux3','t_asw1','t_asw2','t_asw3','t_sin1','t_sin2','t_sin3'].forEach(k => G.flag(k, true));
    G.scene = G.worldScene; G.busy = 0;
  })()`;

  // 1 — title
  await cap(0);
  await shoot(secs(4));
  // 2 — prologue (eclipse, the seven lights, the talking cat)
  await run(`${prep}; G.flag('prologue', false); G.flag('cat', false); G.world.load('home', 5, 6, 1); window.__autoA(520);`);
  await cap(1);
  await shoot(secs(10.5));
  // 3 — walking Al-Muizz
  await run(`window.__autoA(0); ${prep}; G.flag('prologue', true); G.flag('cat', true); G.world.load('cairo', 19, 1, 0, { silent: true }); G.run(() => G.world.walk('player', 'dddddddddddddddddddd'));`);
  await cap(2);
  await shoot(secs(5.5));
  // 4 — wild battle
  await run(`${prep}; G.flag('cat', true); G.state.lvl = 9; G.state.hp = G.data.stats(9).hp; G.state.moves = ['eye_ray','joke','nile_splash','ankh']; G.world.load('cairo', 20, 14, 0, { silent: true }); G.run(() => G.S.battle({ foes: [['ifrit', 6]], wild: true })); window.__autoA(650);`);
  await cap(3);
  await shoot(secs(8.5));
  // 5 — Giza & the Sphinx
  await run(`window.__autoA(0); ${prep}; G.flag('cat', true); G.world.load('giza', 21, 17, 3, { silent: true }); G.run(async () => { await G.world.walk('player', 'rrrrrrrruu'); G.world.face('player', 2); await G.story.sphinx(); }); window.__autoA(900);`);
  await cap(4);
  await shoot(secs(6.5));
  // 6 — montage across Egypt
  const tour = [['alex', 14, 11, 'rrrrrrrrrrrr'], ['siwa', 20, 15, 'uuuuuuuu'], ['luxor', 34, 30, 'uuuuuuuuuuu'], ['aswan', 4, 10, 'rrrrrrrrr'], ['sinai', 20, 17, 'llllllll']];
  await run(`window.__autoA(0)`);
  for (let i = 0; i < tour.length; i++) {
    const [m, x, y, p] = tour[i];
    await run(`${prep}; G.flag('cat', true); G.world.load('${m}', ${x}, ${y}, 0); G.run(() => G.world.walk('player', '${p}'));`);
    if (i === 0) await cap(5);
    await shoot(secs(2.1));
  }
  // 7 — boss: Shadow of Anubis in the tomb
  await run(`${prep}; G.flag('cat', true); G.state.lvl = 24; G.state.hp = G.data.stats(24).hp; G.state.moves = ['thebes_curse','sphinx_roar','isis_wings','joke']; G.world.load('tomb', 12, 6, 1, { silent: true }); G.run(() => G.S.battle({ foes: [['anubisShadow', 22]], boss: true, music: 'boss', noRun: true })); window.__autoA(650);`);
  await cap(6);
  await shoot(secs(8));
  // 8 — lore plaque (real history)
  await run(`window.__autoA(0); ${prep}; G.flag('cat', true); G.world.load('giza', 17, 12, 1, { silent: true }); G.run(() => G.ui.lore('pyramids'));`);
  await cap(7);
  await shoot(secs(4.5));
  // 9 — end card
  await run(`(() => { const s = document.querySelector('#vend .seals'); for (let i = 0; i < 7; i++) s.insertAdjacentHTML('beforeend', '<img src="' + G.art.sealURL(i) + '">'); const e = document.getElementById('vend'); e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, fill: 'both' }); s.querySelectorAll('img').forEach((im, i) => im.animate([{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1.15)', opacity: 1 }, { transform: 'scale(1)' }], { duration: 500, delay: 500 + i * 120, fill: 'both' })); })()`);
  await shoot(secs(5));
  console.log(LANG, 'frames', frame, errs.length ? 'ERRORS:\n' + errs.join('\n') : 'no errors');
  await b.close();
})();
