'use strict';
// ============================================================
//  Evolve — Meshmesh grows with the seals she helps to win
//  street cat → temple cat (3 seals) → Bastet's form (7 seals)
// ============================================================
(function () {
  const S = G.S, LOOK = [undefined, 'temple', 'bastet'];
  G.catStage = () => !G.state ? 0 : G.flag('bastet') ? 2 : G.flag('temple') ? 1 : 0;
  G.catLook = () => LOOK[G.catStage()];
  // how she helps in battle: chance per turn, damage as a share of the foe's health
  G.data.catHelp = [{ chance: .2, dmg: .07 }, { chance: .35, dmg: .1 }, { chance: .45, dmg: .12 }];

  const due = () => { const n = G.state.seals.length, s = G.catStage(); return n >= 7 && s < 2 ? 2 : n >= 3 && s < 1 ? 1 : 0; };
  let tried = 0, game = null; // never loop if a scene fails; it is offered again next time the game opens
  G.catReady = () => { if (game !== G.state) { game = G.state; tried = 0; } const d = due(); return d > tried ? d : 0; };

  // ---------------------------------------------------------- transformation scene
  const sil = new WeakMap();
  function white(img) {
    let c = sil.get(img); if (c) return c;
    let x; [c, x] = U.canvas(img.width, img.height);
    x.drawImage(img, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff6d8'; x.fillRect(0, 0, c.width, c.height);
    sil.set(img, c); return c;
  }
  const DUR = 4.2; // seconds until the reveal
  function transform(from, to) {
    const scene = { t: 0, done: false, motes: [], next: .5,
      update(dt) {
        this.t += dt;
        if (this.t < DUR) {
          if (this.t > this.next) { G.audio.sfx('buff'); this.next += Math.max(.35, .9 - this.t * .15); }
          if (Math.random() < dt * 40) { const a = Math.random() * 6.3; this.motes.push({ a, r: 90, t: 0, life: 1.1, inn: true }); }
        } else if (!this.done) {
          this.done = true; S.flash('#fff3c4', 1); G.audio.jingle('seal'); G.audio.sfx('meow');
          for (let i = 0; i < 40; i++) this.motes.push({ a: i / 40 * 6.3, r: 10, t: 0, life: U.rnd(.8, 1.6), v: U.rnd(40, 95) });
        }
        for (const m of this.motes) m.t += dt;
        this.motes = this.motes.filter(m => m.t < m.life);
      },
      draw(ctx) {
        const W = G.W, H = G.H, t = this.t, cx = W / 2, cy = H * .4, k = Math.min(1, t / DUR);
        const bg = ctx.createRadialGradient(cx, cy, 5, cx, cy, Math.hypot(W, H) * .6);
        bg.addColorStop(0, this.done ? '#8a5a1a' : '#4a2a6e'); bg.addColorStop(.5, this.done ? '#3a1c30' : '#1f1238'); bg.addColorStop(1, '#0b0618');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * .12); // sun rays
        ctx.fillStyle = `rgba(255,215,120,${.05 + .13 * k})`;
        for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-14, -W); ctx.lineTo(14, -W); ctx.fill(); }
        ctx.restore();
        const s = Math.min(6, H / 32), size = 17 * s, px = Math.max(1, Math.round(s * G.R / 2));
        const at = (look, alpha, light, grow = 1) => {
          const img = G.art.cat(0, Math.floor(t * 1.4) % 4 === 0 ? 1 : 0, look, px), w = size * grow, x = cx - w / 2, y = cy + size * .45 - w;
          if (alpha <= 0) return;
          ctx.globalAlpha = alpha; ctx.drawImage(img, x, y, w, w);
          if (light > 0) { ctx.globalAlpha = alpha * light; ctx.drawImage(white(img), x, y, w, w); }
          ctx.globalAlpha = 1;
        };
        const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, size * .9);
        glow.addColorStop(0, `rgba(255,225,140,${.2 + .5 * k})`); glow.addColorStop(1, 'rgba(255,225,140,0)');
        ctx.fillStyle = glow; ctx.fillRect(cx - size, cy - size, size * 2, size * 2);
        if (this.done) { const q = Math.min(1, (t - DUR) / .5); at(to, 1, 1 - q, 1 + .15 * Math.exp(-q * 4) * Math.cos(q * 9)); }
        else {
          // she turns to light, then the two shapes melt into each other, slowly at first (soft swaps, no strobing)
          const light = Math.min(1, t / 1.2), swap = t < 1.4 ? 0 : (1 - Math.cos((t - 1.4) * (2.2 + (t - 1.4) * 1.1))) / 2;
          at(from, 1 - swap, light); at(to, swap, 1);
        }
        for (const m of this.motes) {
          const q = m.t / m.life, r = m.inn ? m.r * (1 - q) : m.r + m.v * m.t;
          ctx.globalAlpha = m.inn ? q : 1 - q; ctx.fillStyle = '#ffe39a';
          const x = Math.round(cx + Math.cos(m.a) * r), y = Math.round(cy + Math.sin(m.a) * r * .8);
          ctx.fillRect(x, y - 1, 1, 3); ctx.fillRect(x - 1, y, 3, 1);
        }
        ctx.globalAlpha = 1;
      },
    };
    return scene;
  }

  G.story.catEvolve = async function () {
    const to = due(); if (!to) return;
    tried = to;
    const from = G.catLook();
    await U.wait(300);
    await S.emote('cat', '!', 600);
    await S.lines(to === 1 ? [
      ['', 'التميمة لمعت فجأة.. ومشمش وقفت مكانها.'],
      ['مشمش', 'إيه ده؟ أنا حاسة بحاجة غريبة.. ومش جوع المرة دي!'],
    ] : [
      ['', 'الأختام السبعة نوّروا مرة واحدة.. والنور كله راح لمشمش!'],
      ['مشمش', 'سامعة صوت.. بيناديني باسم قديم أوي.'],
    ]);
    const prev = G.scene, scene = transform(from, LOOK[to]);
    G.audio.stop();
    await G.fadeTo(1, 300);
    try {
      G.scene = scene;
      await G.fadeTo(0, 400);
      while (!scene.done) await U.wait(50);
      G.flag('temple', true); if (to === 2) G.flag('bastet', true);
      await U.wait(1300);
      await S.lines(to === 1 ? [
        ['', 'مشمش بقت «قطة المعبد»!'],
        ['مشمش', 'دهب؟ وحلق كمان؟! أخيراً حد فهم قيمتي.'],
        ['مشمش', 'جدو كان عنده حق.. أنا من نسل «باستت». من النهارده هساعدك أكتر في الخناقات، وخربشتي بقت أجمد.'],
      ] : [
        ['', 'مشمش بقت في «هيئة باستت»!'],
        ['باستت', 'يا بنت بناتي.. احرسي الشمس زي ما حرسناها. وكلي كويس.'],
        ['مشمش', 'أنا بقيت زيها.. بس لسه أنا برضه. ولسه عايزة سمك.'],
        ['مشمش', 'القطط بسبع أرواح يا بطل. لو وقعت في خناقة، هديك روح من بتوعي. مرة واحدة في كل خناقة!'],
      ]);
      await G.fadeTo(1, 300);
    } finally { G.scene = prev; }
    G.world.lightCat();
    if (G.world.m.def.music) G.audio.play(G.world.m.def.music);
    await G.fadeTo(0, 400);
    G.save();
  };
})();
