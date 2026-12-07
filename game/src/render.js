// Lanternlight — the painter: every pixel of the harbour at dusk is drawn here with
// canvas shapes and gradients, no image files. One scene, painted in layers: sky,
// sea, boats, rocks, lighthouse, cottage, characters, hotspots, then the HUD.

import { W, H, PALETTE, HOTSPOTS, PLACES, LINES } from './config.js';
import { objective, inventorySlots } from './world.js';
import { scatter } from './random.js';

const P = PALETTE;

// Fixed scatters so the sky and sea are identical on every load.
const STARS = scatter(7, 90, 20, 10, 1260, 300);
const SHIMMER = scatter(21, 60, 30, 390, 1250, 545);
const GRAIN = scatter(99, 2600, 0, 0, W, H);

let grainCanvas = null;
function grain(ctx) {
  if (!grainCanvas) {
    grainCanvas = document.createElement('canvas');
    grainCanvas.width = W;
    grainCanvas.height = H;
    const g = grainCanvas.getContext('2d');
    for (const p of GRAIN) {
      g.fillStyle = p.r > 0.5 ? 'rgba(255,235,200,0.05)' : 'rgba(0,0,10,0.06)';
      g.fillRect(p.x, p.y, 1.4, 1.4);
    }
  }
  ctx.drawImage(grainCanvas, 0, 0);
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

function glow(ctx, x, y, radius, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.globalAlpha = 1;
}

export function drawScene(ctx, state) {
  const t = state.t;
  drawSky(ctx, t);
  drawSea(ctx, state, t);
  drawHeadland(ctx);
  drawBoats(ctx, state, t);
  drawRocks(ctx);
  drawLighthouse(ctx, state, t);
  drawCottage(ctx, state, t);
  drawPath(ctx);
  drawMira(ctx, state, t);
  drawTomas(ctx, state, t);
  drawHotspots(ctx, state, t);
  drawTopBar(ctx, state);
  drawBottomPanel(ctx, state);
  drawToast(ctx, state);
  if (state.won) drawWinBanner(ctx, state);
  vignette(ctx);
  grain(ctx);
}

// ---- sky ----

function drawSky(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 400);
  g.addColorStop(0, P.skyTop);
  g.addColorStop(0.55, P.skyMid);
  g.addColorStop(0.85, P.skyLow);
  g.addColorStop(1, P.horizon);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 400);
  // Stars, twinkling gently.
  for (const s of STARS) {
    const tw = 0.35 + 0.3 * Math.sin(t * 0.9 + s.r * 12);
    ctx.globalAlpha = Math.max(0.08, tw * (0.5 + s.r * 0.5));
    ctx.fillStyle = '#f6ead0';
    ctx.fillRect(s.x, s.y, s.r > 0.85 ? 2.4 : 1.6, s.r > 0.85 ? 2.4 : 1.6);
  }
  ctx.globalAlpha = 1;
  // The moon, low and full, with a soft halo.
  glow(ctx, 1010, 92, 120, 'rgba(246,234,208,0.35)', 0.8);
  ctx.fillStyle = P.moon;
  ellipse(ctx, 1010, 92, 34, 34);
  ctx.fill();
  ctx.fillStyle = 'rgba(210,190,160,0.5)';
  ellipse(ctx, 1000, 84, 7, 6);
  ctx.fill();
  ellipse(ctx, 1020, 100, 5, 4);
  ctx.fill();
}

// ---- sea and boats ----

