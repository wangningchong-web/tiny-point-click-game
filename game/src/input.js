// Lanternlight — input: mouse hover and clicks, keyboard shortcuts, and the
// inventory strip. Hovering a hotspot shows its name and a pointer cursor; a click
// asks the world what that hotspot does.

import { hotspotAt, clickHotspot, clickInventory } from './world.js';
import { W, H } from './config.js';

const SLOT_BOXES = [
  { id: 'lantern', x: 20, y: 640, w: 66, h: 66 },
  { id: 'letter', x: 96, y: 640, w: 66, h: 66 },
];

export function installInput(canvas, state, onAction) {
  function toScene(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * W,
      y: ((event.clientY - rect.top) / rect.height) * H,
    };
  }

  canvas.addEventListener('pointermove', (event) => {
    const p = toScene(event);
    state.mouse = p;
    state.hover = hotspotAt(p.x, p.y);
    canvas.style.cursor = state.hover ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerleave', () => {
    state.hover = null;
    canvas.style.cursor = 'default';
  });

  canvas.addEventListener('pointerdown', (event) => {
    const p = toScene(event);
    state.mouse = p;
    const hit = hotspotAt(p.x, p.y);
    if (hit) {
      clickHotspot(state, hit);
      onAction(hit);
      return;
    }
    for (const box of SLOT_BOXES) {
      if (p.x >= box.x && p.x <= box.x + box.w && p.y >= box.y && p.y <= box.y + box.h) {
        clickInventory(state, box.id);
        onAction(box.id);
        return;
      }
    }
  });

  // Keyboard: 1 oil can, 2 flint, 3 lamp, 4 Tomas, 5 Mira; L reads the letter.
  window.addEventListener('keydown', (event) => {
    const keys = { 1: 'oilCan', 2: 'flint', 3: 'lamp', 4: 'tomas', 5: 'mira' };
    if (keys[event.key]) {
      clickHotspot(state, keys[event.key]);
      onAction(keys[event.key]);
    } else if (event.key === 'l' || event.key === 'L') {
      clickInventory(state, 'letter');
      onAction('letter');
    }
  });
}
