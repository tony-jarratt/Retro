'use strict';

// The touch buttons for iPhone and iPad (see ../touch.js).
touchUI.setup({
  stage: canvas,
  ratio: 1024 / 688,
  audio: () => Sound.ctx,
  tap: () => (['title', 'gameOver', 'victory'].includes(G.mode) ? 'Enter' : G.paused ? 'KeyP' : null),
  pause: { can: () => G.mode === 'play' || G.mode === 'intro', is: () => G.paused, key: 'KeyP' },
  menu: [{ label: () => (Sound.muted ? 'SOUND: OFF' : 'SOUND: ON'), key: 'KeyM', stay: true }],
  set: () => (['title', 'gameOver', 'victory'].includes(G.mode) ? 'menu' : 'play'),
  sets: {
    menu: { left: [], right: [] },
    play: {
      left: [{ pad: { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' }, diagonals: true }],
      right: [{ label: 'JUMP', key: 'Space', size: 'big' }],
    },
  },
});
