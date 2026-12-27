'use strict';

// The touch buttons for iPhone and iPad (see ../touch.js). One finger does it all on the land: drag to move the view, tap to
// shape the land, hold still to keep shaping it. There is no right click, so one big switch says whether a tap raises or lowers.
let touchLower = false;

// On the map book, the powers and the menus a finger is always a plain click; so it is with a power ready to cast.
// (Called as each finger lands, so it also forgets any part of a tile left over from the last drag.)
function touchToolAt(x, y) {
  app.wheel = [0, 0];
  const p = toLowRes({ clientX: x, clientY: y });
  const onPower = powerSlots().some((s) => p[0] >= s.x - 2 && p[0] <= s.x + s.w + 2 && p[1] >= s.y - 2 && p[1] <= s.y + s.h + 2);
  return touchLower && app.mode === 'play' && !app.help && !app.world.armed && !onPower && !bookTile(...p) ? 'right' : 'left';
}
// A tile moves by when the wheel has turned WHEEL_STEP, and is 2 HX by 2 HY low-res pixels: so the land keeps up with the finger.
function touchPanScale() {
  const size = canvas.getBoundingClientRect().width / LW;
  return [WHEEL_STEP / (2 * HX * size), WHEEL_STEP / (2 * HY * size)];
}

// THE POWERS fold away behind one button, which opens a list of those earned so far. With a power ready it puts it away
// again; and with only one earned (the first land) it is simply that power's button.
let touchPowersOpen = false;
const touchEarned = () => POWERS.filter((p) => app.world.powers.has(p.id));
function touchPowersLabel() {
  if (app.world.armed) return `CANCEL ${POWER[app.world.armed].name}`;
  if (touchEarned().length === 1) return touchEarned()[0].name;
  return touchPowersOpen ? 'CLOSE' : 'POWERS';
}
function touchPowersTap() {
  if (app.world.armed) app.world.armed = null;
  else if (touchEarned().length === 1) arm(touchEarned()[0].id);
  else touchPowersOpen = !touchPowersOpen;
}

touchUI.setup({
  stage: canvas,
  ratio: 1024 / 688,
  audio: () => Sound.ctx,
  mouse: { press: 'start', delay: 320, dragPans: true, pan: true, panScale: touchPanScale, tool: touchToolAt },
  pause: { can: () => app.mode === 'play' && !app.world.over && !app.help, is: () => app.mode === 'play' && app.paused, key: 'KeyP' },
  menu: [
    { label: () => (app.music ? 'MUSIC: ON' : 'MUSIC: OFF'), stay: true, act: () => { app.music = !app.music; } },
    { label: 'HELP', act: () => { app.help = true; } },
    { label: 'START AGAIN', sure: true, show: () => app.mode === 'play', act: () => startLand(app.land) },
    { label: 'QUIT TO TITLE', sure: true, show: () => app.mode === 'play', act: () => { app.paused = false; showTitle(); } },
  ],
  set: () => (app.mode === 'title' ? 'title' : app.world.over ? 'over' : 'play'),
  sets: {
    title: {
      left: [],
      right: LANDS.map((_, i) => ({ label: `LAND ${i + 1}`, size: 'small', key: `Digit${i + 1}`, show: () => app.reached > 0 && i <= app.reached, lit: () => app.land === i })),
    },
    play: {
      left: [{ label: () => (touchLower ? '\u25BC LOWER' : '\u25B2 RAISE'), size: 'big', act: () => { touchLower = !touchLower; }, lit: () => touchLower }],
      right: [
        ...POWERS.map((p) => ({ label: p.cost ? `${p.name} ${p.cost}` : p.name, size: 'small', act: () => { touchPowersOpen = false; arm(p.id); },
          show: () => touchPowersOpen && app.world.powers.has(p.id) && touchEarned().length > 1 })),
        { label: touchPowersLabel, size: 'big', act: touchPowersTap, lit: () => !!app.world.armed },
      ],
    },
    over: {
      left: [{ label: 'PLAY AGAIN', key: 'KeyR' }],
      right: [{ label: () => (app.world.over && app.world.over.winner === PLAYER && app.land + 1 < LANDS.length ? 'NEXT LAND' : 'TITLE'), key: 'Enter', size: 'big' }],
    },
  },
});
