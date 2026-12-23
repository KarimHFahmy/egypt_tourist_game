'use strict';
// ============================================================
//  Main — title screen, scene switching, the game loop
// ============================================================
(function () {
  const I = G.input;
  const LOOKS = {
    m: { skin: 'b', hair: '#2a1a12', style: 'short', eyes: 'big', build: 'slim', top: '#e05a3a', wear: 'jacket', inner: '#fbf3e2', trim: '#ffd35a', bottom: '#2d3a5a', bag: '#e8b64c', shoes: '#f4f4f0', pendant: '#2f8fe0' },
    f: { skin: 'b', hair: '#3a2216', style: 'pony', eyes: 'big', lash: true, lips: '#c2505a', build: 'slim', top: '#2fa08a', wear: 'jacket', inner: '#fbf3e2', trim: '#ffd35a', bottom: '#3a3a5a', bag: '#e8b64c', shoes: '#f4f4f0', pendant: '#2f8fe0' },
    h: { skin: 'b', head: 'hijab', scarf: '#e8853c', pat: 'dots', pat2: '#ffe0b0', eyes: 'big', lash: true, lips: '#c2505a', build: 'slim', top: '#2fa08a', wear: 'jacket', inner: '#fbf3e2', trim: '#ffd35a', bottom: '#3a3a5a', bag: '#e8b64c', shoes: '#f4f4f0' },
  };
  G.heroLook = () => LOOKS[(G.state && G.state.gender) || 'm'];
  G.worldScene = { update: dt => G.world.update(dt), draw: ctx => G.world.draw(ctx) };

  // ---------------------------------------------------------- title scene
  const title = { t: 0, stars: [] };
  for (let i = 0; i < 90; i++) title.stars.push([Math.random(), Math.random() * .55, Math.random() * 6]);
  title.update = function (dt) { this.t += dt; };
  title.draw = function (ctx) {
    const W = G.W, H = G.H, t = this.t;
    // dusk sky
    const g = ctx.createLinearGradient(0, 0, 0, H * .7);
    g.addColorStop(0, '#120a2e'); g.addColorStop(.45, '#5a2a6a'); g.addColorStop(.75, '#e8705a'); g.addColorStop(1, '#ffc06a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (const [x, y, p] of this.stars) { const a = .3 + .7 * Math.abs(Math.sin(t * .8 + p)); ctx.fillStyle = `rgba(255,255,255,${a * (1 - y * 1.6)})`; ctx.fillRect(Math.round(x * W), Math.round(y * H), 1, 1); }
    // sun with rays (Ra)
    const sx = W * .5, sy = H * .62;
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(t * .05);
    for (let i = 0; i < 16; i++) { ctx.rotate(Math.PI / 8); ctx.fillStyle = 'rgba(255,220,140,.10)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-8, -H); ctx.lineTo(8, -H); ctx.fill(); }
    ctx.restore();
    const sg = ctx.createRadialGradient(sx, sy, 4, sx, sy, 46); sg.addColorStop(0, '#fff6c8'); sg.addColorStop(.4, 'rgba(255,200,100,.8)'); sg.addColorStop(1, 'rgba(255,140,80,0)');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx, sy, 46, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff1b8'; ctx.beginPath(); ctx.arc(sx, sy, 16, 0, 7); ctx.fill();
    // layered parallax (individual pieces on one world clock — see art_scene.js)
    G.scenery.draw(ctx, 'title', t * 9, W, H, H * .7, { t });
    // Nile
    const ny = H * .74;
    ctx.fillStyle = '#3a2a5a'; ctx.fillRect(0, H * .7, W, H * .3);
    ctx.fillStyle = '#2a5a8a'; ctx.fillRect(0, ny, W, H * .12);
    for (let i = 0; i < 26; i++) { const x = (i * 41 + t * 12) % W, y = ny + (i * 7) % (H * .12); ctx.fillStyle = 'rgba(255,210,140,.35)'; ctx.fillRect(Math.round(x), Math.round(y), 6, 1); }
    // sun reflection
    for (let y = 0; y < H * .12; y += 2) { const w = 22 - y * .6 + Math.sin(t * 3 + y) * 3; ctx.fillStyle = 'rgba(255,230,160,.45)'; ctx.fillRect(Math.round(sx - w / 2), Math.round(ny + y), Math.round(w), 1); }
    // felucca sailing
    const fx = ((t * 10) % (W + 80)) - 40, fy = ny + 10 + Math.sin(t * 2) * 1;
    ctx.fillStyle = '#1b1028'; ctx.fillRect(Math.round(fx - 12), Math.round(fy), 24, 3); ctx.fillRect(Math.round(fx), Math.round(fy - 24), 1, 24);
    ctx.beginPath(); ctx.moveTo(fx + 1, fy - 26); ctx.lineTo(fx + 16, fy - 4); ctx.lineTo(fx + 1, fy - 4); ctx.fill();
    // near palms
    const palm = (x, y, s) => { ctx.fillStyle = '#1b1028'; for (let i = 0; i < 40 * s; i++) ctx.fillRect(Math.round(x + Math.sin(i / 10) * 2), Math.round(y - i), 3, 1); const top = y - 40 * s; for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * .55 + Math.sin(t + k) * .05; for (let j = 0; j < 16 * s; j++) ctx.fillRect(Math.round(x + Math.cos(a) * j), Math.round(top + Math.sin(a) * j + (j * j) * .03), 2, 2); } };
    ctx.fillStyle = '#1b1028'; ctx.fillRect(0, H * .86, W, H * .14);
    palm(W * .06, H * .9, 1.3); palm(W * .13, H * .92, 1); palm(W * .93, H * .9, 1.4); palm(W * .87, H * .93, .9);
    // Horus falcon gliding
    const bx = W * .5 + Math.sin(t * .4) * W * .3, by = H * .3 + Math.cos(t * .7) * 10, wv = Math.sin(t * 5) > 0 ? 2 : 0;
    ctx.fillStyle = '#1b1028'; ctx.fillRect(Math.round(bx - 1), Math.round(by), 3, 2); ctx.fillRect(Math.round(bx - 7), Math.round(by - wv), 6, 1); ctx.fillRect(Math.round(bx + 2), Math.round(by - wv), 6, 1);
  };

  // ---------------------------------------------------------- title flow
  async function titleFlow() {
    G.scene = title;
    G.uiRoot.innerHTML = '';
    const box = document.createElement('div'); box.id = 'title';
    box.innerHTML = tx`<div class="logo">أختام المحروسة</div><div class="sub">حكاية سحرية في شوارع مصر</div><div class="press">اضغط أي زرار</div><div class="credit">الأسهم: امشي · <bdi>Z</bdi> أو <bdi>Enter</bdi>: أ · <bdi>X</bdi> أو <bdi>Esc</bdi>: ب · <bdi>M</bdi>: القايمة</div>`;
    G.uiRoot.appendChild(box);
    await new Promise(r => { const w = { update() { if (I.pressed('a') || I.pressed('b') || I.pressed('start')) { G.ui.pop(w); r(); } } }; G.ui.push(w); });
    G.audio.unlock(); G.audio.play('title');
    box.querySelector('.press').remove();
    const has = G.hasSave();
    while (true) {
      const snd = G.tr('الصوت') + ': ' + G.tr(G.settings.sound ? 'شغال' : 'مقفول'), lng = 'اللغة / Language: ' + (G.isEn() ? 'English' : 'العربية');
      const code = 'عندي كود حفظ';
      const opts = has ? ['كمّل الرحلة', 'لعبة جديدة', code, lng, snd] : ['لعبة جديدة', code, lng, snd];
      const i = await G.ui.choose(opts, { cancel: false });
      const pick = opts[i];
      if (pick === snd) { G.audio.setOn(!G.settings.sound); continue; }
      if (pick === lng) { G.setLang(G.isEn() ? 'ar' : 'en'); box.querySelector('.sub').outerHTML = G.isEn() ? '<div class="sub">The Seals of Al-Mahrousa · a magical tale on the streets of Egypt</div>' : '<div class="sub">حكاية سحرية في شوارع مصر</div>'; continue; }
      if (pick === code) {
        const st = await G.ui.enterCode();
        if (!st) continue;
        if (G.hasSave() && await G.ui.choose(['أيوه، استبدلها', 'لأ'], { title: 'اللعبة المحفوظة هنا هتتمسح. متأكد؟' }) !== 0) continue;
        G.state = st; G.mendSave(st); G.save();
        box.remove(); await startGame(false); return;
      }
      box.remove();
      if (pick === 'كمّل الرحلة' && G.load()) { await startGame(false); return; }
      await newGame(); return;
    }
  }
  async function newGame() {
    G.state = G.newState();
    await G.ui.say('', 'أهلاً بيك في مصر.. أم الدنيا.');
    await G.ui.say('', 'الحكاية دي عن سبع أختام سحرية، وعن قطة بتتكلم، وعن رحلة من باب زويلة لحد البرج الأيقوني.');
    const g = await G.ui.choose(['ولد', 'بنت', 'بنت (محجبة)'], { title: 'إنت مين؟', cancel: false });
    G.state.gender = ['m', 'f', 'h'][g];
    const name = await G.ui.nameEntry(G.tr(g === 0 ? 'يوسف' : 'نور'));
    G.state.name = name;
    await G.ui.say('', tx`تمام يا ${name}! يلا نبدأ.. جدك مستنيك.`);
    await startGame(true);
  }
  async function startGame(fresh) {
    await G.fadeTo(1, 400);
    G.uiRoot.innerHTML = '';
    G.scene = G.worldScene;
    const s = G.state;
    G.world.load(s.map, s.x, s.y, s.dir);
    await G.fadeTo(0, 500);
  }

  // ---------------------------------------------------------- loop
  // the touch controls show only while walking around; talk, menus and battles are tapped directly
  let busyT = 0, padOff = null;
  function padState(dt) {
    busyT = G.busy ? busyT + dt : 0;
    const off = G.ui.active() || G.scene !== G.worldScene || busyT > .5;
    if (off === padOff) return;
    padOff = off; G.touch.classList.toggle('off', off);
    if (off) I.releasePad();
  }
  let last = performance.now();
  function frame(ts) {
    let dt = Math.max(0, (ts - last) / 1000); last = ts; // the first frame can be stamped before boot
    // adaptive quality: drop the costliest post effects if the device can't hold ~45fps
    if (dt < .25) G._ft = (G._ft || .016) * .97 + dt * .03; // (a longer gap is a pause, not a slow device)
    if (G.quality > 0 && G.frame > 120 && G._ft > .024) { G.setQuality(G.quality - 1); G._ft = .016; }
    if (dt > .05) dt = .05;
    G.t += dt; G.frame++;
    if (G.state) G.state.play += dt;
    G.ui.update(dt);
    padState(dt);
    if (G.scene && G.scene.update) G.scene.update(dt);
    const ctx = G.ctx;
    ctx.setTransform(G.R, 0, 0, G.R, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.save();
    if (G.fx.shakeT > 0) { G.fx.shakeT -= dt; const a = G.fx.shake; ctx.translate(Math.round(U.rnd(-a, a)), Math.round(U.rnd(-a, a) * .6)); }
    if (G.scene && G.scene.draw) G.scene.draw(ctx);
    ctx.restore();
    G.drawFx(ctx);
    I.clear();
    requestAnimationFrame(frame);
  }

  // ---------------------------------------------------------- boot
  let booted = false;
  function boot() {
    if (booted) return; booted = true;
    G.resize();
    requestAnimationFrame(frame);
    // debug hooks: ?map=giza&x=10&y=12 jumps straight in (for testing)
    const q = new URLSearchParams(location.search);
    if (q.get('lang') === 'en' || q.get('lang') === 'ar') G.setLang(q.get('lang'));
    if (q.get('map')) {
      G.state = G.newState(); G.flag('prologue', true); G.flag('cat', true);
      G.state.name = q.get('name') || G.tr('يوسف');
      if (q.get('lvl')) { G.state.lvl = +q.get('lvl'); G.state.hp = G.data.stats(G.state.lvl).hp; }
      if (q.get('seals')) for (let i = 0; i < +q.get('seals'); i++) G.state.seals.push(i);
      if (q.get('cat') !== '0') { G.flag('temple', G.state.seals.length >= 3); G.flag('bastet', G.state.seals.length >= 7); } // &cat=0 plays the transformation
      if (q.get('time')) G.state.clock = +q.get('time');
      G.state.unlocked = Object.keys(G.maps).filter(k => G.maps[k].arrive);
      G.scene = G.worldScene;
      const a = G.maps[q.get('map')].arrive || { x: 5, y: 5, dir: 0 };
      G.world.load(q.get('map'), +(q.get('x') || a.x), +(q.get('y') || a.y), +(q.get('dir') || a.dir || 0));
      if (q.get('battle')) G.run(() => G.S.battle({ foes: [[q.get('battle'), +(q.get('blv') || 5)]], boss: G.data.spirits[q.get('battle')].boss }));
      return;
    }
    titleFlow();
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(boot); else boot();
  setTimeout(boot, 2500);
})();