function drawSea(ctx, state, t) {
  const g = ctx.createLinearGradient(0, 380, 0, 575);
  g.addColorStop(0, P.seaMid);
  g.addColorStop(1, P.seaDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, 380, W, 195);
  // Horizon glow where the sun has gone.
  glow(ctx, 640, 385, 420, 'rgba(232,163,92,0.30)', 0.7);
  // Shimmer strokes drifting with the swell.
  ctx.strokeStyle = 'rgba(232,163,92,0.35)';
  ctx.lineWidth = 2;
  for (const s of SHIMMER) {
    const wob = Math.sin(t * 0.7 + s.x * 0.02 + s.r * 9) * 6;
    ctx.globalAlpha = 0.12 + s.r * 0.25;
    ctx.beginPath();
    ctx.moveTo(s.x - 14 + wob, s.y);
    ctx.lineTo(s.x + 14 + wob, s.y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // The moon's road on the water.
  ctx.strokeStyle = 'rgba(246,234,208,0.28)';
  for (let i = 0; i < 7; i++) {
    const y = 396 + i * 20;
    const w = 26 + i * 12;
    ctx.globalAlpha = 0.3 - i * 0.03;
    ctx.beginPath();
    ctx.moveTo(1010 - w, y);
    ctx.lineTo(1010 + w, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // When the lamp is lit, its beam paints a road of light too.
  if (state.lit) {
    ctx.strokeStyle = 'rgba(255,217,138,0.4)';
    for (let i = 0; i < 6; i++) {
      const y = 400 + i * 22;
      const w = 30 + i * 14;
      ctx.globalAlpha = 0.34 - i * 0.04;
      ctx.beginPath();
      ctx.moveTo(1088 - w, y);
      ctx.lineTo(1088 + w, y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
}

function drawHeadland(ctx) {
  ctx.fillStyle = '#2a2740';
  ctx.beginPath();
  ctx.moveTo(0, 392);
  ctx.quadraticCurveTo(120, 350, 260, 384);
  ctx.quadraticCurveTo(360, 404, 430, 392);
  ctx.lineTo(430, 400);
  ctx.lineTo(0, 400);
  ctx.closePath();
  ctx.fill();
  // A far chapel on the headland, one lit window.
  ctx.fillStyle = '#221f33';
  ctx.fillRect(96, 352, 26, 34);
  ctx.beginPath();
  ctx.moveTo(92, 354);
  ctx.lineTo(109, 336);
  ctx.lineTo(126, 354);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.windowGlow;
  ctx.fillRect(105, 364, 7, 10);
}

function drawBoat(ctx, x, y, scale, t, phase, turning) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 0.8 + phase) * 3);
  ctx.rotate(turning ? -0.06 : Math.sin(t * 0.6 + phase) * 0.02);
  ctx.scale(scale, scale);
  // Hull.
  ctx.fillStyle = '#3a2a22';
  ctx.beginPath();
  ctx.moveTo(-52, 0);
  ctx.quadraticCurveTo(0, 14, 52, 0);
  ctx.lineTo(44, -12);
  ctx.lineTo(-44, -12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5a4030';
  ctx.fillRect(-44, -14, 88, 4);
  // Mast and furled sail.
  ctx.fillStyle = '#2e2118';
  ctx.fillRect(-2, -58, 4, 46);
  ctx.fillStyle = '#d8cbb2';
  ctx.beginPath();
  ctx.moveTo(-4, -56);
  ctx.quadraticCurveTo(18, -40, 6, -18);
  ctx.lineTo(-4, -18);
  ctx.closePath();
  ctx.fill();
  // Stern lantern, the boats' own small lights.
  glow(ctx, 44, -20, 16, 'rgba(255,202,106,0.7)', 0.9);
  ctx.fillStyle = P.windowGlow;
  ellipse(ctx, 44, -20, 4, 5);
  ctx.fill();
  ctx.restore();
}

function drawBoats(ctx, state, t) {
  drawBoat(ctx, PLACES.boatA.x, PLACES.boatA.y, 0.9, t, 0, state.lit);
  drawBoat(ctx, PLACES.boatB.x, PLACES.boatB.y, 1.15, t, 2.4, state.lit);
}

// ---- rocks and lighthouse ----

function drawRocks(ctx) {
  ctx.fillStyle = P.rockDark;
  ctx.beginPath();
  ctx.moveTo(930, 575);
  ctx.quadraticCurveTo(960, 500, 1010, 486);
  ctx.lineTo(1150, 486);
  ctx.quadraticCurveTo(1210, 510, 1230, 575);
  ctx.lineTo(1230, 620);
  ctx.lineTo(930, 620);
  ctx.closePath();
  ctx.fill();
  // Rim light on the rock edge.
  ctx.strokeStyle = P.rockLight;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(940, 560);
  ctx.quadraticCurveTo(970, 505, 1015, 490);
  ctx.stroke();
  // Foreground shore at the bottom of the frame.
  ctx.fillStyle = '#241f2e';
  ctx.beginPath();
  ctx.moveTo(0, 575);
  ctx.quadraticCurveTo(320, 545, 640, 568);
  ctx.quadraticCurveTo(960, 590, 1280, 566);
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();
  // Grass tufts along the shore.
  ctx.strokeStyle = P.grass;
  ctx.lineWidth = 2;
  const rand = scatter(31, 46, 10, 580, 1270, 700);
  for (const p of rand) {
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x - 3, p.y - 9 - p.r * 6);
    ctx.moveTo(p.x + 3, p.y);
    ctx.lineTo(p.x + 5, p.y - 8 - p.r * 5);
    ctx.stroke();
  }
}

function drawLighthouse(ctx, state, t) {
  const x0 = 1030, x1 = 1146;
  const top = 150, base = 492;
  // Tower: white with two red bands, slightly tapered.
  ctx.fillStyle = P.lighthouseWhite;
  ctx.beginPath();
  ctx.moveTo(x0 + 14, base);
  ctx.lineTo(x0 + 26, top + 64);
  ctx.lineTo(x1 - 26, top + 64);
  ctx.lineTo(x1 - 14, base);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.lighthouseRed;
  ctx.beginPath();
  ctx.moveTo(x0 + 20, 330);
  ctx.lineTo(x0 + 24, 286);
  ctx.lineTo(x1 - 24, 286);
  ctx.lineTo(x1 - 20, 330);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x0 + 24, 238);
  ctx.lineTo(x0 + 27, 204);
  ctx.lineTo(x1 - 27, 204);
  ctx.lineTo(x1 - 24, 238);
  ctx.closePath();
  ctx.fill();
  // Gallery railing.
  ctx.fillStyle = '#241f2e';
  ctx.fillRect(x0 + 18, top + 56, x1 - x0 - 36, 8);
  for (let i = 0; i < 7; i++) {
    ctx.fillRect(x0 + 24 + i * 14, top + 40, 3, 16);
  }
  // Lamp room: dark glass until lit, then a burning heart of gold.
  ctx.fillStyle = '#1c1a26';
  rr(ctx, x0 + 30, top + 2, x1 - x0 - 60, 40, 6);
  ctx.fill();
  if (state.lit) {
    glow(ctx, 1088, top + 22, 90, 'rgba(255,217,138,0.85)', 0.95);
    ctx.fillStyle = P.lampGlow;
    ellipse(ctx, 1088, top + 22, 22, 14);
    ctx.fill();
    ctx.fillStyle = '#fff3cf';
    ellipse(ctx, 1088, top + 22, 10, 7);
    ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(120,140,170,0.5)';
    ctx.fillRect(x0 + 38, top + 10, 18, 24);
    ctx.fillRect(x0 + 62, top + 10, 18, 24);
  }
  // Roof cap.
  ctx.fillStyle = P.lighthouseRed;
  ctx.beginPath();
  ctx.moveTo(x0 + 26, top + 2);
  ctx.lineTo(1088, top - 22);
  ctx.lineTo(x1 - 26, top + 2);
  ctx.closePath();
  ctx.fill();
  // The sweeping beam once the lamp burns: it turns out over the sea, toward the boats.
  if (state.lit) {
    const ang = Math.PI - 0.35 + Math.sin((t - (state.winAt || 0)) * 0.45) * 0.35;
    const bx = 1088, by = top + 22;
    const len = 720;
    const ex = bx + Math.cos(ang) * len;
    const ey = by + Math.sin(ang) * len * 0.55;
    const g = ctx.createLinearGradient(bx, by, ex, ey);
    g.addColorStop(0, 'rgba(255,224,150,0.55)');
    g.addColorStop(1, 'rgba(255,224,150,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(bx, by - 8);
    ctx.lineTo(ex, ey - 55);
    ctx.lineTo(ex, ey + 55);
    ctx.lineTo(bx, by + 8);
    ctx.closePath();
    ctx.fill();
  }
}

// ---- cottage, path, characters ----

function drawCottage(ctx, state, t) {
  // Walls and timber frame.
  ctx.fillStyle = P.cottageWall;
  ctx.fillRect(56, 440, 250, 150);
  ctx.fillStyle = '#8a6a3e';
  ctx.fillRect(56, 440, 250, 10);
  ctx.fillRect(56, 580, 250, 10);
  ctx.fillRect(176, 440, 10, 150);
  // Roof.
  ctx.fillStyle = P.cottageRoof;
  ctx.beginPath();
  ctx.moveTo(40, 446);
  ctx.lineTo(181, 386);
  ctx.lineTo(322, 446);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(70 + i * 48, 408 + i * 7, 4, 34);
  }
  // Chimney with drifting smoke.
  ctx.fillStyle = '#5a3a30';
  ctx.fillRect(252, 386, 24, 44);
  for (let i = 0; i < 4; i++) {
    const ph = (t * 0.25 + i * 0.25) % 1;
    ctx.globalAlpha = 0.35 * (1 - ph);
    ctx.fillStyle = '#cfc8bd';
    ellipse(ctx, 264 + Math.sin(ph * 5) * 8, 380 - ph * 46, 7 + ph * 9, 6 + ph * 7);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Door, warm and ajar.
  ctx.fillStyle = '#4a2f22';
  rr(ctx, 92, 492, 62, 98, 6);
  ctx.fill();
  ctx.fillStyle = P.windowGlow;
  ctx.fillRect(100, 500, 46, 82);
  ctx.fillStyle = 'rgba(74,47,34,0.85)';
  ctx.fillRect(100, 500, 46, 82);
  ctx.fillStyle = P.windowGlow;
  ctx.beginPath();
  ctx.arc(104, 542, 2.4, 0, Math.PI * 2);
  ctx.fill();
  // Window, glowing against the dusk.
  ctx.fillStyle = '#3a2a1e';
  rr(ctx, 206, 486, 72, 62, 4);
  ctx.fill();
  glow(ctx, 242, 517, 66, 'rgba(255,202,106,0.55)', 0.8);
  ctx.fillStyle = P.windowGlow;
  ctx.fillRect(214, 494, 56, 46);
  ctx.fillStyle = '#3a2a1e';
  ctx.fillRect(239, 494, 4, 46);
  ctx.fillRect(214, 514, 56, 4);
  // Porch crate holding the oil can.
  ctx.fillStyle = '#6b4a2a';
  ctx.fillRect(128, 566, 92, 40);
  ctx.fillStyle = '#7d5a34';
  ctx.fillRect(128, 566, 92, 8);
  ctx.strokeStyle = '#4a2f1c';
  ctx.lineWidth = 2;
  ctx.strokeRect(128, 566, 92, 40);
  ctx.beginPath();
  ctx.moveTo(128, 566);
  ctx.lineTo(220, 606);
  ctx.moveTo(220, 566);
  ctx.lineTo(128, 606);
  ctx.stroke();
  if (!state.oil) drawOilCan(ctx, 168, 522);
  // A flat rock on the path's edge, with the flint on it.
  ctx.fillStyle = '#5d5a52';
  ellipse(ctx, 364, 606, 52, 12);
  ctx.fill();
  ctx.fillStyle = '#7a766c';
  ellipse(ctx, 364, 602, 46, 9);
  ctx.fill();
  if (!state.spark) drawFlint(ctx, 364, 588);
  // Clothesline with a drying shirt, swaying.
  ctx.strokeStyle = '#1e140e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(306, 452);
  ctx.quadraticCurveTo(340, 458 + Math.sin(t * 0.8) * 2, 372, 448);
  ctx.stroke();
  ctx.fillStyle = '#e4d7ba';
  ctx.save();
  ctx.translate(338, 456);
  ctx.rotate(Math.sin(t * 0.8) * 0.04);
  ctx.fillRect(-14, 0, 28, 34);
  ctx.fillStyle = '#b8ab8a';
  ctx.fillRect(-14, 0, 28, 4);
  ctx.restore();
}

function drawOilCan(ctx, x, y) {
  // A brass oil can: squat body, spout, handle.
  ctx.fillStyle = '#b98a2e';
  rr(ctx, x, y + 8, 44, 30, 6);
  ctx.fill();
  ctx.fillStyle = '#d8ab3e';
  ctx.beginPath();
  ctx.moveTo(x + 40, y + 14);
  ctx.lineTo(x + 62, y + 2);
  ctx.lineTo(x + 62, y + 10);
  ctx.lineTo(x + 42, y + 22);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a6a1e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x + 12, y + 8, 10, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#8a6a1e';
  ctx.fillRect(x + 18, y, 8, 8);
  glow(ctx, x + 22, y + 22, 26, 'rgba(255,202,106,0.5)', 0.6);
}

function drawFlint(ctx, x, y) {
  ctx.fillStyle = '#4a4a52';
  ctx.beginPath();
  ctx.moveTo(x - 18, y + 6);
  ctx.lineTo(x - 6, y - 10);
  ctx.lineTo(x + 12, y - 8);
  ctx.lineTo(x + 18, y + 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6a6a74';
  ctx.beginPath();
  ctx.moveTo(x - 6, y - 10);
  ctx.lineTo(x + 12, y - 8);
  ctx.lineTo(x + 4, y + 2);
  ctx.closePath();
  ctx.fill();
}

function drawPath(ctx) {
  // Worn stones from the cottage door to the lighthouse rock.
  ctx.fillStyle = P.pathStone;
  const stones = [
    [170, 622, 26], [230, 612, 22], [300, 606, 24], [370, 600, 22], [440, 592, 24],
    [520, 586, 22], [600, 580, 24], [680, 578, 22], [760, 580, 24], [840, 584, 22],
    [920, 588, 24], [990, 584, 22],
  ];
  for (const [x, y, r] of stones) {
    ellipse(ctx, x, y, r, r * 0.45);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (const [x, y, r] of stones) {
    ellipse(ctx, x + 3, y + 3, r * 0.7, r * 0.3);
    ctx.fill();
  }
}

function drawMira(ctx, state, t) {
  const { x, y } = PLACES.mira;
  const flutter = Math.sin(t * 2.2) * 3;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.15, 1.15);
  // Boots.
  ctx.fillStyle = '#241a12';
  ctx.fillRect(-14, -12, 12, 12);
  ctx.fillRect(4, -12, 12, 12);
  // Coat: teal, flared, belted.
  ctx.fillStyle = P.miraCoat;
  ctx.beginPath();
  ctx.moveTo(-16, -96);
  ctx.lineTo(16, -96);
  ctx.lineTo(22, -18);
  ctx.lineTo(-22, -18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1e3f3d';
  ctx.fillRect(-18, -52, 36, 6);
  // Arm reaching toward the lighthouse.
  ctx.strokeStyle = P.miraCoat;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(12, -88);
  ctx.lineTo(30, -66);
  ctx.stroke();
  // Her pocket lantern, in hand once it is lit.
  if (state.spark || state.lit) {
    glow(ctx, 34, -62, 30, 'rgba(255,202,106,0.8)', 0.9);
    ctx.fillStyle = '#b98a2e';
    ctx.fillRect(28, -70, 12, 16);
    ctx.fillStyle = P.windowGlow;
    ctx.fillRect(30, -67, 8, 10);
  }
  // Head, hair bun, red scarf.
  ctx.fillStyle = P.miraSkin;
  ellipse(ctx, 0, -112, 15, 16);
  ctx.fill();
  ctx.fillStyle = P.miraHair;
  ctx.beginPath();
  ctx.arc(0, -118, 15, Math.PI, 0);
  ctx.fill();
  ellipse(ctx, -6, -130, 7, 7);
  ctx.fill();
  ctx.fillStyle = P.miraScarf;
  ctx.fillRect(-15, -100, 30, 9);
  // The scarf's tail, fluttering down behind her shoulder.
  ctx.beginPath();
  ctx.moveTo(-13, -97);
  ctx.quadraticCurveTo(-26, -88 + flutter, -30, -72 + flutter);
  ctx.lineTo(-22, -70 + flutter);
  ctx.quadraticCurveTo(-16, -84, -8, -92);
  ctx.closePath();
  ctx.fill();
  // One eye, looking toward the light.
  ctx.fillStyle = P.ink;
  ctx.fillRect(6, -114, 2.4, 3);
  ctx.restore();
}

function drawTomas(ctx, state, t) {
  const { x, y } = PLACES.tomas;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.1, 1.1);
  // Barrel he leans on.
  ctx.fillStyle = '#5a4030';
  rr(ctx, -46, -52, 40, 52, 6);
  ctx.fill();
  ctx.fillStyle = '#6b4a2a';
  ctx.fillRect(-46, -40, 40, 5);
  ctx.fillRect(-46, -22, 40, 5);
  // Yellow oilskin coat, belted.
  ctx.fillStyle = P.tomasCoat;
  ctx.beginPath();
  ctx.moveTo(-12, -118);
  ctx.lineTo(14, -118);
  ctx.lineTo(20, -30);
  ctx.lineTo(-18, -30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a6d1c';
  ctx.fillRect(-19, -66, 39, 6);
  // Arm resting on the barrel, and the other across his belly.
  ctx.strokeStyle = P.tomasCoat;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-10, -108);
  ctx.lineTo(-34, -62);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(12, -106);
  ctx.lineTo(-4, -78);
  ctx.stroke();
  // Head: flat cap, broad grey beard.
  ctx.fillStyle = P.miraSkin;
  ellipse(ctx, 0, -134, 14, 15);
  ctx.fill();
  ctx.fillStyle = P.tomasBeard;
  ctx.beginPath();
  ctx.moveTo(-13, -132);
  ctx.quadraticCurveTo(-11, -104, 0, -100);
  ctx.quadraticCurveTo(11, -104, 13, -132);
  ctx.quadraticCurveTo(8, -118, 0, -118);
  ctx.quadraticCurveTo(-8, -118, -13, -132);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a3a42';
  ellipse(ctx, 0, -146, 15, 6);
  ctx.fill();
  ctx.fillRect(-15, -148, 30, 4);
  // Pipe smoke curling up.
  for (let i = 0; i < 3; i++) {
    const ph = (t * 0.3 + i * 0.33) % 1;
    ctx.globalAlpha = 0.4 * (1 - ph);
    ctx.fillStyle = '#cfc8bd';
    ellipse(ctx, 14 + Math.sin(ph * 6) * 6, -140 - ph * 34, 4 + ph * 5, 3 + ph * 4);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

// ---- hotspots ----

function hotspotCenter(id) {
  const h = HOTSPOTS[id];
  return { x: h.x + h.w / 2, y: h.y + h.h / 2 };
}

function drawHotspots(ctx, state, t) {
  const done = { oilCan: state.oil, flint: state.spark, lamp: state.lit };
  for (const id of ['oilCan', 'flint', 'lamp']) {
    if (done[id]) continue;
    const c = hotspotCenter(id);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.4);
    const r = 26 + pulse * 7;
    ctx.strokeStyle = P.gold;
    ctx.globalAlpha = 0.35 + pulse * 0.45;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = P.gold;
    ctx.beginPath();
    ctx.moveTo(c.x, c.y - 7);
    ctx.lineTo(c.x + 5, c.y);
    ctx.lineTo(c.x, c.y + 7);
    ctx.lineTo(c.x - 5, c.y);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  // Hover: brighten the ring and name the hotspot by the cursor.
  if (state.hover) {
    const c = hotspotCenter(state.hover);
    ctx.strokeStyle = '#ffe9a8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(c.x, c.y, 32, 0, Math.PI * 2);
    ctx.stroke();
    const label = HOTSPOTS[state.hover].label;
    ctx.font = 'bold 14px Georgia, serif';
    const w = ctx.measureText(label).width + 20;
    const lx = Math.min(Math.max(state.mouse.x + 14, 8), W - w - 8);
    const ly = Math.max(state.mouse.y - 34, 50);
    ctx.fillStyle = P.panel;
    rr(ctx, lx, ly, w, 26, 8);
    ctx.fill();
    ctx.strokeStyle = P.panelEdge;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText(label, lx + 10, ly + 18);
  }
}

// ---- HUD: top bar, inventory strip, dialogue ----

function drawTopBar(ctx, state) {
  ctx.fillStyle = 'rgba(16,12,28,0.72)';
  ctx.fillRect(0, 0, W, 46);
  ctx.fillStyle = P.gold;
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('LANTERNLIGHT', 20, 30);
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillStyle = '#e8dcc0';
  const obj = objective(state);
  const w = ctx.measureText(obj).width;
  ctx.fillText(obj, W - w - 20, 29);
}

// A pocket lantern for the inventory strip: brass frame, glass panes, top ring.
function drawPocketLantern(ctx, x, y, lit) {
  if (lit) glow(ctx, x + 16, y + 18, 26, 'rgba(255,202,106,0.8)', 0.9);
  ctx.strokeStyle = '#8a6a1e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x + 16, y + 4, 6, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#b98a2e';
  ctx.fillRect(x + 6, y + 8, 20, 5);
  ctx.fillRect(x + 6, y + 30, 20, 5);
  ctx.fillStyle = lit ? P.windowGlow : 'rgba(120,140,170,0.55)';
  ctx.fillRect(x + 9, y + 13, 14, 17);
  ctx.fillStyle = '#b98a2e';
  ctx.fillRect(x + 9, y + 13, 2, 17);
  ctx.fillRect(x + 21, y + 13, 2, 17);
}

function drawInventorySlot(ctx, x, y, slot, state) {
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  rr(ctx, x, y, 66, 66, 8);
  ctx.fill();
  ctx.strokeStyle = slot.id === 'lantern' && state.lantern === 'lit' ? '#ffd98a' : P.panelEdge;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  if (slot.id === 'lantern') {
    if (slot.state === 'empty') {
      ctx.globalAlpha = 0.55;
      drawPocketLantern(ctx, x + 17, y + 12, false);
      ctx.globalAlpha = 1;
      ctx.fillStyle = 'rgba(232,220,192,0.75)';
      ctx.font = '11px Georgia, serif';
      ctx.fillText('empty', x + 16, y + 60);
    } else {
      drawPocketLantern(ctx, x + 17, y + 12, slot.state === 'lit');
      ctx.fillStyle = '#ffe9a8';
      ctx.font = 'bold 11px Georgia, serif';
      ctx.fillText(slot.state === 'lit' ? 'lit' : 'full', x + 22, y + 60);
    }
  } else {
    // The folded letter.
    ctx.fillStyle = '#efe3c2';
    ctx.save();
    ctx.translate(x + 33, y + 30);
    ctx.rotate(-0.08);
    ctx.fillRect(-16, -12, 32, 24);
    ctx.strokeStyle = '#8a6a3e';
    ctx.lineWidth = 1;
    ctx.strokeRect(-16, -12, 32, 24);
    ctx.beginPath();
    ctx.moveTo(-16, -12);
    ctx.lineTo(0, 2);
    ctx.lineTo(16, -12);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = 'rgba(232,220,192,0.9)';
    ctx.font = '11px Georgia, serif';
    ctx.fillText('letter', x + 14, y + 60);
  }
}

function drawBottomPanel(ctx, state) {
  ctx.fillStyle = P.panel;
  ctx.fillRect(0, 618, W, 102);
  ctx.fillStyle = P.panelEdge;
  ctx.fillRect(0, 618, W, 2);
  // Inventory strip: the two objects Mira carries.
  ctx.fillStyle = '#e8dcc0';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText('PACK', 24, 634);
  const slots = inventorySlots(state);
  drawInventorySlot(ctx, 20, 640, slots[0], state);
  drawInventorySlot(ctx, 96, 640, slots[1], state);
  // Dialogue: speaker in gold, line in warm white.
  const line = state.line;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillStyle = P.gold;
  const who = line.who ? line.who : '—';
  ctx.fillText(who, 186, 648);
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = '#f2e8d5';
  wrapText(ctx, line.text, 186, 674, 1060, 24);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, yy);
}

function drawToast(ctx, state) {
  if (!state.toast) return;
  if (state.t - state.toastAt > 2.6) return;
  ctx.font = 'bold 15px Georgia, serif';
  const w = ctx.measureText(state.toast).width + 28;
  ctx.globalAlpha = 0.95;
  ctx.fillStyle = P.panel;
  rr(ctx, (W - w) / 2, 84, w, 34, 10);
  ctx.fill();
  ctx.strokeStyle = P.panelEdge;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(state.toast, (W - w) / 2 + 14, 106);
  ctx.globalAlpha = 1;
}

function drawWinBanner(ctx, state) {
  const since = state.t - state.winAt;
  if (since < 1.2) return;
  const a = Math.min(1, (since - 1.2) / 1.2);
  ctx.globalAlpha = a * 0.55;
  ctx.fillStyle = '#0a0812';
  ctx.fillRect(0, 250, W, 130);
  ctx.globalAlpha = a;
  ctx.fillStyle = P.lampGlow;
  ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The light is home.', W / 2, 308);
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillStyle = '#e8dcc0';
  ctx.fillText('The boats are turning for the harbour.', W / 2, 344);
  ctx.textAlign = 'left';
  ctx.globalAlpha = 1;
}

function vignette(ctx) {
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  g.addColorStop(0, 'rgba(10,8,20,0)');
  g.addColorStop(1, 'rgba(10,8,20,0.38)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}
