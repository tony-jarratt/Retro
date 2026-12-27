// The touch buttons for iPhone and iPad (see ../touch.js).
const TOUCH_RACING = ['countdown', 'racing', 'pit'];   // one set of buttons for all three, so the gas can be held through the lights
const TOUCH_RESULTS = ['finished', 'standings', 'champion', 'trophy'];
touchUI.setup({
  stage: canvas,
  ratio: 4 / 3,
  audio: () => sound.ctx,
  tap: () => (TOUCH_RESULTS.includes(raceState) ? 'Enter' : null),
  pause: { can: () => TOUCH_RACING.includes(raceState), is: () => paused, key: 'Escape' },
  menu: [
    { label: () => (sound.muted ? 'SOUND: OFF' : 'SOUND: ON'), key: 'KeyM', stay: true },
    { label: () => (championship ? 'QUIT CHAMPIONSHIP' : 'QUIT RACE'), sure: true, show: () => paused, act: () => resetRace() },
  ],
  set: () => (paused ? 'menu' : TOUCH_RACING.includes(raceState) ? 'race' : TOUCH_RESULTS.includes(raceState) ? 'results' : 'menu'),
  sets: {
    menu: {
      left: [{ pad: { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' } }],
      right: [{ label: 'BACK', key: 'Escape', show: () => paused || raceState === 'track' }, { label: 'SELECT', key: 'Enter', size: 'big' }],
    },
    race: {
      left: [{ pad: { left: 'ArrowLeft', right: 'ArrowRight' } }],
      right: [
        // the tyres waiting at the next pit stop
        ...COMPOUND_ORDER.map((id, i) => ({ label: COMPOUNDS[id].name, key: 'Digit' + (i + 1), size: 'small', show: () => session === 'race', lit: () => pitTyreChoice === id })),
        { label: 'GUN', key: 'Space', show: () => PIT_MINIGAME && raceState === 'pit' },
        { label: 'BRAKE', key: 'ArrowDown' },
        { label: 'GAS', key: 'ArrowUp', size: 'big' },
      ],
    },
    results: {
      left: [{ label: 'QUIT', key: 'Escape', sure: true, show: () => raceState === 'standings' }],
      right: [{ label: 'NEXT', key: 'Enter', size: 'big' }],
    },
  },
});
