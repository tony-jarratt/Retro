'use strict';

// The touch buttons for iPhone and iPad (see ../touch.js). A finger on the board is the mouse: tap to choose, or hold
// and slide to look at cards and pets without choosing.
const TOUCH_SOUND = { label: () => (Sound.muted ? 'SOUND OFF' : 'SOUND ON'), key: 'KeyM', size: 'small', top: true };
touchUI.setup({
  stage: canvas,
  ratio: 1024 / 688,
  audio: () => Sound.ctx,
  mouse: { press: 'lift', peek: () => app.mode === 'play' && (!app.overlay || app.overlay.kind === 'spellbook') },
  set: () => (app.mode === 'play' || app.mode === 'setup' ? app.mode : 'menu'),
  sets: {
    menu: { left: [], right: [TOUCH_SOUND] },
    setup: { left: [], right: [{ label: 'BACK', key: 'Escape', size: 'small', top: true }] }, // (M would type into a name here)
    play: {
      left: [{ label: 'LET GO', key: 'Escape', show: () => app.showEndTurn && app.selected !== null }],
      right: [
        TOUCH_SOUND,
        { label: 'NEXT PET', key: 'Tab', show: () => app.showEndTurn },
        { label: 'END TURN', key: 'Space', size: 'big', show: () => app.showEndTurn },
      ],
    },
  },
});
