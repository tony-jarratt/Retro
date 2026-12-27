'use strict';

// The touch buttons for iPhone and iPad (see ../touch.js). A finger on the board is the mouse: tap to choose, or hold
// and slide to look at cards and pets without choosing.
touchUI.setup({
  stage: canvas,
  ratio: 1024 / 688,
  audio: () => Sound.ctx,
  mouse: { press: 'lift', peek: () => app.mode === 'play' && (!app.overlay || app.overlay.kind === 'spellbook') },
  menu: [{ label: () => (Sound.muted ? 'SOUND: OFF' : 'SOUND: ON'), stay: true, act: () => { Sound.muted = !Sound.muted; } }], // (M would type into a name)
  set: () => (app.mode === 'play' || app.mode === 'setup' ? app.mode : 'menu'),
  sets: {
    menu: { left: [], right: [] },
    setup: { left: [], right: [{ label: 'BACK', key: 'Escape', size: 'small', top: true }] },
    play: {
      left: [{ label: 'LET GO', key: 'Escape', show: () => app.showEndTurn && app.selected !== null }],
      right: [
        { label: 'NEXT PET', key: 'Tab', show: () => app.showEndTurn },
        { label: 'END TURN', key: 'Space', size: 'big', show: () => app.showEndTurn },
      ],
    },
  },
});
