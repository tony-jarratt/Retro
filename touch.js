'use strict';

// Touch controls for iPhone and iPad, shared by every game in the arcade.
//
// The games are written for keys and a mouse, and stay that way. On a touch screen this file puts buttons beside the
// picture that press the same keys, and turns a finger on the picture into the mouse. With no touch screen it does nothing.
//
// Each game's page loads this file before its own scripts, and then a small touch-setup.js, which calls
// touchUI.setup({...}) to say which buttons it needs:
//   stage     the element to place on the screen (usually the canvas)
//   picture   (optional) the element a finger works on, if that is not the stage
//   ratio     its width divided by its height
//   set       a function giving the name of the button set to show now, one of the names in `sets`
//   sets      { name: { left: [control...], right: [control...] } }. Left and right are the strips beside the picture when
//             the screen is sideways, and the two halves below it when it is upright. A strip fills from the bottom up,
//             except controls with top: true, which go at its top.
//   menu      (optional) the items on the MENU button's list, as buttons below. A `stay: true` item leaves the list open (a sound
//             switch); any other closes it. RESUME and BACK TO THE ARCADE are always there.
//   pause     (optional) { can, is, key }: can the game be paused now, is it paused, and the key that does both. The game is
//             paused while the menu is open. An item with keepPaused: true leaves it paused.
//   audio     (optional) a function giving the game's AudioContext, or null if it should be left alone
//   and one of these, for a finger on the picture:
//   tap       a function giving the key to press for a tap (its e.code), or null for none
//   look      a function given the sideways movement of a finger, in screen pixels (a tap still works too)
//   mouse     turn the finger into the mouse: see fingerIsMouse below
//
// A control is one of:
//   { pad: { up, down, left, right } }  a direction pad; each value is the key it holds down. diagonals: true allows two at
//                                       once. With only left and right it is a wide rocker, for steering.
//   { label, key }                      a button that holds down a key
//   { label, act }                      a button that calls a function
// and may have: size 'big' | 'small' (else medium), top: true, show: () => bool, lit: () => bool (drawn as switched on),
// sure: true (needs a second tap within three seconds, for things you would hate to press by accident), and slide: true
// (sliding the finger off it also turns the view, for `look`). A label can be a function too.

