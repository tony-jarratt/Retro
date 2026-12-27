'use strict';

// The touch buttons for iPhone and iPad (see ../touch.js). There is no right click, so the player picks what a finger on
// the land does: raise it, lower it, or look (drag the view about and inspect things). Two fingers always drag the view.
let touchTool = 'raise';
const touchToolButton = (tool, label) => ({ label, size: 'small', act: () => { touchTool = tool; app.world.armed = null; }, lit: () => touchTool === tool && !app.world.armed });

// On the map book, the powers and the menus a finger is always a plain click; so it is with a power ready to cast.
function touchToolAt(x, y) {
  const p = toLowRes({ clientX: x, clientY: y });
  const onPower = powerSlots().some((s) => p[0] >= s.x - 2 && p[0] <= s.x + s.w + 2 && p[1] >= s.y - 2 && p[1] <= s.y + s.h + 2);
  if (app.mode !== 'play' || app.help || app.world.armed || onPower || bookTile(...p)) return 'left';
  return { raise: 'left', lower: 'right', look: 'pan' }[touchTool];
}

const TOUCH_HELP = { label: 'HELP', key: 'KeyH', size: 'small', top: true, lit: () => app.help };
touchUI.setup({
  stage: canvas,
  ratio: 1024 / 688,
  audio: () => Sound.ctx,
  mouse: { press: 'start', delay: 90, pan: true, tool: touchToolAt },
  set: () => (app.mode === 'title' ? 'title' : app.world.over ? 'over' : 'play'),
  sets: {
    title: {
      left: [],
      right: [TOUCH_HELP, ...LANDS.map((_, i) => ({ label: `LAND ${i + 1}`, size: 'small', key: `Digit${i + 1}`, show: () => app.reached > 0 && i <= app.reached, lit: () => app.land === i }))],
    },
    play: {
      left: [
        touchToolButton('raise', 'RAISE'), touchToolButton('lower', 'LOWER'), touchToolButton('look', 'LOOK'),
        { pad: { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' } },
      ],
      right: [
        TOUCH_HELP, { label: 'PAUSE', key: 'KeyP', size: 'small', top: true, lit: () => app.paused },
        { label: 'MUSIC', key: 'KeyM', size: 'small', top: true, lit: () => app.music },
        ...POWERS.map((p) => ({ label: p.name, key: `Digit${p.key}`, size: 'small', show: () => app.world.powers.has(p.id), lit: () => app.world.armed === p.id })),
      ],
    },
    over: {
      left: [{ label: 'PLAY AGAIN', key: 'KeyR' }],
      right: [{ label: () => (app.world.over && app.world.over.winner === PLAYER && app.land + 1 < LANDS.length ? 'NEXT LAND' : 'TITLE'), key: 'Enter', size: 'big' }],
    },
  },
});
