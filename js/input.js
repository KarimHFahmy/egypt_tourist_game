'use strict';
// ============================================================
//  Input: keyboard + on-screen touch pad → abstract buttons
//  up/down/left/right, a (confirm), b (back/run), start (menu)
// ============================================================
(function () {
  const KEYMAP = {
    ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
    ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
    KeyZ: 'a', Space: 'a', Enter: 'a', KeyJ: 'a',
    KeyX: 'b', Escape: 'b', Backspace: 'b', KeyK: 'b', ShiftLeft: 'b', ShiftRight: 'b',
    KeyM: 'start', KeyC: 'start', Tab: 'start',
  };
  const held = {}, since = {}, queue = new Set(), lastRep = {};
  const I = G.input = {
    held: k => !!held[k],
    // returns true once per physical press
    pressed(k) { if (queue.has(k)) { queue.delete(k); return true; } return false; },
    // press + auto repeat (for menus)
    repeat(k) {
      if (I.pressed(k)) { lastRep[k] = performance.now() + 260; return true; }
      if (held[k] && performance.now() > (lastRep[k] || 0)) { lastRep[k] = performance.now() + 85; return true; }
      return false;
    },
    clear() { queue.clear(); },
    dir() { // most recently pressed direction that is still held
      let best = null, bt = -1;
      for (const d of ['up', 'down', 'left', 'right']) if (held[d] && since[d] > bt) { best = d; bt = since[d]; }
      return best;
    },
    since: k => since[k] || 0,
    anyKey: false,
  };
  function down(k) {
    if (!held[k]) { held[k] = true; since[k] = performance.now(); queue.add(k); }
    I.anyKey = true;
    if (G.audio) G.audio.unlock();
  }
  function up(k) { held[k] = false; }

  window.addEventListener('keydown', e => {
    if (document.activeElement && document.activeElement.tagName === 'TEXTAREA') return;
    if (document.activeElement && document.activeElement.tagName === 'INPUT') {
      if (e.code === 'Enter') { queue.add('enter-field'); }
      return;
    }
    const k = KEYMAP[e.code];
    if (k) { document.documentElement.classList.add('kb'); e.preventDefault(); if (!e.repeat) down(k); }
  });
  window.addEventListener('keyup', e => { const k = KEYMAP[e.code]; if (k) up(k); });
  window.addEventListener('blur', () => { for (const k in held) held[k] = false; });

  // ---- touch pad ----
  const pad = document.getElementById('touch');
  const btnAt = (x, y) => { const el = document.elementFromPoint(x, y); return el && el.dataset && el.dataset.k ? el : null; };
  const active = new Map(); // touchId → element
  function setBtn(id, el) {
    const prev = active.get(id);
    if (prev === el) return;
    if (prev) { prev.classList.remove('on'); up(prev.dataset.k); }
    if (el) { el.classList.add('on'); down(el.dataset.k); if (navigator.vibrate) try { navigator.vibrate(8); } catch (e) { } }
    active.set(id, el);
  }
  // a real keyboard hides the pad; touching the screen brings it back
  window.addEventListener('touchstart', () => document.documentElement.classList.remove('kb'), { passive: true });
  // let go of everything held on the pad (a menu opened under the thumb)
  I.releasePad = () => { for (const id of [...active.keys()]) { setBtn(id, null); active.delete(id); } };
  pad.addEventListener('touchstart', e => { e.preventDefault(); for (const t of e.changedTouches) setBtn(t.identifier, btnAt(t.clientX, t.clientY)); }, { passive: false });
  pad.addEventListener('touchmove', e => { e.preventDefault(); for (const t of e.changedTouches) { const el = btnAt(t.clientX, t.clientY); if (el && ['up', 'down', 'left', 'right'].includes(el.dataset.k)) setBtn(t.identifier, el); else if (!el) setBtn(t.identifier, null); } }, { passive: false });
  const end = e => { e.preventDefault(); for (const t of e.changedTouches) { setBtn(t.identifier, null); active.delete(t.identifier); } };
  pad.addEventListener('touchend', end, { passive: false });
  pad.addEventListener('touchcancel', end, { passive: false });
  // mouse fallback for the pad (desktop testing)
  pad.addEventListener('mousedown', e => { const el = btnAt(e.clientX, e.clientY); if (el) setBtn('m', el); });
  window.addEventListener('mouseup', () => setBtn('m', null));

  // tapping the stage = A (talk, next line), unless the open menu wants the tap itself
  G.stage.addEventListener('pointerdown', e => {
    if (e.target.closest && e.target.closest('.click')) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const w = G.ui && G.ui.top();
    if (w && w.onTap) { if (G.audio) G.audio.unlock(); w.onTap(e); return; }
    down('a'); setTimeout(() => up('a'), 60);
  });
})();
