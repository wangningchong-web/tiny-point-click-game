// Lanternlight — screenshot scenes: ?shot=start|play|end|tomas fixes the errand's
// state and freezes the animation clock, so a screenshot URL always renders the
// same picture. The game itself never reads the query string during play.

import { applyShot } from './world.js';

export function shotFromUrl(url) {
  const name = new URL(url, 'http://localhost').searchParams.get('shot');
  return name || null;
}

export function applyShotFromUrl(state, url) {
  const name = shotFromUrl(url);
  if (!name) return null;
  return applyShot(state, name);
}
