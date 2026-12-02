// Renders the video soundtrack offline using the game's own chiptune engine (js/audio.js).
const { chromium } = require('playwright');
const fs = require('fs');
// scene timeline (seconds) — must match director.js
const SEG = [[0, 'title'], [14.5, 'cairo'], [20, 'battle'], [28.5, 'desert'], [35, 'nile'], [45.5, 'boss'], [53.5, 'title']];
const DUR = 63.2;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file:///home/user/egypt_tourist_game/index.html?map=home');
  await p.waitForTimeout(1500);
  const b64 = await p.evaluate(async ({ SEG, DUR }) => {
    const SR = 44100, ctx = new OfflineAudioContext(2, Math.ceil(SR * DUR), SR);
    let ft = 0; Object.defineProperty(ctx, 'currentTime', { get: () => ft });
    const A = G.audio; A.stop(); A.cur = null; A.ctx = ctx;
    A.master = ctx.createGain(); A.master.gain.value = 0.55; A.master.connect(ctx.destination);
    A.music = ctx.createGain(); A.music.gain.value = 0.55; A.music.connect(A.master);
    A.sfxBus = ctx.createGain(); A.sfxBus.gain.value = 0.7; A.sfxBus.connect(A.master);
    const dl = ctx.createDelay(); dl.delayTime.value = 0.23; const fb = ctx.createGain(); fb.gain.value = 0.22; const wet = ctx.createGain(); wet.gain.value = 0.25;
    A.music.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(wet); wet.connect(A.master);
    A.noise = ctx.createBuffer(1, SR, SR); const ch = A.noise.getChannelData(0); for (let i = 0; i < SR; i++) ch[i] = Math.random() * 2 - 1;
    let sched = null; window.setInterval = fn => { sched = fn; return 1; }; window.clearInterval = () => {};
    for (let i = 0; i < SEG.length; i++) {
      const [start, song] = SEG[i], end = i + 1 < SEG.length ? SEG[i + 1][0] : DUR;
      ft = start; A.cur = null; A.play(song);
      while (ft < end - 0.25) { ft += 0.05; sched(); }
    }
    // a few sound effects on the beats of the edit
    const sfx = [[6.8, 'quake'], [9.5, 'appear'], [11.5, 'meow'], [20.6, 'appear'], [22.5, 'sun'], [23.1, 'hit'], [30.5, 'quake'], [46.2, 'appear'], [48.5, 'shadow'], [49.2, 'crit'], [58.1, 'select'], [58.6, 'free']];
    for (const [t, n] of sfx) { ft = t; A.sfx(n); }
    ft = 56.5; A.jingle('seal');
    const buf = await ctx.startRendering();
    // encode 16-bit PCM WAV
    const n = buf.length, out = new DataView(new ArrayBuffer(44 + n * 4));
    const w = (o, s) => { for (let i = 0; i < s.length; i++) out.setUint8(o + i, s.charCodeAt(i)); };
    w(0, 'RIFF'); out.setUint32(4, 36 + n * 4, true); w(8, 'WAVE'); w(12, 'fmt '); out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 2, true);
    out.setUint32(24, SR, true); out.setUint32(28, SR * 4, true); out.setUint16(32, 4, true); out.setUint16(34, 16, true); w(36, 'data'); out.setUint32(40, n * 4, true);
    const L = buf.getChannelData(0), R = buf.getChannelData(1);
    for (let i = 0; i < n; i++) { out.setInt16(44 + i * 4, Math.max(-1, Math.min(1, L[i])) * 32767, true); out.setInt16(46 + i * 4, Math.max(-1, Math.min(1, R[i])) * 32767, true); }
    const bytes = new Uint8Array(out.buffer); let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(s);
  }, { SEG, DUR });
  fs.writeFileSync('music.wav', Buffer.from(b64, 'base64'));
  console.log('music.wav', (fs.statSync('music.wav').size / 1e6).toFixed(1) + 'MB');
  await b.close();
})();
