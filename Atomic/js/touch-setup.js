'use strict';

// The touch buttons for iPhone and iPad (see ../touch.js).
const TOUCH_SOUND = { label: () => (Sound.muted ? 'SOUND OFF' : 'SOUND ON'), key: 'KeyM', size: 'small', top: true };
touchUI.setup({
  stage: view,
  ratio: 4 / 3,
  audio: () => Sound.ctx,
  tap: () => (app.mode === 'play' ? null : 'Space'), // starts, carries on from a pause, and plays again
  set: () => (app.mode === 'play' || app.mode === 'paused' ? app.mode : 'menu'),
  sets: {
    menu: { left: [], right: [TOUCH_SOUND] },
    play: {
      left: [{ pad: { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' } }],
      right: [
        { label: 'PAUSE', key: 'KeyP', size: 'small', top: true }, TOUCH_SOUND,
        { label: 'TURN \u21BA', key: 'KeyZ' }, { label: 'TURN \u21BB', key: 'KeyX' },
        { label: 'JUMP', key: 'Space', size: 'big' },
      ],
    },
    paused: {
      left: [{ label: 'QUIT', key: 'KeyQ', sure: true }],
      right: [TOUCH_SOUND, { label: 'RESET ROOM', key: 'KeyR', sure: true }, { label: 'CARRY ON', key: 'KeyP', size: 'big' }],
    },
  },
});
