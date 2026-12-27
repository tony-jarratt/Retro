'use strict';

// The touch buttons for iPhone and iPad (see ../touch.js).
touchUI.setup({
  stage: view,
  ratio: 4 / 3,
  audio: () => Sound.ctx,
  tap: () => (app.mode === 'play' ? null : 'Space'), // starts, carries on from a pause, and plays again
  pause: { can: () => app.mode === 'play', is: () => app.mode === 'paused', key: 'KeyP' },
  menu: [
    { label: () => (Sound.muted ? 'SOUND: OFF' : 'SOUND: ON'), key: 'KeyM', stay: true },
    { label: `RESET ROOM (-${RESET_PENALTY}S)`, key: 'KeyR', sure: true, show: () => app.mode === 'paused' },
    { label: 'QUIT TO TITLE', key: 'KeyQ', sure: true, show: () => app.mode === 'paused' },
  ],
  set: () => (app.mode === 'play' || app.mode === 'paused' ? 'play' : 'menu'),
  sets: {
    menu: { left: [], right: [] },
    play: {
      left: [{ pad: { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' } }],
      right: [
        { label: 'TURN \u21BA', key: 'KeyZ' }, { label: 'TURN \u21BB', key: 'KeyX' },
        { label: 'JUMP', key: 'Space', size: 'big' },
      ],
    },
  },
});
