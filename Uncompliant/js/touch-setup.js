'use strict';

// The touch buttons for iPhone and iPad (see ../touch.js). A finger on the map is the mouse: tap to choose, drag to
// scroll a big map, or hold still to look at a hex or a target without choosing it.
const touchAsking = () => game.mode === 'move-ask' || game.mode === 'fire-ask';
const touchFiring = () => game.mode === 'fire-ask';
touchUI.setup({
  stage: canvas,
  ratio: 1024 / 688,
  mouse: { press: 'start', peek: touchAsking, afterPeek: () => { game.suppressClick = false; } },
  set: () => (game.mode === 'intro' || game.mode === 'bay' || inMenu() ? 'menu' : game.mode === 'result' ? 'result' : 'play'),
  sets: {
    menu: { left: [{ label: 'BACK', key: 'Escape', size: 'small', top: true, show: () => ['select', 'story', 'briefing'].includes(game.mode) }], right: [] },
    play: {
      left: [
        { label: 'NEW BATTLE', key: 'KeyN', size: 'small', top: true, sure: true, show: () => !game.encounter },
        { label: 'START AGAIN', key: 'KeyN', size: 'small', top: true, sure: true, show: () => !!game.encounter },
        { label: 'MECH BAY', key: 'KeyB', size: 'small', top: true, sure: true, show: () => !game.encounter },
        { label: 'SELF DESTRUCT', key: 'KeyK', size: 'small', sure: true, show: touchFiring },
        { label: 'FAST', key: 'KeyF', show: () => !touchAsking() },
      ],
      right: [
        { label: 'MAP', key: 'KeyM', size: 'small', top: true, show: scrollable, lit: () => game.showMini },
        { label: 'UNDO', key: 'Backspace', show: touchFiring },
        { label: 'NEXT TARGET', key: 'Tab', show: touchFiring },
        { label: 'LOCK', key: 'Enter', show: () => touchFiring() && !!plannerQuestion(game.planner).cursor },
        { label: () => (touchFiring() ? 'SKIP' : 'STAY'), key: 'Space', size: 'big', show: touchAsking },
      ],
    },
    result: {
      left: [
        { label: 'REPLAY', key: 'KeyR' },
        { label: 'MECH BAY', key: 'KeyB', show: () => !game.encounter },
        { label: 'NEW MAP', key: 'KeyM', show: () => !game.encounter },
        { label: 'STORY', key: 'Escape', show: () => !!game.encounter },
      ],
      right: [{ label: () => (!game.encounter ? 'NEW BATTLE' : game.state.winner === 'player' ? 'DEBRIEF' : 'TRY AGAIN'), key: 'Enter', size: 'big' }],
    },
  },
});
