'use strict';
// ============================================================
//  Travel — microbus map of Egypt (lon/lat projected)
// ============================================================
(function () {
  const I = G.input;
  const TR = G.travel = {};
  // [lon, lat]
  const BORDER = [[25, 31.6], [27.3, 31.4], [29.0, 30.85], [29.9, 31.25], [30.4, 31.5], [31.0, 31.6], [31.8, 31.55], [32.3, 31.28], [34.2, 31.3], [34.9, 29.5], [34.6, 28.7], [34.3, 27.9], [34.25, 27.75], [33.6, 28.3], [32.6, 29.9], [32.55, 29.6], [32.7, 29.3], [33.6, 27.3], [34.3, 26.1], [35.4, 24.0], [35.8, 23.0], [36.9, 22.0], [31.4, 22.0], [25, 22.0]];
  const NILE = [[31.3, 22.0], [31.8, 22.8], [32.9, 24.1], [32.9, 24.5], [32.75, 25.3], [32.64, 25.7], [32.3, 26.1], [31.8, 26.4], [31.5, 26.9], [31.2, 27.2], [30.9, 27.8], [30.8, 28.3], [31.1, 29.0], [31.24, 30.05]];
  const DELTA = [[[31.24, 30.05], [31.0, 30.6], [30.6, 31.2], [30.4, 31.45]], [[31.24, 30.05], [31.5, 30.6], [31.7, 31.1], [31.8, 31.5]]];
  const PLACES = [
    { id: 'cairo', ll: [31.26, 30.05], name: 'القاهرة', dx: 6, dy: -4 },
    { id: 'giza', ll: [31.13, 29.98], name: 'الجيزة', dx: -6, dy: 6 },
    { id: 'alex', ll: [29.92, 31.2], name: 'إسكندرية', dx: 0, dy: -8 },
    { id: 'siwa', ll: [25.52, 29.2], name: 'سيوة', dx: 0, dy: -8 },
    { id: 'luxor', ll: [32.64, 25.7], name: 'الأقصر', dx: 10, dy: 0 },
    { id: 'aswan', ll: [32.9, 24.09], name: 'أسوان', dx: 10, dy: 0 },
    { id: 'sinai', ll: [33.97, 28.56], name: 'سيناء', dx: 6, dy: -6 },
    { id: 'capital', ll: [31.75, 30.02], name: 'العاصمة الإدارية', dx: 10, dy: 6 },
  ];
  let st = null;
  function proj(ll) {
    const W = G.W, H = G.H;
    const top = G.tall ? H * .16 : 16, bottom = H * .74;
    const sc = Math.min((bottom - top) / (31.8 - 21.8), (W - 6) / (37.2 - 24.6)), w = (37.2 - 24.6) * sc;
    const ox = (W - w) / 2, oy = top + (bottom - top - sc * (31.8 - 21.8)) / 2;
    return [Math.round(ox + (ll[0] - 24.6) * sc), Math.round(oy + (31.8 - ll[1]) * sc)];
  }
  const scene = {
    update(dt) { if (st) st.t += dt; },
    draw(ctx) {
      const W = G.W, H = G.H, t = st.t;
      // sea
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1d4f8a'); g.addColorStop(1, '#123a6a');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 40; i++) { const x = (i * 53 + t * 8) % W, y = (i * 37) % H; ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(Math.round(x), y, 4, 1); }
      // land (with Libya/Sudan context dimmed)
      ctx.fillStyle = '#b48a56'; ctx.fillRect(0, proj([0, 31.6])[1] + 6, proj([25, 0])[0], H);
      ctx.fillStyle = '#b48a56'; ctx.fillRect(0, proj([0, 22])[1], W, H);
      const pts = BORDER.map(proj);
      ctx.fillStyle = '#e8c48a'; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#7a4a1a'; ctx.lineWidth = 1; ctx.stroke();
      // desert texture
      for (let i = 0; i < 160; i++) { const x = Math.round(U.hash(i, 1) * W), y = Math.round(U.hash(i, 2) * H); if (ctx.isPointInPath && ctx.isPointInPath(x, y)) { ctx.fillStyle = 'rgba(160,110,60,.25)'; ctx.fillRect(x, y, 2, 1); } }
      // Nile + delta (green banks)
      const line = (arr, col, wdt) => { ctx.strokeStyle = col; ctx.lineWidth = wdt; ctx.lineJoin = 'round'; ctx.beginPath(); arr.map(proj).forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); };
      line(NILE, '#5aa544', 6); DELTA.forEach(d => line(d, '#5aa544', 5));
      ctx.fillStyle = '#5aa544'; ctx.beginPath(); [[31.24, 30.05], [30.4, 31.45], [31.8, 31.5]].map(proj).forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.fill();
      line(NILE, '#2f86c0', 2); DELTA.forEach(d => line(d, '#2f86c0', 1.5));
      // Lake Nasser
      const [lx, ly] = proj([32.6, 23.2]); ctx.fillStyle = '#2f86c0'; ctx.beginPath(); ctx.ellipse(lx, ly, 6, 12, .5, 0, 7); ctx.fill();
      // route line between current & selected
      const cur = PLACES.find(p => p.id === st.from), sel = st.list[st.sel];
      if (cur && sel && cur !== sel) {
        const [ax, ay] = proj(cur.ll), [bx, by] = proj(sel.ll);
        ctx.strokeStyle = 'rgba(255,240,200,.85)'; ctx.setLineDash([3, 3]); ctx.lineDashOffset = -t * 20; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo((ax + bx) / 2, Math.min(ay, by) - 20, bx, by); ctx.stroke(); ctx.setLineDash([]);
      }
      // places
      for (const p of [...PLACES].sort((a, b) => (sel && a.id === sel.id) - (sel && b.id === sel.id))) { // the chosen one last, its label on top
        const [x, y] = proj(p.ll), open = G.state.unlocked.includes(p.id);
        const isSel = sel && sel.id === p.id;
        if (isSel) { ctx.fillStyle = `rgba(255,227,154,${.35 + Math.sin(t * 6) * .15})`; ctx.beginPath(); ctx.arc(x, y, 8, 0, 7); ctx.fill(); }
        ctx.fillStyle = '#1b1028'; ctx.fillRect(x - 3, y - 3, 7, 7);
        ctx.fillStyle = open ? (p.id === st.from ? '#3fc1b0' : '#e8b64c') : '#6a5a6a'; ctx.fillRect(x - 2, y - 2, 5, 5);
        if (open && G.state.seals.length) { /* seal markers */ }
        ctx.font = '800 9px Cairo, sans-serif'; ctx.textAlign = 'center';
        const lx = x + p.dx * (p.dx > 0 ? 2.2 : 2.2), ly2 = y + p.dy;
        if (isSel) { const tw = ctx.measureText(G.tr(p.name)).width + 8, bx = U.clamp(lx - tw / 2, 2, G.W - tw - 2), by = y < 34 ? y + 7 : y - 24; ctx.fillStyle = '#1b1028'; ctx.fillRect(Math.round(bx) - 1, by - 1, Math.round(tw) + 2, 15); ctx.fillStyle = '#e8b64c'; ctx.fillRect(Math.round(bx), by, Math.round(tw), 13); ctx.fillStyle = '#1b1028'; ctx.fillText(G.tr(p.name), Math.round(bx + tw / 2), by + 10); }
      }
      // microbus icon bobbing at current location
      if (cur) { const [x, y] = proj(cur.ll); const b = Math.round(Math.sin(t * 8)); ctx.fillStyle = '#1b1028'; ctx.fillRect(x - 6, y - 13 + b, 12, 7); ctx.fillStyle = '#f2f2ee'; ctx.fillRect(x - 5, y - 12 + b, 10, 5); ctx.fillStyle = '#2f6fbf'; ctx.fillRect(x - 5, y - 9 + b, 10, 1); ctx.fillStyle = '#2a3f55'; ctx.fillRect(x - 4, y - 11 + b, 7, 2); }
    },
  };
  TR.open = function () {
    return new Promise(async res => {
      const list = PLACES.filter(p => G.state.unlocked.includes(p.id));
      st = { t: 0, from: G.world.m.def.region === 'tomb' ? 'luxor' : G.world.m.id, list, sel: Math.max(0, list.findIndex(p => p.id === G.world.m.id)) };
      const prev = G.scene;
      await G.fadeTo(1, 250);
      G.scene = scene;
      const box = document.createElement('div'); box.className = 'frame'; box.id = 'bmenu'; box.classList.add('trip');
      G.uiRoot.appendChild(box);
      const paint = () => { const p = st.list[st.sel]; box.innerHTML = tx`<div class="msg"><b style="color:var(--gold-hi);font-family:var(--f-head);font-size:1.2em">${p.name}</b> — ${G.maps[p.id].sub}<br><small style="color:var(--dim)">▲▼ اختار · أ: يلا بينا · ب: رجوع</small></div>`; const row = document.createElement('div'); row.className = 'go'; for (const [t, fn] of [['يلا بينا 🚐', () => end(st.list[st.sel])], ['رجوع', () => end(null)]]) { const b = document.createElement('button'); b.className = 'click'; b.textContent = G.tr(t); b.addEventListener('click', () => { if (G.ui.live(w)) fn(); }); row.appendChild(b); } box.appendChild(row); };
      const end = p => { G.ui.pop(w); finish(p); };
      const w = {
        onTap(e) { // tap a city on the map to choose it
          const [x, y] = G.toGame(e); let b = -1, bd = 26;
          st.list.forEach((p, i) => { const [px, py] = proj(p.ll), d = Math.hypot(px - x, py - y); if (d < bd) { bd = d; b = i; } });
          if (b >= 0 && b !== st.sel) { st.sel = b; G.audio.sfx('move'); paint(); }
        },
        update() {
          if (I.repeat('down') || I.repeat('left')) { st.sel = (st.sel + 1) % st.list.length; G.audio.sfx('move'); paint(); }
          else if (I.repeat('up') || I.repeat('right')) { st.sel = (st.sel - 1 + st.list.length) % st.list.length; G.audio.sfx('move'); paint(); }
          else if (I.pressed('a')) end(st.list[st.sel]);
          else if (I.pressed('b')) end(null);
        },
      };
      paint();
      await G.fadeTo(0, 250);
      G.ui.push(w);
      const finish = async (p) => {
        G.audio.sfx(p ? 'select' : 'back');
        await G.fadeTo(1, 300);
        box.remove();
        G.scene = prev;
        if (p && p.id !== G.world.m.id) {
          const a = G.maps[p.id].arrive;
          G.world.load(p.id, a.x, a.y, a.dir);
          G.save();
        }
        await G.fadeTo(0, 300);
        res();
      };
    });
  };
})();
