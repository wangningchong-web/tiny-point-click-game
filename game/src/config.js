// Lanternlight — every tuning number, colour and line of text the game uses.
// The scene is one painted harbour at dusk, 1280 x 720: cottage porch on the left,
// the lighthouse on the rocky point at the right, the sea and the boats between them.

export const W = 1280;
export const H = 720;

// Dusk palette: indigo sky, amber horizon, warm lamplight against cold sea.
export const PALETTE = {
  skyTop: '#1b2340',
  skyMid: '#3a3f66',
  skyLow: '#c96f3f',
  horizon: '#e8a35c',
  moon: '#f6ead0',
  seaDeep: '#1d3247',
  seaMid: '#2c4a63',
  seaLight: '#e8a35c',
  rockDark: '#23202e',
  rockLight: '#4a4457',
  lighthouseWhite: '#f2e8d5',
  lighthouseRed: '#a63d2f',
  lampGlow: '#ffd98a',
  cottageWall: '#c99a5b',
  cottageRoof: '#6e3b2e',
  windowGlow: '#ffca6a',
  pathStone: '#8d8578',
  grass: '#3d5a3a',
  miraCoat: '#2e5d5a',
  miraScarf: '#c23b2e',
  miraSkin: '#e8b98d',
  miraHair: '#4a2f22',
  tomasCoat: '#c9a227',
  tomasBeard: '#d8d2c4',
  gold: '#e8b34b',
  ink: '#14101e',
  panel: 'rgba(16, 12, 28, 0.82)',
  panelEdge: '#e8b34b',
};

// Hotspots the player can click. x/y/w/h are scene pixels; label is the hover tooltip.
export const HOTSPOTS = {
  oilCan:   { x: 136, y: 506, w: 112, h: 86,  label: 'Oil can',        kind: 'item' },
  flint:    { x: 318, y: 566, w: 92,  h: 46,  label: 'Flint stone',    kind: 'item' },
  lamp:     { x: 1022, y: 96, w: 132, h: 118, label: 'Lighthouse lamp', kind: 'goal' },
  tomas:    { x: 712, y: 400, w: 116, h: 172, label: 'Old Tomas',      kind: 'talk' },
  mira:     { x: 392, y: 408, w: 104, h: 172, label: 'Mira',           kind: 'talk' },
};

// Where the characters stand (feet) and the boats float.
export const PLACES = {
  mira:  { x: 444, y: 580 },
  tomas: { x: 770, y: 575 },
  boatA: { x: 600, y: 415 },
  boatB: { x: 872, y: 452 },
};

// Inventory: Mira starts with these two objects, and they stay in the strip all game.
export const ITEMS = {
  lantern: { name: 'Pocket lantern', hint: 'Grandmother’s brass lantern. It burns oil, and it burns bright.' },
  letter:  { name: 'Gran’s letter',  hint: '“The light is a promise, Mira. Keep it.”' },
};

// Every line of dialogue in the game. Tomas remembers what Mira has done:
// his greeting changes once she has the oil, and again once the lamp is lit.
export const LINES = {
  intro:   { who: 'Old Tomas', text: 'The lamp’s dark, Mira. Without it the boats can’t find the harbour.' },
  oil:     { who: 'Mira', text: 'Oil — the lamp drinks this. Grandmother always kept a spare can by the door.' },
  oilAgain:{ who: 'Mira', text: 'The can is empty now. The lantern has had its fill.' },
  flintEarly: { who: 'Mira', text: 'Flint. No good yet — a dry wick only smokes.' },
  flint:   { who: 'Mira', text: 'One good spark, and the light comes home.' },
  flintAgain: { who: 'Mira', text: 'The flint is warm from the strike. The lantern is lit.' },
  lampEarly:  { who: 'Mira', text: 'The lamp is cold and dark. Oil first, then a spark.' },
  lampReady:  { who: 'Mira', text: 'The lantern is lit. Time to wake the big lamp.' },
  lampLit: { who: 'Mira', text: 'The light is home.' },
  tomasOil:   { who: 'Old Tomas', text: 'You got the oil, then? Your grandmother used to say: a keeper’s hands never shake.' },
  tomasSpark: { who: 'Old Tomas', text: 'A spark, is it? Mind the wind, girl. It likes to steal a flame.' },
  tomasLit:   { who: 'Old Tomas', text: 'There she is. The light’s home, Mira. The boats are turning.' },
  tomasIdle:  { who: 'Old Tomas', text: 'Forty years I’ve watched this light. It never once let a boat down.' },
  miraHint:   { who: 'Mira', text: 'Oil by the door, flint by the steps, and the lamp up top. That’s the whole errand.' },
  miraLit:    { who: 'Mira', text: 'Gran would have liked this evening. The sea, the light, all of it.' },
  letter:  { who: 'Gran’s letter', text: '“Mira — the light is a promise. Keep it, and it will keep the harbour.”' },
  lanternEmpty: { who: 'Mira', text: 'My pocket lantern. Empty for now — it needs oil.' },
  lanternFull:  { who: 'Mira', text: 'Full of oil, wick trimmed. It only wants a spark.' },
  lanternLit:   { who: 'Mira', text: 'Its flame is steady. The big lamp is waiting.' },
  win:     { who: '', text: 'The light is home.' },
};

export const OBJECTIVE = {
  start: 'Relight the lighthouse lamp before the boats come home.',
  oil: 'The lantern is full. Find a spark — flint by the steps.',
  spark: 'The lantern is lit. Wake the big lamp.',
  lit: 'The light is home.',
};

// Screenshot scenes (?shot=start|play|end|tomas). Each one fixes the world state and
// the animation clock so the same URL always renders the same picture.
export const SHOTS = {
  start: { oil: false, spark: false, lit: false, metTomas: false, line: 'intro', t: 4.2 },
  play:  { oil: true,  spark: false, lit: false, metTomas: true,  line: 'flint', t: 9.6 },
  end:   { oil: true,  spark: true,  lit: true,  metTomas: true,  line: 'tomasLit', t: 16.0 },
  tomas: { oil: true,  spark: false, lit: false, metTomas: true,  line: 'tomasOil', t: 7.1 },
};
