// Lanternlight — boot and the frame loop. The canvas is fixed at 1280 x 720 and
// scaled by CSS; the loop advances the animation clock (unless a screenshot scene
// froze it) and repaints the harbour. window.__lantern exposes the state for
// play-testing: the tests click hotspots through it and read the errand's progress.

import { W, H } from './config.js';
import { newGame, clickHotspot, clickInventory } from './world.js';
import { drawScene } from './render.js';
import { installInput } from './input.js';
import { applyShotFromUrl } from './shots.js';
import { playClick, playPickup, playSpark, playIgnite } from './sound.js';

const canvas = document.getElementById('game');
canvas.width = W;
canvas.height = H;
const ctx = canvas.getContext('2d');

const state = newGame();
const shot = applyShotFromUrl(state, window.location.href);

const SOUNDS = {
  oilCan: playPickup,
  flint: playSpark,
  lamp: playIgnite,
  tomas: playClick,
  mira: playClick,
  lantern: playClick,
  letter: playClick,
};

installInput(canvas, state, (what) => {
  const play = SOUNDS[what];
  if (play) play();
});

// The clock: screenshots freeze it; live play runs it from the first frame.
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!state.frozen) state.t += dt;
  drawScene(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Test hook: read the errand, click a hotspot, or jump to a screenshot scene.
window.__lantern = {
  state,
  shot,
  click: (id) => clickHotspot(state, id),
  inventory: (item) => clickInventory(state, item),
};
