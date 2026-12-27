'use strict';

// The games on the menu, in the order they appear: by the year of the game that inspired each, then Uncompliant.
// To add a game: put its folder (with an index.html inside) next to this file, add a screenshot
// to thumbs/, then add one entry below. Every field is required; the menu shows an error naming
// the entry if one is missing or wrong.
//   id       short unique name (letters and numbers)
//   title    shown on the card
//   folder   the game's folder, ending in "/" (the menu opens its index.html)
//   tag      the genre label on the card (a word or two, shown in capitals)
//   blurb    one or two sentences
//   players  who can play, e.g. '1 PLAYER' or '1-4 PLAYERS'
//   controls what you press, shown on the card (a touch screen shows TOUCH instead)
//   accent   the card's highlight colour, as #rrggbb
//   thumb    screenshot path, about 600 pixels wide
//   inspiredBy (optional) the game that inspired it, with its year so it can be looked up, shown as a credit
const GAMES = [
  {
    id: 'lights',
    title: 'Fairy Lights War',
    folder: 'Lights/',
    tag: 'Strategy',
    blurb: 'One-minute battles fought with fairy lights that live and die by the rules of Life. Send marching elves, drop a new toy every level and out-glow your rival.',
    players: '1-2 PLAYERS',
    controls: 'MOUSE OR TOUCH',
    accent: '#ffc247',
    thumb: 'thumbs/lights.jpg',
    inspiredBy: "Conway's Game of Life (1970)",
  },
  {
    id: 'elf',
    title: 'Always Time for a Bow',
    folder: 'Elf/',
    tag: 'Platformer',
    blurb: 'A flip-screen Christmas Eve dash. Collect the wrapping kit, wrap the presents and slip past dogs, cats, children and parents.',
    players: '1 PLAYER',
    controls: 'ARROWS / WASD + SPACE',
    accent: '#ff5a64',
    thumb: 'thumbs/elf.jpg',
    inspiredBy: 'Chuckie Egg (1983)',
  },
  {
    id: 'atomic',
    title: 'Atomic Castle',
    folder: 'Atomic/',
    tag: 'Puzzle adventure',
    blurb: 'A 1950s rocket castle in the style of the 1984 Filmation games. Thirty rooms, lifts, crushers and crumbling bridges: find nine missing rocket parts before the saucers land.',
    players: '1 PLAYER',
    controls: 'ARROWS / WASD + SPACE, P PAUSE',
    accent: '#ffa23a',
    thumb: 'thumbs/atomic.jpg',
    inspiredBy: 'Knight Lore (1984)',
  },
  {
    id: 'mayhem',
    title: 'Mayhem Academy',
    folder: 'Mayhem/',
    tag: 'Wizard battle',
    blurb: 'Wizard school with zero supervision. Summon feral pets, hurl custard pies and wreck each other. Last pupil standing wins. Up to four players, plus computer pupils.',
    players: '1-4 PLAYERS + COMPUTER',
    controls: 'MOUSE + KEYS',
    accent: '#b57aff',
    thumb: 'thumbs/mayhem.jpg',
    inspiredBy: 'Chaos: The Battle of Wizards (1985)',
  },
  {
    id: 'oldstones',
    title: 'Old Stones',
    folder: 'God/',
    tag: 'God game',
    blurb: 'Raise and lower the land so your people can settle it, then raise ancient stones to lead them against a dark god. Five lands of floods, quakes, volcanoes and sheep.',
    players: '1 PLAYER',
    controls: 'MOUSE + 1-5 POWERS, H HELP',
    accent: '#f0d040',
    thumb: 'thumbs/oldstones.jpg',
    inspiredBy: 'Populous (1989)',
  },
  {
    id: 'p1',
    title: 'P1 Racer',
    folder: 'P1/',
    tag: 'Racing',
    blurb: 'Overhead retro racing on six circuits. Qualify, pick your tyres, make your pit stops and chase the championship.',
    players: '1 PLAYER',
    controls: 'ARROWS / WASD',
    accent: '#2fd8c8',
    thumb: 'thumbs/p1.jpg',
    inspiredBy: 'Micro Machines (1991)',
  },
  {
    id: 'veridian',
    title: 'Veridian',
    folder: 'FPS/',
    tag: 'Shooter',
    blurb: 'Fight your way up a sealed corporate complex in an armoured suit: security robots in the sublevels, bred creatures in the lab, infected office staff at head office. Then take the lift.',
    players: '1 PLAYER',
    controls: 'WASD + MOUSE, P PAUSE',
    accent: '#78ff96',
    thumb: 'thumbs/veridian.jpg',
    inspiredBy: 'Wolfenstein 3D (1992)',
  },
  {
    id: 'uncompliant',
    title: 'Uncompliant',
    folder: 'Uncompliant/',
    tag: 'Mech tactics',
    blurb: 'Hex-grid mech battles. Lead a squad of three rebel pilots through a seven-mission breakout against the Consortium, or build your own squad in free play.',
    players: '1 PLAYER',
    controls: 'MOUSE + ARROWS / WASD',
    accent: '#4aa8ff',
    thumb: 'thumbs/uncompliant.jpg',
  },
  // Cocoa Cascade is hidden from the menu while it's in development. Uncomment to restore.
  // {
  //   id: 'cocoa',
  //   title: 'Cocoa Cascade',
  //   folder: 'Cocoa/',
  //   tag: 'Puzzle',
  //   blurb: 'A runaway chocolate factory. Place a few helpers, then pour: deflect, pipe, set and melt the flow until the vat fills.',
  //   players: '1 PLAYER',
  //   controls: 'MOUSE + KEYS',
  //   accent: '#c8814a',
  //   thumb: 'thumbs/cocoa.jpg',
  //   inspiredBy: 'Lemmings (1991)',
  // },
  // St Ghoulsby's Infirmary is hidden from the menu while its gameplay is redesigned. Uncomment to restore.
  // {
  //   id: 'clinic',
  //   title: 'St Ghoulsby\'s Infirmary',
  //   folder: 'Clinic/',
  //   tag: 'Hospital sim',
  //   blurb: 'A hospital for the unwell undead. Build rooms, hire mad doctors and ghost nurses, and cure sunburnt vampires and unravelling mummies. Rude patients get turned to stone by Medusa on reception.',
  //   players: '1 PLAYER',
  //   controls: 'MOUSE, SPACE PAUSE, 1-3 SPEED',
  //   accent: '#7ad84a',
  //   thumb: 'thumbs/clinic.jpg',
  //   inspiredBy: 'Theme Hospital (1997)',
  // },
];
