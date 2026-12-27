'use strict';

// The touch buttons for iPhone and iPad (see ../touch.js).
touchUI.setup({
  stage: canvas,
  ratio: 1024 / 688,
  audio: () => Sound.ctx,
  tap: () => (['title', 'gameOver', 'victory'].includes(G.mode) ? 'Enter' : G.paused ? 'KeyP' : null),
  set: () => (['title', 'gameOver', 'victory'].includes(G.mode) ? 'menu' : 'play'),
  sets: {
    menu: { left: [], right: [{ label: () => (Sound.muted ? 'SOUND OFF' : 'SOUND ON'), key: 'KeyM', size: 'small', top: true }] },
    play: {
      left: [{ pad: { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' }, diagonals: true }],
      right: [
        { label: 'PAUSE', key: 'KeyP', size: 'small', top: true, lit: () => G.paused },
        { label: () => (Sound.muted ? 'SOUND OFF' : 'SOUND ON'), key: 'KeyM', size: 'small', top: true },
        { label: 'JUMP', key: 'Space', size: 'big' },
      ],
    },
  },
});