window.touchUI = (() => {
  const SURE_MS = 3000;          // how long a `sure` button waits for its second tap
  const PEEK_MS = 450;           // a finger held this long is looking, not choosing
  const TAP_SLOP = 10;           // pixels a finger may wander and still be a tap
  const MIN_STRIP = 124;         // the least width kept for buttons beside the picture
  const MIN_BELOW = 230;         // the least height kept for buttons below it
  const params = new URLSearchParams(location.search);
  const ui = { on: params.has('touch') || matchMedia('(pointer: coarse)').matches, setup };
  let config = null, currentSet = null, controls = [];
  let left = null, right = null;
  let menuBox = null, menuItems = []; // the open menu, or null

  // The key a real keyboard would report alongside each e.code. Some games read one, some the other.
  function keyName(code) {
    if (code === 'Space') return ' ';
    if (/^Key[A-Z]$/.test(code)) return code.slice(3).toLowerCase();
    if (/^Digit[0-9]$/.test(code)) return code.slice(5);
    return code; // ArrowUp, Enter, Escape, Tab and Backspace have the same name in both
  }
  function sendKey(type, code) {
    window.dispatchEvent(new KeyboardEvent(type, { code, key: keyName(code), bubbles: true, cancelable: true }));
  }
  function pressKey(code) { sendKey('keydown', code); sendKey('keyup', code); }

  // iPhones only let sound start (or restart, after a call or a spell in the background) as a finger lifts.
  function wakeAudio() {
    const ctx = config.audio ? config.audio() : null;
    if (ctx && ctx.state !== 'running' && ctx.state !== 'closed') ctx.resume().catch((err) => console.warn(`Touch: could not start the sound (it is ${ctx.state}):`, err));
  }

  const STYLE = `
    html.touch-on, html.touch-on body { position: fixed; inset: 0; overflow: hidden; overscroll-behavior: none; touch-action: none;
      -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; -webkit-tap-highlight-color: transparent; }
    html.touch-on .touch-stage { position: fixed !important; margin: 0 !important; max-width: none !important; touch-action: none; }
    .touch-side { display: none; position: fixed; flex-direction: column; justify-content: space-between; align-items: center; box-sizing: border-box;
      padding: 8px 6px 12px; touch-action: none; font: bold 13px "Courier New", Courier, monospace; }
    html.touch-on .touch-side { display: flex; }
    .touch-side > div { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; align-items: center; width: 100%; }
    .touch-btn, .touch-pad { box-sizing: border-box; background: rgba(30, 42, 84, 0.72); border: 2px solid #6f83c4; color: #e8efff;
      touch-action: none; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
    .touch-btn { display: flex; align-items: center; justify-content: center; text-align: center; line-height: 1.05; padding: 0 4px;
      min-width: 54px; height: 50px; border-radius: 12px; }
    .touch-btn.small { min-width: 46px; height: 44px; font-size: 11px; opacity: 0.85; }
    .touch-btn.big { width: 92px; height: 92px; border-radius: 50%; font-size: 17px; }
    .touch-btn.lit { background: #f2c94c; border-color: #fff3a8; color: #1a1400; }
    .touch-btn.down { background: #e8efff; color: #101a3c; }
    .touch-btn.sure { background: #e8504f; border-color: #ffd0d0; color: #fff; }
    .touch-btn.hidden { display: none; }
    .touch-menu { display: none; position: fixed; inset: 0; z-index: 10; background: rgba(2, 4, 14, 0.78); align-items: center; justify-content: center;
      touch-action: none; font: bold 15px "Courier New", Courier, monospace; }
    html.touch-on .touch-menu { display: flex; }
    .touch-menu > div { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; width: min(86vw, 440px); padding: 16px; box-sizing: border-box;
      background: #0a1030; border: 3px solid #6f83c4; border-radius: 14px; }
    .touch-menu .touch-btn { height: 52px; }
    .touch-menu .touch-btn:first-child, .touch-menu .touch-btn:last-child { grid-column: 1 / -1; }
    .touch-pad { position: relative; width: 124px; height: 124px; border-radius: 50%; flex: none; }
    .touch-pad.rocker { height: 92px; border-radius: 24px; }
    .touch-pad i { position: absolute; width: 0; height: 0; border: 11px solid transparent; }
    .touch-pad .up { left: 49px; top: 2px; border-bottom: 15px solid #9fb0d8; }
    .touch-pad .down { left: 49px; bottom: 2px; border-top: 15px solid #9fb0d8; }
    .touch-pad .left { top: 49px; left: 2px; border-right: 15px solid #9fb0d8; }
    .touch-pad .right { top: 49px; right: 2px; border-left: 15px solid #9fb0d8; }
    .touch-pad.rocker .left, .touch-pad.rocker .right { top: 33px; }
    .touch-pad .up.held { border-bottom-color: #f2c94c; } .touch-pad .down.held { border-top-color: #f2c94c; }
    .touch-pad .left.held { border-right-color: #f2c94c; } .touch-pad .right.held { border-left-color: #f2c94c; }`;

  function el(className, parent, text) {
    const node = document.createElement('div');
    node.className = className;
    if (text !== undefined) node.textContent = text;
    if (parent) parent.appendChild(node);
    return node;
  }

  // ---- the controls ----
  // Follow the finger that starts on `node`: down(touch), then move(touch) as it slides, then up(touch, cancelled) as it lifts.
  // The browser sends all of a finger's events to the element it started on, so this keeps working off its edge.
  function followFinger(node, { down, move, up }) {
    let id = null;
    const mine = (e) => [...e.changedTouches].find((t) => t.identifier === id);
    node.addEventListener('touchstart', (e) => {
      e.preventDefault();
      e.stopPropagation(); // a finger on a button is not also a finger on the strip behind it
      if (id !== null) return;
      const t = e.changedTouches[0];
      id = t.identifier;
      down(t);
    }, { passive: false });
    node.addEventListener('touchmove', (e) => { e.preventDefault(); const t = mine(e); if (t && move) move(t); }, { passive: false });
    const end = (cancelled) => (e) => {
      const t = mine(e);
      if (!t) return;
      id = null;
      up(t, cancelled);
      wakeAudio();
    };
    node.addEventListener('touchend', end(false));
    node.addEventListener('touchcancel', end(true));
  }

  const labelOf = (c) => (typeof c.label === 'function' ? c.label() : c.label);

  function makeButton(c, parent) {
    const node = el(`touch-btn ${c.size || ''}`, parent, labelOf(c));
    let held = false, sureUntil = 0, lastX = 0;
    const release = () => {
      node.classList.remove('down');
      if (held) { held = false; sendKey('keyup', c.key); }
    };
    followFinger(node, {
      down(t) {
        lastX = t.clientX;
        node.classList.add('down');
        if (c.sure || c.act) return; // these go as the finger lifts
        held = true;
        sendKey('keydown', c.key);
      },
      move(t) { if (c.slide) { config.look(t.clientX - lastX); lastX = t.clientX; } },
      up(t, cancelled) {
        release();
        if (cancelled || !(c.sure || c.act)) return;
        if (c.sure && performance.now() > sureUntil) { sureUntil = performance.now() + SURE_MS; return; }
        sureUntil = 0;
        if (c.act) c.act(); else pressKey(c.key);
      },
    });
    const refresh = () => {
      node.classList.toggle('hidden', !!c.show && !c.show());
      node.classList.toggle('lit', !!c.lit && c.lit());
      const asking = performance.now() < sureUntil, label = asking ? 'SURE?' : labelOf(c);
      node.classList.toggle('sure', asking);
      if (node.textContent !== label) node.textContent = label;
    };
    refresh();
    return { release, refresh };
  }

  function makePad(c, parent) {
    const rocker = !c.pad.up;
    const node = el(`touch-pad ${rocker ? 'rocker' : ''}`, parent);
    const arrows = {};
    for (const d of Object.keys(c.pad)) { arrows[d] = document.createElement('i'); arrows[d].className = d; node.appendChild(arrows[d]); }
    let held = [];
    const hold = (dirs) => { // let go of what is no longer wanted, then press what is new
      for (const d of held) if (!dirs.includes(d)) { sendKey('keyup', c.pad[d]); arrows[d].classList.remove('held'); }
      for (const d of dirs) if (!held.includes(d)) { sendKey('keydown', c.pad[d]); arrows[d].classList.add('held'); }
      held = dirs;
    };
    const point = (t) => {
      const r = node.getBoundingClientRect();
      const x = t.clientX - (r.left + r.width / 2), y = t.clientY - (r.top + r.height / 2);
      if (rocker) { hold([x < 0 ? 'left' : 'right']); return; }
      if (Math.hypot(x, y) < r.width * 0.1) { hold([]); return; } // the middle is neutral
      const across = x < 0 ? 'left' : 'right', along = y < 0 ? 'up' : 'down', ax = Math.abs(x), ay = Math.abs(y);
      if (c.diagonals && Math.min(ax, ay) > 0.42 * Math.max(ax, ay)) hold([across, along]);
      else hold([ax > ay ? across : along]);
    };
    const release = () => hold([]);
    followFinger(node, { down: point, move: point, up: release });
    return { release, refresh() {} };
  }

  // ---- the menu ----
  const MENU = { label: 'MENU', size: 'small', top: true, act: openMenu };
  const ARCADE = { label: 'BACK TO THE ARCADE', sure: true, stay: true, act: () => { location.href = '../index.html'; } };

  function openMenu() {
    if (menuBox) return;
    releaseAll();
    const p = config.pause;
    if (p && p.can() && !p.is()) pressKey(p.key);
    menuBox = el('touch-menu', document.body);
    const list = el('', menuBox);
    for (const c of [{ label: 'RESUME', act: () => {} }, ...(config.menu || []), ARCADE]) {
      const act = () => { if (c.act) c.act(); else pressKey(c.key); if (!c.stay) closeMenu(!c.keepPaused); };
      menuItems.push(makeButton({ label: c.label, show: c.show, sure: c.sure, act }, list));
    }
  }
  function closeMenu(resume) {
    menuBox.remove();
    menuBox = null; menuItems = [];
    if (resume && config.pause && config.pause.is()) pressKey(config.pause.key);
  }

  function buildSet(name) {
    for (const c of controls) c.release();
    controls = [];
    const set = config.sets[name];
    if (!set) throw new Error(`touch-setup.js: there is no button set called "${name}"`);
    for (const [side, list] of [[left, [MENU, ...set.left]], [right, set.right]]) {
      side.replaceChildren();
      const top = el('', side), bottom = el('', side);
      for (const c of list) controls.push((c.pad ? makePad : makeButton)(c, c.top ? top : bottom));
    }
    currentSet = name;
  }

  // ---- the finger on the picture ----
  // mouse: {
  //   press     'start': the button goes down as the finger lands (after `delay` ms, so a second finger can make it a pan).
  //             'lift': it goes down and up as the finger lifts, so you can slide about and look before choosing.
  //   delay     (optional) for press 'start'
  //   dragPans  (optional) true if a finger that moves before the button goes down scrolls the view: so a drag scrolls, a tap
  //             clicks, and holding still (for `delay`) holds the button down
  //   peek      (optional) () => bool: true if holding a finger still for a while means looking, so lifting it chooses nothing
  //   afterPeek (optional) called when that happens
  //   tool      (optional) (x, y) => 'left' | 'right': which button a finger landing here presses. x and y are page positions.
  //   pan       (optional) true if two fingers scroll the view (sent as mouse wheel movement)
  //   panScale  (optional) () => [x, y]: wheel movement to send for each pixel, so the view keeps up with the finger
  // }
  function fingerIsMouse(node, m) {
    let id = null, start = null, last = null, isDown = false, timer = null, panFrom = null, moved = false, tool = 'left';
    const send = (type, at, button = 0) => node.dispatchEvent(new MouseEvent(type, { clientX: at.x, clientY: at.y, button, bubbles: true, cancelable: true }));
    const press = () => { clearTimeout(timer); timer = null; if (!isDown) { isDown = true; send('mousedown', last, tool === 'right' ? 2 : 0); } };
    const lift = () => { if (isDown) { isDown = false; send('mouseup', last, tool === 'right' ? 2 : 0); } };
    const middle = (touches) => { const [a, b] = touches; return b ? { x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2 } : { x: a.clientX, y: a.clientY }; };
    const panTo = (at) => {
      const [sx, sy] = m.panScale ? m.panScale() : [1, 1];
      node.dispatchEvent(new WheelEvent('wheel', { deltaX: (panFrom.x - at.x) * sx, deltaY: (panFrom.y - at.y) * sy, clientX: at.x, clientY: at.y, bubbles: true, cancelable: true }));
      panFrom = at;
    };
    node.addEventListener('touchstart', (e) => {
      e.preventDefault();
      if (m.pan && e.targetTouches.length === 2) { // a second finger: this is a pan after all
        clearTimeout(timer); timer = null; lift(); id = null;
        panFrom = middle(e.targetTouches);
        return;
      }
      if (id !== null || panFrom) return;
      const t = e.changedTouches[0];
      id = t.identifier; moved = false;
      start = last = { x: t.clientX, y: t.clientY, time: performance.now() };
      tool = m.tool ? m.tool(t.clientX, t.clientY) : 'left';
      send('mousemove', last);
      if (m.press !== 'start') return;
      if (m.delay) timer = setTimeout(press, m.delay); else press();
    }, { passive: false });
    node.addEventListener('touchmove', (e) => {
      e.preventDefault();
      if (panFrom) { panTo(middle(e.targetTouches)); return; }
      const t = [...e.changedTouches].find((x) => x.identifier === id);
      if (!t) return;
      last = { x: t.clientX, y: t.clientY };
      if (Math.hypot(last.x - start.x, last.y - start.y) > TAP_SLOP) moved = true;
      if (moved && m.dragPans && !isDown) { // it moved before the button went down: this is a pan
        clearTimeout(timer); timer = null; id = null;
        panFrom = start;
        panTo(last);
        return;
      }
      if (moved || m.press === 'lift') send('mousemove', last); // a wobble while tapping is not a drag
    }, { passive: false });
    const end = (cancelled) => (e) => {
      if (panFrom) { if (!e.targetTouches.length) { panFrom = null; id = null; } else panFrom = middle(e.targetTouches); wakeAudio(); return; }
      if (![...e.changedTouches].some((x) => x.identifier === id)) return;
      id = null;
      const looking = !cancelled && !!m.peek && m.peek() && performance.now() - start.time > PEEK_MS;
      if (cancelled || (looking && m.press === 'lift')) { clearTimeout(timer); timer = null; lift(); }
      else { press(); lift(); }
      if (looking && !moved) { if (m.afterPeek) m.afterPeek(); } else if (!cancelled && !(looking && m.press === 'lift')) send('click', last);
      wakeAudio();
    };
    node.addEventListener('touchend', end(false));
    node.addEventListener('touchcancel', end(true));
  }

  // Taps, and for `look` games a sideways slide, anywhere that is not a button.
  function fingerTapsOrLooks(node) {
    let lastX = 0, startX = 0, startY = 0, moved = false;
    followFinger(node, {
      down(t) { lastX = startX = t.clientX; startY = t.clientY; moved = false; },
      move(t) {
        if (Math.hypot(t.clientX - startX, t.clientY - startY) > TAP_SLOP) moved = true;
        if (config.look) config.look(t.clientX - lastX);
        lastX = t.clientX;
      },
      up(t, cancelled) {
        const code = cancelled || moved || !config.tap ? null : config.tap();
        if (code) pressKey(code);
      },
    });
  }

  // ---- laying it out ----
  // Sideways: the picture in the middle with a strip each side. Upright: the picture at the top, buttons below.
  function layout() {
    const root = document.documentElement;
    root.classList.toggle('touch-on', ui.on);
    const stage = config.stage;
    if (!ui.on) { for (const p of ['left', 'top', 'width', 'height']) stage.style[p] = ''; return; }
    const W = window.innerWidth, H = window.innerHeight, notch = safeTop();
    const place = (node, x, y, w, h) => Object.assign(node.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` });
    if (W > H) {
      const w = Math.floor(Math.min(W - 2 * MIN_STRIP, H * config.ratio)), h = Math.floor(w / config.ratio), strip = Math.floor((W - w) / 2);
      place(stage, strip, Math.floor((H - h) / 2), w, h);
      place(left, 0, 0, strip, H);
      place(right, W - strip, 0, strip, H);
    } else {
      const h = Math.floor(Math.min(W / config.ratio, H - notch - MIN_BELOW)), w = Math.floor(h * config.ratio), below = notch + h;
      place(stage, Math.floor((W - w) / 2), notch, w, h);
      place(left, 0, below, Math.floor(W / 2), H - below);
      place(right, Math.ceil(W / 2), below, Math.floor(W / 2), H - below);
    }
  }
  // The height of the clock and camera area, when the arcade is opened full screen from the Home Screen.
  function safeTop() {
    const probe = el('', document.body);
    probe.style.cssText = 'position:fixed;top:0;height:env(safe-area-inset-top,0px);visibility:hidden';
    const h = probe.offsetHeight;
    probe.remove();
    return h;
  }

  function releaseAll() { for (const c of controls) c.release(); }
  function refresh() {
    if (!ui.on) return;
    const name = config.set();
    if (name !== currentSet) buildSet(name);
    for (const c of [...controls, ...menuItems]) c.refresh();
  }

  function setup(options) {
    config = options;
    document.head.appendChild(document.createElement('style')).textContent = STYLE;
    left = el('touch-side', document.body);
    right = el('touch-side', document.body);
    config.stage.classList.add('touch-stage');
    const picture = config.picture || config.stage;
    if (config.mouse) fingerIsMouse(picture, config.mouse); else fingerTapsOrLooks(picture);
    if (config.look) fingerTapsOrLooks(right); // the thumb on that side can look from beside the picture too
    // Stop the page itself zooming or sliding about.
    for (const type of ['gesturestart', 'dblclick']) document.addEventListener(type, (e) => { if (ui.on) e.preventDefault(); }, { passive: false });
    document.addEventListener('touchmove', (e) => { if (ui.on && e.cancelable) e.preventDefault(); }, { passive: false });
    // A real key puts the buttons away (an iPad with a keyboard); a finger brings them back.
    window.addEventListener('keydown', (e) => { if (e.isTrusted && ui.on) { releaseAll(); ui.on = false; layout(); } });
    window.addEventListener('touchstart', () => { if (!ui.on) { ui.on = true; refresh(); layout(); } }, { capture: true, passive: true });
    window.addEventListener('blur', releaseAll);
    document.addEventListener('visibilitychange', releaseAll);
    window.addEventListener('resize', layout);
    refresh();
    layout();
    setInterval(refresh, 100); // which buttons to show follows the game
  }

  return ui;
})();
