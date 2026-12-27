// The touch buttons for iPhone and iPad (see ../touch.js): the left thumb walks,
// the right thumb slides anywhere to look, and FIRE turns the view too if you
// slide off it, so you can shoot and track at once.

const TOUCH_LOOK = 3.5; // a finger moves less than a mouse, so each pixel of it counts for more

touchUI.setup({
  stage: document.getElementById('wrap'),
  picture: screenCanvas,
  ratio: SCREEN_W / SCREEN_H,
  audio: () => (paused || audio.ctx === 'unavailable' ? null : audio.ctx), // pausing silences the sound on purpose
  look: (dx) => { if (game.state === 'playing' && !paused) mouseTurn += assistedLook(dx * TOUCH_LOOK); /* targeting.js */ },
  tap: () => (game.state === 'dead' ? 'KeyR' : game.state !== 'playing' ? 'Enter' : paused ? 'KeyP' : null),
  pause: { can: () => game.state === 'playing', is: () => paused, key: 'KeyP' },
  menu: [
    { label: () => (audio.muted ? 'SOUND: OFF' : 'SOUND: ON'), key: 'KeyN', stay: true },
    { label: () => (music.on ? 'MUSIC: ON' : 'MUSIC: OFF'), key: 'KeyU', stay: true },
    { label: 'CONTROLS', act: () => {}, keepPaused: true, show: () => paused }, // the pause screen shows them (pause.js)
  ],
  set: () => (game.state !== 'playing' ? 'menu' : paused ? 'paused' : 'play'),
  sets: {
    menu: { left: [], right: [] },
    play: {
      left: [{ pad: { up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD' }, diagonals: true }],
      right: [
        { label: 'SCAN', key: 'KeyX', size: 'small', top: true, show: () => player.scanner, lit: () => player.scanning },
        // the special rounds you've found (ammo.js)
        ...AMMO_ORDER.map((type) => ({ label: { standard: 'STD', incendiary: 'BURN', piercing: 'PIERCE' }[type], key: 'Digit' + AMMO_TYPES[type].key, size: 'small',
          show: () => player.found.length > 0 && (type === 'standard' || player.found.includes(type)), lit: () => player.loaded === type })),
        { label: 'FIRE', key: 'ArrowUp', size: 'big', slide: true },
      ],
    },
    paused: { left: [], right: [{ label: 'CARRY ON', key: 'KeyP', size: 'big' }] },
  },
});
