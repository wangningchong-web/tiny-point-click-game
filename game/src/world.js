// Lanternlight — the world: game state, the errand's logic, and what each click does.
// One scene, one errand: oil, then flint, then the lamp. Old Tomas remembers every
// step, and his lines change as Mira makes progress.

import { HOTSPOTS, ITEMS, LINES, OBJECTIVE, SHOTS } from './config.js';

export function newGame() {
  return {
    // The errand's three steps.
    oil: false,      // the lantern has been filled from the oil can
    spark: false,    // the flint has struck the lantern alight
    lit: false,      // the lighthouse lamp is burning
    metTomas: false, // Mira has spoken to Old Tomas at least once
    won: false,
    winAt: 0,        // animation clock when the lamp was lit
    // What the dialogue bar shows right now.
    line: LINES.intro,
    // Inventory: the lantern changes state; the letter never leaves the strip.
    lantern: 'empty', // 'empty' | 'full' | 'lit'
    // Pointer state, set by input.js.
    hover: null,     // hotspot id under the cursor, or null
    mouse: { x: 0, y: 0 },
    // A short-lived toast for pickups ("Oil collected").
    toast: null,
    toastAt: 0,
    // Animation clock in seconds; shots.js freezes it for screenshots.
    t: 0,
    frozen: false,
  };
}

// Which hotspot, if any, covers a scene point. Talk targets count before the goal
// lamp so Tomas and Mira stay clickable where their boxes overlap the lighthouse.
export function hotspotAt(x, y) {
  for (const id of ['mira', 'tomas', 'oilCan', 'flint', 'lamp']) {
    const h = HOTSPOTS[id];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return id;
  }
  return null;
}

function say(state, line) {
  state.line = line;
}

function toast(state, text) {
  state.toast = text;
  state.toastAt = state.t;
}

// The current objective line for the top bar.
export function objective(state) {
  if (state.lit) return OBJECTIVE.lit;
  if (state.spark) return OBJECTIVE.spark;
  if (state.oil) return OBJECTIVE.oil;
  return OBJECTIVE.start;
}

// Old Tomas answers from memory: his greeting depends on how far Mira has come.
export function tomasLine(state) {
  if (state.lit) return LINES.tomasLit;
  if (state.spark) return LINES.tomasSpark;
  if (state.oil) return LINES.tomasOil;
  return state.metTomas ? LINES.tomasIdle : LINES.intro;
}

export function clickHotspot(state, id) {
  if (!id || state.won) return;
  switch (id) {
    case 'oilCan': {
      if (state.oil) { say(state, LINES.oilAgain); break; }
      state.oil = true;
      state.lantern = 'full';
      say(state, LINES.oil);
      toast(state, 'Oil collected — the lantern is full');
      break;
    }
    case 'flint': {
      if (state.spark) { say(state, LINES.flintAgain); break; }
      if (!state.oil) { say(state, LINES.flintEarly); break; }
      state.spark = true;
      state.lantern = 'lit';
      say(state, LINES.flint);
      toast(state, 'Spark struck — the lantern is lit');
      break;
    }
    case 'lamp': {
      if (state.lit) { say(state, LINES.lampLit); break; }
      if (!state.spark) { say(state, state.oil ? LINES.lampReady : LINES.lampEarly); break; }
      state.lit = true;
      state.won = true;
      state.winAt = state.t;
      say(state, LINES.tomasLit);
      toast(state, 'The lighthouse lamp is lit');
      break;
    }
    case 'tomas': {
      state.metTomas = true;
      say(state, tomasLine(state));
      break;
    }
    case 'mira': {
      say(state, state.lit ? LINES.miraLit : LINES.miraHint);
      break;
    }
  }
}

// Clicking an inventory slot reads the object: the letter opens its text, the
// lantern reports its state. The strip always holds exactly these two objects.
export function clickInventory(state, item) {
  if (item === 'letter') { say(state, LINES.letter); return; }
  if (item === 'lantern') {
    say(state, state.lantern === 'lit' ? LINES.lanternLit
      : state.lantern === 'full' ? LINES.lanternFull : LINES.lanternEmpty);
  }
}

// Inventory slots for the strip, left to right.
export function inventorySlots(state) {
  return [
    { id: 'lantern', name: ITEMS.lantern.name, state: state.lantern },
    { id: 'letter', name: ITEMS.letter.name, state: 'kept' },
  ];
}

// A screenshot scene: fixed errand state, a fixed line and a frozen animation clock.
export function applyShot(state, name) {
  const shot = SHOTS[name] || SHOTS.start;
  state.oil = shot.oil;
  state.spark = shot.spark;
  state.lit = shot.lit;
  state.metTomas = shot.metTomas;
  state.lantern = shot.lit || shot.spark ? 'lit' : shot.oil ? 'full' : 'empty';
  state.won = shot.lit;
  state.winAt = shot.lit ? 0 : 0;
  state.line = LINES[shot.line];
  state.t = shot.t;
  state.frozen = true;
  state.hover = null;
  state.toast = null;
  return name in SHOTS ? name : 'start';
}
