'use strict';
// ============================================================
//  Audio: tiny chiptune sequencer (Web Audio) + SFX
//  Melodies are written in Egyptian maqamat (Hijaz, Nahawand, Kurd, Rast-ish)
//  Drums use the darbuka "maqsoum" & "saidi" rhythms: D = dum, T = tek, k = ka
// ============================================================
(function () {
  const A = G.audio = { ctx: null, master: null, music: null, sfxBus: null, cur: null, timer: null, step: 0 };
  const NOTE = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
  // "Eq" = quarter-tone flat E (half-flat) used in Rast/Bayati — approximated with -50 cents
  function freq(tok) {
    const m = /^([A-G](?:#|b|q)?)(\d)$/.exec(tok);
    if (!m) return 0;
    let name = m[1], q = 0;
    if (name.endsWith('q')) { name = name[0]; q = -0.5; }
    const n = NOTE[name] + q + (parseInt(m[2]) + 1) * 12;
    return 440 * Math.pow(2, (n - 69) / 12);
  }

  A.unlock = function () {
    if (A.ctx) { if (A.ctx.state === 'suspended') A.ctx.resume(); return; }
    try {
      A.ctx = new (window.AudioContext || window.webkitAudioContext)();
      A.master = A.ctx.createGain(); A.master.gain.value = G.settings.sound ? 0.5 : 0;
      A.master.connect(A.ctx.destination);
      A.music = A.ctx.createGain(); A.music.gain.value = 0.55; A.music.connect(A.master);
      A.sfxBus = A.ctx.createGain(); A.sfxBus.gain.value = 0.7; A.sfxBus.connect(A.master);
      // soft echo for a "big hall" feel
      const dl = A.ctx.createDelay(); dl.delayTime.value = 0.23;
      const fb = A.ctx.createGain(); fb.gain.value = 0.22;
      const wet = A.ctx.createGain(); wet.gain.value = 0.25;
      A.music.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(wet); wet.connect(A.master);
      // noise buffer
      const len = A.ctx.sampleRate;
      A.noise = A.ctx.createBuffer(1, len, A.ctx.sampleRate);
      const ch = A.noise.getChannelData(0); for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
      if (A.pending) { const p = A.pending; A.pending = null; A.play(p); }
    } catch (e) { A.ctx = null; }
  };
  A.setOn = function (on) { G.settings.sound = on; G.saveSettings(); if (A.master) A.master.gain.value = on ? 0.5 : 0; };

  function tone(dest, type, f, t, dur, vol, opts = {}) {
    const c = A.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (opts.slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * opts.slide), t + dur);
    if (opts.vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 5.5; lg.gain.value = f * 0.012; l.connect(lg); lg.connect(o.frequency); l.start(t + 0.08); l.stop(t + dur + 0.05); }
    const a = opts.attack || 0.008;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dest, t, dur, vol, hp = 2000, bp) {
    const c = A.ctx, s = c.createBufferSource(); s.buffer = A.noise;
    const f = c.createBiquadFilter(); f.type = bp ? 'bandpass' : 'highpass'; f.frequency.value = bp || hp; if (bp) f.Q.value = 3;
    const g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(dest); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  }
  function drum(ch, t) {
    const d = A.music;
    if (ch === 'D') { tone(d, 'sine', 95, t, 0.28, 0.55, { slide: 0.5 }); noise(d, t, 0.05, 0.12, 0, 300); }
    else if (ch === 'T') { noise(d, t, 0.07, 0.22, 3500); tone(d, 'triangle', 620, t, 0.04, 0.08); }
    else if (ch === 'k') { noise(d, t, 0.04, 0.1, 5000); }
    else if (ch === 'R') { for (let i = 0; i < 3; i++) noise(d, t + i * 0.035, 0.03, 0.08, 4500); } // roll
    else if (ch === 'S') { noise(d, t, 0.25, 0.18, 1200); } // riq jingles
  }

  // ---------------- songs ----------------
  // Each channel: space separated tokens, one per step. '.' = rest, '-' = hold.
  // lead: square/pulse, alt: triangle counter melody, bass: triangle, drum: chars
  const S = {};
  // Title — Hijaz on D, grand and slow
  S.title = {
    bpm: 84, step: 0.5, lead: 'D5 - - Eb5 F#5 - G5 - A5 - - - Bb5 A5 G5 F#5 G5 - - - . . F#5 G5 A5 - Bb5 - A5 G5 F#5 Eb5 D5 - - - . . . . C5 D5 Eb5 - F#5 - G5 - F#5 Eb5 D5 - C5 - Bb4 - A4 - - - D5 - - - . . . .',
    alt: 'A4 - - - - - - - D5 - - - - - - - D5 - - - - - - - G4 - - - - - - - A4 - - - - - - - D4 - - - - - - - G4 - - - A4 - - - D4 - - - - - - -',
    bass: 'D3 - - - - - - - D3 - - - - - - - G2 - - - - - - - D3 - - - - - - - C3 - - - - - - - G2 - - - - - - - A2 - - - - - - - D3 - - - - - - -',
    drum: 'D . . . T . . . D . . . T . T . D . . . T . . . D . . . T . R . D . . . T . . . D . . . T . T . D . . . T . . . D . T . T . R .', lead_w: 'square', lead_v: 0.07,
  };
  // Cairo — lively Maqsoum, Hijaz
  S.cairo = {
    bpm: 112, step: 0.5,
    lead: 'D5 Eb5 F#5 G5 A5 . G5 F#5 G5 . A5 Bb5 A5 G5 F#5 . Eb5 F#5 G5 . F#5 Eb5 D5 . C5 D5 Eb5 . D5 . . . D5 Eb5 F#5 G5 A5 . Bb5 . C6 Bb5 A5 G5 A5 . . . G5 F#5 Eb5 F#5 G5 . A5 G5 F#5 Eb5 D5 C5 D5 . . .',
    alt: 'A4 . . . D5 . . . D5 . . . D5 . . . C5 . . . A4 . . . G4 . . . A4 . . . A4 . . . D5 . . . G5 . . . F#5 . . . Eb5 . . . D5 . . . C5 . . . D5 . . .',
    bass: 'D3 . A2 . D3 . A2 . G2 . D3 . G2 . D3 . C3 . G2 . C3 . G2 . D3 . A2 . D3 . . . D3 . A2 . D3 . A2 . G2 . D3 . G2 . D3 . C3 . G2 . A2 . A2 . D3 . A2 . D3 . . .',
    drum: 'D T . T D . T . D T . T D . T k D T . T D . T . D T . T D R T . D T . T D . T . D T . T D . T k D T . T D . T . D T . T D R T .', lead_w: 'square', lead_v: 0.055,
  };
  // Desert (Giza / Siwa) — Kurd on D, slow saidi with drone
  S.desert = {
    bpm: 96, step: 0.5,
    lead: 'D5 - Eb5 - F5 - G5 - A5 - - - G5 F5 Eb5 - F5 - G5 - F5 Eb5 D5 - C5 - D5 - - - . . A5 - Bb5 - C6 - Bb5 A5 G5 - A5 - - - G5 F5 Eb5 F5 G5 - F5 Eb5 D5 - - - - - . .',
    alt: 'D4 - - - - - - - D4 - - - - - - - C4 - - - - - - - D4 - - - - - - - F4 - - - - - - - G4 - - - - - - - C4 - - - - - - - D4 - - - - - - -',
    bass: 'D2 - - - D3 - - - D2 - - - D3 - - - C2 - - - C3 - - - D2 - - - D3 - - - F2 - - - F3 - - - G2 - - - G3 - - - C2 - - - C3 - - - D2 - - - D3 - - -',
    drum: 'D . T D . . T . D . T D . . T . D . T D . . T . D . T D . T R . D . T D . . T . D . T D . . T . D . T D . . T . D . T D . T R .', lead_w: 'triangle', lead_v: 0.11,
  };
  // Sea (Alexandria) — Nahawand on C, swaying 6/8 feel
  S.sea = {
    bpm: 104, step: 0.5,
    lead: 'C5 . D5 Eb5 . F5 G5 . . Ab5 G5 F5 Eb5 . D5 C5 . . D5 . Eb5 F5 . G5 Ab5 . . Bb5 Ab5 G5 F5 . Eb5 D5 . . G5 . Ab5 Bb5 . C6 Bb5 . Ab5 G5 . F5 Eb5 . F5 G5 . . F5 . Eb5 D5 . B4 C5 . . . . .',
    alt: 'G4 . . . . . Eb5 . . . . . C5 . . . . . F4 . . . . . Ab4 . . . . . G4 . . . . . Eb5 . . . . . C5 . . . . . D5 . . . . . C5 . . . . .',
    bass: 'C3 . G2 . C3 . Ab2 . Eb3 . Ab2 . F2 . C3 . F2 . G2 . D3 . G2 . Eb2 . Bb2 . Eb3 . Ab2 . Eb3 . Ab2 . F2 . C3 . F2 . G2 . D3 . G2 . C3 . G2 . C3 .',
    drum: 'D . . T . . D . T T . . D . . T . . D . T T . R D . . T . . D . . T . . D . T T . . D . . T . . D . T T . R', lead_w: 'square', lead_v: 0.05,
  };
  // Nile (Luxor / Aswan) — Bayati-ish on D with half-flat E, gentle Nubian bounce
  S.nile = {
    bpm: 100, step: 0.5,
    lead: 'D5 . Eq5 F5 G5 . F5 Eq5 D5 . . . A4 . C5 D5 Eq5 . F5 . G5 . A5 G5 F5 Eq5 D5 . . . . . A5 . Bb5 A5 G5 . F5 . G5 . A5 . F5 Eq5 D5 . C5 . D5 Eq5 F5 . Eq5 . D5 . . . . .',
    alt: 'F4 . . . A4 . . . D4 . . . F4 . . . G4 . . . C5 . . . A4 . . . D4 . . . F5 . . . D5 . . . C5 . . . A4 . . . G4 . . . A4 . . . F4 . . . D4 . . .',
    bass: 'D3 . . D3 A2 . . . D3 . . D3 A2 . . . C3 . . C3 G2 . . . D3 . . D3 A2 . . . F2 . . F2 C3 . . . G2 . . G2 D3 . . . C3 . . C3 G2 . . . D3 . . D3 A2 . . .',
    drum: 'D . k T D . T . D . k T D . T . D . k T D . T . D . k T D R T . D . k T D . T . D . k T D . T . D . k T D . T . D . k T D R T .', lead_w: 'triangle', lead_v: 0.12,
  };
  // Sinai — Bedouin, sparse, Hijaz-kar
  S.mountain = {
    bpm: 88, step: 0.5,
    lead: 'G4 - Ab4 - B4 - C5 - D5 - - - Eb5 D5 C5 B4 C5 - - - Ab4 - G4 - . . . . D5 - Eb5 - F#5 - G5 - - - F#5 Eb5 D5 - C5 - B4 - C5 - D5 - Eb5 D5 C5 B4 Ab4 - G4 - - - . .',
    alt: 'G3 - - - - - - - G3 - - - - - - - C4 - - - - - - - G3 - - - - - - - D4 - - - - - - - D4 - - - - - - - C4 - - - - - - - G3 - - - - - - -',
    bass: 'G2 - - - - - - - G2 - - - - - - - C3 - - - - - - - G2 - - - - - - - D3 - - - - - - - D3 - - - - - - - C3 - - - - - - - G2 - - - - - - -',
    drum: 'D . . . . . T . D . . . T . . . D . . . . . T . D . . . T . R . D . . . . . T . D . . . T . . . D . . . . . T . D . . . T . R .', lead_w: 'sawtooth', lead_v: 0.035,
  };
  // New Capital — modern synth, minor
  S.city = {
    bpm: 120, step: 0.5,
    lead: 'A4 . C5 . E5 . A5 . G5 . E5 . D5 . E5 . F5 . E5 . D5 . C5 . B4 . G#4 . A4 . . . A4 . C5 . E5 . A5 . B5 . C6 . B5 . G#5 . A5 . E5 . F5 . D5 . E5 . B4 . A4 . . .',
    alt: 'E4 E4 . E4 E4 . E4 . F4 F4 . F4 F4 . F4 . D4 D4 . D4 D4 . D4 . E4 E4 . E4 G#4 . E4 . E4 E4 . E4 E4 . E4 . F4 F4 . F4 F4 . F4 . D4 D4 . D4 D4 . D4 . E4 E4 . E4 E4 . E4 .',
    bass: 'A2 A2 A3 A2 A2 A2 A3 A2 F2 F2 F3 F2 F2 F2 F3 F2 D2 D2 D3 D2 D2 D2 D3 D2 E2 E2 E3 E2 E2 E2 G#2 E2 A2 A2 A3 A2 A2 A2 A3 A2 F2 F2 F3 F2 F2 F2 F3 F2 D2 D2 D3 D2 E2 E2 E3 E2 A2 A2 A3 A2 A2 . . .',
    drum: 'D . T . D D T . D . T . D D T k D . T . D D T . D . T . D R T R D . T . D D T . D . T . D D T k D . T . D D T . D . T . D R T R', lead_w: 'square', lead_v: 0.045,
  };
  // Dungeon (pyramid / tomb) — eerie, sparse
  S.tomb = {
    bpm: 70, step: 0.5,
    lead: 'D5 - - - . . Eb5 - - - . . . . . . A4 - - - . . Bb4 - - - . . . . . . D5 - - - C#5 - - - Bb4 - - - A4 - - - G4 - - - . . . . A4 - - - . . . .',
    alt: 'D4 - - - - - - - - - - - - - - - D4 - - - - - - - - - - - - - - - G3 - - - - - - - - - - - - - - - A3 - - - - - - - - - - - - - - -',
    bass: 'D2 - - - - - - - D2 - - - - - - - D2 - - - - - - - D2 - - - - - - - G2 - - - - - - - G2 - - - - - - - A2 - - - - - - - A2 - - - - - - -',
    drum: 'D . . . . . . . . . . . . . . . D . . . . . . . . . . . T . . . D . . . . . . . . . . . . . . . D . . . . . . . . . . . T . T .', lead_w: 'triangle', lead_v: 0.11,
  };
  // Battle — fast Hijaz, driving darbuka
  S.battle = {
    bpm: 150, step: 0.5,
    lead: 'D5 D5 Eb5 D5 F#5 . G5 . A5 . G5 F#5 G5 . . . A5 A5 Bb5 A5 G5 . F#5 . Eb5 . F#5 Eb5 D5 . . . D6 . C6 Bb5 A5 . Bb5 A5 G5 . A5 G5 F#5 . G5 F#5 Eb5 . F#5 Eb5 D5 . C5 . D5 . . . D5 . . .',
    alt: 'A4 . D5 . A4 . D5 . Bb4 . D5 . Bb4 . D5 . C5 . Eb5 . C5 . Eb5 . A4 . D5 . A4 . F#4 . D5 . G4 . D5 . G4 . Bb4 . G4 . C5 . A4 . Eb5 . A4 . C5 . A4 . F#4 . D5 . F#4 . A4 .',
    bass: 'D2 D3 D2 D3 D2 D3 D2 D3 G2 G3 G2 G3 G2 G3 G2 G3 C3 C2 C3 C2 C3 C2 C3 C2 D2 D3 D2 D3 D2 D3 A2 A3 Bb2 Bb3 Bb2 Bb3 G2 G3 G2 G3 C3 C2 C3 C2 A2 A3 A2 A3 D2 D3 D2 D3 C3 C2 C3 C2 D2 D3 D2 D3 A2 A3 D3 .',
    drum: 'D T k T D k T k D T k T D k T R D T k T D k T k D T k T D R T R D T k T D k T k D T k T D k T R D T k T D k T k D T k T R R R R', lead_w: 'square', lead_v: 0.06,
  };
  // Boss — heavier, Hijaz on G
  S.boss = {
    bpm: 140, step: 0.5,
    lead: 'G4 . G4 Ab4 B4 . C5 . D5 . Eb5 . D5 C5 B4 . G5 . . F5 Eb5 . D5 . Eb5 . D5 C5 B4 . Ab4 . G4 . G4 Ab4 B4 . C5 . D5 . G5 . F5 Eb5 D5 . Eb5 D5 C5 B4 Ab4 . B4 . C5 B4 Ab4 G4 . . . .',
    alt: 'D4 . . . D4 . . . G4 . . . G4 . . . C4 . . . C4 . . . D4 . . . D4 . . . D4 . . . D4 . . . G4 . . . G4 . . . C4 . . . Ab3 . . . B3 . . . D4 . . .',
    bass: 'G1 G2 G1 G2 G1 G2 G1 G2 G1 G2 G1 G2 Ab1 Ab2 Ab1 Ab2 C2 C3 C2 C3 C2 C3 C2 C3 D2 D3 D2 D3 D2 D3 D2 D3 G1 G2 G1 G2 G1 G2 G1 G2 Eb2 Eb3 Eb2 Eb3 C2 C3 C2 C3 Ab1 Ab2 Ab1 Ab2 B1 B2 B1 B2 G1 G2 D2 D3 G1 . . .',
    drum: 'D . T D . T D . D . T D . T R . D . T D . T D . D . T D T R R R D . T D . T D . D . T D . T R . D . T D . T D . D . T D T R R R', lead_w: 'sawtooth', lead_v: 0.04,
  };
  A.songs = S;

  function parse(str) { return str.trim().split(/\s+/); }
  A.play = function (name) {
    if (A.cur === name) return;
    if (!A.ctx) { A.pending = name; A.cur = null; return; }
    A.stop();
    const s = S[name]; if (!s) return;
    A.cur = name;
    const ch = { lead: parse(s.lead), alt: parse(s.alt), bass: parse(s.bass), drum: parse(s.drum) };
    const len = Math.max(ch.lead.length, ch.bass.length);
    const dt = 60 / s.bpm * s.step;
    let next = A.ctx.currentTime + 0.08, step = 0;
    const durOf = (arr, i) => { let n = 1; while (arr[(i + n) % arr.length] === '-' && n < 16) n++; return n; };
    const sched = () => {
      while (next < A.ctx.currentTime + 0.25) {
        const L = ch.lead[step % ch.lead.length], AL = ch.alt[step % ch.alt.length], B = ch.bass[step % ch.bass.length], D = ch.drum[step % ch.drum.length];
        if (L && L !== '.' && L !== '-') tone(A.music, s.lead_w || 'square', freq(L), next, dt * durOf(ch.lead, step % ch.lead.length) * 0.95, s.lead_v || 0.06, { vib: true, attack: 0.012 });
        if (AL && AL !== '.' && AL !== '-') tone(A.music, 'triangle', freq(AL), next, dt * durOf(ch.alt, step % ch.alt.length) * 0.9, 0.05);
        if (B && B !== '.' && B !== '-') tone(A.music, 'triangle', freq(B), next, dt * durOf(ch.bass, step % ch.bass.length) * 0.85, 0.16);
        if (D && D !== '.') drum(D, next);
        next += dt; step = (step + 1) % (len * 4);
      }
    };
    sched();
    A.timer = setInterval(sched, 60);
  };
  A.stop = function () { if (A.timer) clearInterval(A.timer); A.timer = null; A.cur = null; };

  // jingles (one-shot sequences)
  A.jingle = function (name) {
    if (!A.ctx) return;
    const t = A.ctx.currentTime + 0.02;
    const J = {
      seal: ['D5', 'F#5', 'A5', 'D6', 'C#6', 'D6'],
      level: ['G5', 'A5', 'B5', 'D6'],
      item: ['A5', 'C#6', 'E6'],
      win: ['D5', 'F#5', 'A5', 'G5', 'A5', 'B5', 'D6'],
      heal: ['E5', 'G#5', 'B5', 'E6', 'B5', 'E6'],
      lose: ['A4', 'G#4', 'G4', 'F#4'],
    }[name] || [];
    const d = name === 'lose' ? 0.28 : 0.11;
    J.forEach((n, i) => { tone(A.sfxBus, 'square', freq(n), t + i * d, d * 1.6, 0.07); tone(A.sfxBus, 'triangle', freq(n) / 2, t + i * d, d * 1.6, 0.08); });
  };

  A.sfx = function (name) {
    if (!A.ctx) return;
    const t = A.ctx.currentTime, b = A.sfxBus;
    switch (name) {
      case 'blip': tone(b, 'square', 880 + Math.random() * 60, t, 0.025, 0.025); break;
      case 'select': tone(b, 'square', 1046, t, 0.05, 0.05); tone(b, 'square', 1568, t + 0.05, 0.06, 0.05); break;
      case 'move': tone(b, 'square', 660, t, 0.03, 0.04); break;
      case 'back': tone(b, 'square', 520, t, 0.05, 0.05); tone(b, 'square', 390, t + 0.05, 0.06, 0.04); break;
      case 'bump': tone(b, 'triangle', 90, t, 0.08, 0.2); break;
      case 'door': noise(b, t, 0.15, 0.2, 800); tone(b, 'triangle', 200, t, 0.15, 0.15, { slide: 0.5 }); break;
      case 'step': noise(b, t, 0.03, 0.03, 1500); break;
      case 'grass': noise(b, t, 0.08, 0.05, 3000); break;
      case 'alert': tone(b, 'square', 1200, t, 0.08, 0.07); tone(b, 'square', 1600, t + 0.08, 0.12, 0.07); break;
      case 'hit': noise(b, t, 0.15, 0.4, 600); tone(b, 'square', 180, t, 0.12, 0.15, { slide: 0.4 }); break;
      case 'crit': noise(b, t, 0.25, 0.5, 400); tone(b, 'sawtooth', 300, t, 0.25, 0.15, { slide: 0.25 }); break;
      case 'weak': noise(b, t, 0.08, 0.15, 2500); break;
      case 'sun': for (let i = 0; i < 6; i++) tone(b, 'square', 600 + i * 220, t + i * 0.04, 0.12, 0.04); break;
      case 'nile': noise(b, t, 0.5, 0.25, 0, 700); tone(b, 'sine', 400, t, 0.4, 0.1, { slide: 2 }); break;
      case 'sand': noise(b, t, 0.7, 0.3, 0, 1800); break;
      case 'shadow': tone(b, 'sawtooth', 120, t, 0.6, 0.12, { slide: 0.5 }); tone(b, 'sawtooth', 123, t, 0.6, 0.12, { slide: 0.48 }); break;
      case 'tale': [0, 4, 7, 12].forEach((s, i) => tone(b, 'triangle', 523 * Math.pow(2, s / 12), t + i * 0.06, 0.15, 0.08)); break;
      case 'heal': [0, 4, 7, 12, 16].forEach((s, i) => tone(b, 'sine', 659 * Math.pow(2, s / 12), t + i * 0.07, 0.3, 0.07)); break;
      case 'buff': tone(b, 'square', 400, t, 0.3, 0.06, { slide: 2.5 }); break;
      case 'debuff': tone(b, 'square', 800, t, 0.3, 0.06, { slide: 0.35 }); break;
      case 'faint': tone(b, 'square', 700, t, 0.7, 0.08, { slide: 0.15 }); noise(b, t + 0.3, 0.6, 0.1, 3000); break;
      case 'free': [12, 7, 4, 0, 4, 7, 12, 19].forEach((s, i) => tone(b, 'sine', 440 * Math.pow(2, s / 12), t + i * 0.06, 0.25, 0.06)); break;
      case 'run': noise(b, t, 0.3, 0.15, 2000); tone(b, 'square', 300, t, 0.3, 0.05, { slide: 3 }); break;
      case 'meow': tone(b, 'triangle', 700, t, 0.25, 0.12, { slide: 1.4 }); tone(b, 'sine', 980, t + 0.12, 0.2, 0.06, { slide: 0.7 }); break;
      case 'coin': tone(b, 'square', 988, t, 0.06, 0.05); tone(b, 'square', 1319, t + 0.06, 0.15, 0.05); break;
      case 'quake': noise(b, t, 1.2, 0.35, 0, 120); break;
      case 'appear': tone(b, 'sine', 200, t, 0.6, 0.1, { slide: 4 }); break;
    }
  };
})();
