// SUIT TARGETING ASSIST, on a touch screen only (../touch.js). One thumb has
// to look AND fire there, so the suit helps with the last few degrees:
//
//   - with your sights near an enemy you could hit, it LOCKS: brackets close
//     in round the crosshair (hud.js), red once your sights are on it;
//   - while you're doing something (looking, walking or firing) it EASES your
//     view onto the target. It never turns you when your hands are still;
//   - looking slows down while you're locked, so you don't sweep straight past.
//
// It only moves your view. Shots still go where the crosshair is, and stray
// as they always did (combat.js), so nothing here can hit for you.
// Swipe away from a target and the easing stops at once: you're in charge.
// It never locks on to what you couldn't know was there: walls and glass
// block it, as do things asleep or waiting to surprise you, and a stalker
// that's only a shimmer in the dark.

const ASSIST_RANGE = 12;       // cells: further than this it doesn't lock
const ASSIST_ANGLE = 0.16;     // radians either side of your sights that it locks within (about 9 degrees)
const ASSIST_KEEP = 0.22;      // ...and that it keeps a lock within, so it doesn't flicker at the edge
const ASSIST_EASE = 6;         // how briskly it eases: this share of what's left, per second
const ASSIST_MAX_TURN = 0.9;   // ...but never faster than this, in radians per second (an arrow key turns at 2.5)
const ASSIST_LOOK = 0.55;      // a swipe turns you this much as far while locked
const ASSIST_BODY = 0.22;      // cells: sights within this of the middle of a target count as on it
const ASSIST_CLOSE_TIME = 0.15; // seconds the brackets take to close in
const ASSIST_FRAME = 0.42;     // cells: how far out from its middle the brackets frame a target
const ASSIST_RED = [255, 48, 48]; // brighter than HUD_WARN, to show up against a robot

// thing: the enemy, drone, larva or root locked on to, or null. onTarget: are your sights on it.
// time: seconds since it locked. swipe: how far the finger moved since last frame (touch-setup.js).
const targeting = { thing: null, onTarget: false, time: 0, swipe: 0 };

// A finger has slid sideways, by dx mouse pixels' worth: how much of it should turn you?
function assistedLook(dx) {
  targeting.swipe += dx;
  return targeting.thing ? dx * ASSIST_LOOK : dx;
}

// Everything that could be locked on to.
function assistCandidates() {
  return [
    ...enemies.filter((e) => !['dead', 'dormant', 'offline'].includes(e.state) && (e.type !== 'stalker' || stalkerVisibility(e) > 0)),
    ...drones.filter((d) => d.state !== 'waiting'),
    ...larvae.filter((l) => l.state !== 'waiting'),
    ...roots.filter((r) => ['rising', 'standing', 'holding'].includes(r.state)), // ambush.js
  ];
}

// The candidate nearest your sights, if any is near enough and in the clear.
// The one already locked wins unless another is clearly nearer the middle.
function findAssistTarget() {
  let best = null, bestOff = Infinity;
  for (const thing of assistCandidates()) {
    const dx = thing.x - player.x, dy = thing.y - player.y;
    const off = Math.abs(angleDiff(Math.atan2(dy, dx), player.angle));
    const current = thing === targeting.thing;
    if (Math.hypot(dx, dy) > ASSIST_RANGE || off > (current ? ASSIST_KEEP : ASSIST_ANGLE)) continue;
    const score = current ? off * 0.6 : off;
    if (score >= bestOff) continue;
    if (!clearLine(player.x, player.y, thing.x, thing.y) || glassInTheWay(player.x, player.y, thing.x, thing.y)) continue; // explosions.js, panels.js
    best = thing;
    bestOff = score;
  }
  return best;
}

// Once a frame, after you've moved (main.js).
function updateTargeting(dt) {
  const swipe = targeting.swipe;
  targeting.swipe = 0;
  const thing = byTouch(false, true) ? findAssistTarget() : null;
  targeting.time = thing && thing === targeting.thing ? targeting.time + dt : 0;
  targeting.thing = thing;
  targeting.onTarget = false;
  if (!thing) return;
  const dx = thing.x - player.x, dy = thing.y - player.y;
  let off = angleDiff(Math.atan2(dy, dx), player.angle); // how far to turn to face it, + is to the right
  const busy = swipe !== 0 || player.moving || triggerHeld();
  if (busy && swipe * off >= 0) { // not while you're swiping away from it
    const most = ASSIST_MAX_TURN * dt;
    const turn = Math.max(-most, Math.min(most, off * Math.min(1, ASSIST_EASE * dt)));
    player.angle += turn;
    off -= turn;
  }
  targeting.onTarget = Math.abs(off) <= Math.atan2(ASSIST_BODY, Math.hypot(dx, dy));
}

// The brackets round the crosshair (hud.js): they close in as it locks to frame
// the target, so they're bigger the nearer it is, and go red once you're on it.
function drawTargetBrackets(pixels) {
  if (!targeting.thing) return;
  const dist = Math.hypot(targeting.thing.x - player.x, targeting.thing.y - player.y);
  const frame = Math.max(8, Math.min(36, Math.round(ASSIST_FRAME * PROJ_DIST / dist)));
  const gap = frame + Math.round(8 * Math.max(0, 1 - targeting.time / ASSIST_CLOSE_TIME));
  const colour = targeting.onTarget ? ASSIST_RED : HUD_GREEN;
  const cx = SCREEN_W / 2, cy = SCREEN_H / 2;
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (let i = 0; i < 5; i++) {
    putPixel(pixels, cx + sx * (gap - i), cy + sy * gap, colour);
    putPixel(pixels, cx + sx * gap, cy + sy * (gap - i), colour);
  }
}
