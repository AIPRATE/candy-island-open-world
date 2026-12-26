// All canvas drawing: the island, landmarks, heroine + unicorn cart, HUD,
// minimap, full-screen map, title and sunset finale. Flat saturated candy
// colours, big shapes and big text so gameplay reads at thumbnail size.

import { WORLD, ISLAND, LANDMARKS, ROADS, NPCS, STAR_SPOTS, LAMPS, GEMS, FALLS, FERRIS, BALLOONS, QUESTS, STR, T, riverX, BRIDGE, BRIDGE2 } from './config.js';

const FONT = '"Baloo 2","Comic Sans MS","Chalkboard SE",system-ui,sans-serif';
export const font = (size, weight = 800) => `${weight} ${size}px ${FONT}`;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function pill(ctx, x, y, text, size, bg, fg = '#fff') {
  ctx.font = font(size);
  const w = ctx.measureText(text).width + size * 1.1;
  ctx.fillStyle = bg;
  rr(ctx, x - w / 2, y - size * 0.85, w, size * 1.7, size * 0.85);
  ctx.fill();
  ctx.fillStyle = fg;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
  return w;
}
function star(ctx, x, y, r, color, rot = 0) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r * 0.48 : r;
    const a = rot + (i * Math.PI) / 5 - Math.PI / 2;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = Math.max(2, r * 0.14);
  ctx.strokeStyle = 'rgba(146,64,14,.55)';
  ctx.stroke();
}

// Faceted rainbow gem (the side-quest collectible), big and shiny.
export function gemShape(ctx, x, y, r, color) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.lineTo(x + r * 0.78, y - r * 0.25);
  ctx.lineTo(x, y + r);
  ctx.lineTo(x - r * 0.78, y - r * 0.25);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = Math.max(2, r * 0.13);
  ctx.strokeStyle = 'rgba(255,255,255,.95)';
  ctx.stroke();
  // Facets: lighter crown + centre line.
  ctx.beginPath();
  ctx.moveTo(x - r * 0.78, y - r * 0.25);
  ctx.lineTo(x + r * 0.78, y - r * 0.25);
  ctx.lineTo(x, y - r);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255,255,255,.3)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.7)';
  ctx.lineWidth = Math.max(1.5, r * 0.08);
  ctx.beginPath();
  ctx.moveTo(x - r * 0.78, y - r * 0.25); ctx.lineTo(x + r * 0.78, y - r * 0.25);
  ctx.moveTo(x, y - r); ctx.lineTo(x, y + r);
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.52, r * 0.16, 0, 6.29); ctx.fill();
}

// Day cycle: state.dayT 0..1 loops dawn -> day -> golden -> dusk -> dawn.
// Returns [r,g,b,alpha] wash + how "dusky" it is (for fireflies).
const DAY_KEYS = [
  [0.00, 255, 150, 130, 0.16], [0.16, 255, 210, 160, 0.00],
  [0.55, 255, 220, 170, 0.00], [0.74, 255, 150, 80, 0.20],
  [0.90, 90, 50, 160, 0.30], [1.00, 255, 150, 130, 0.16],
];
export function dayWash(dayT) {
  const t = ((dayT % 1) + 1) % 1;
  for (let i = 0; i + 1 < DAY_KEYS.length; i++) {
    const a = DAY_KEYS[i], b = DAY_KEYS[i + 1];
    if (t >= a[0] && t <= b[0]) {
      const f = (t - a[0]) / (b[0] - a[0]);
      const mix = (j) => a[j] + (b[j] - a[j]) * f;
      return { r: mix(1) | 0, g: mix(2) | 0, b: mix(3) | 0, alpha: mix(4),
               dusk: Math.max(0, Math.min(1, (t - 0.70) / 0.2)) * (t > 0.97 ? 0.4 : 1) };
    }
  }
  return { r: 255, g: 210, b: 160, alpha: 0, dusk: 0 };
}
export const dayIcon = (dayT) => {
  const t = ((dayT % 1) + 1) % 1;
  return t < 0.14 ? '🌅' : t < 0.66 ? '☀' : t < 0.84 ? '🌇' : '🌙';
};

// ---------- world pieces ----------
function drawSeaAndIsland(ctx, cam, view, t) {
  ctx.fillStyle = '#35b6e8';
  ctx.fillRect(cam.x - 40, cam.y - 40, view.w + 80, view.h + 80);
  ctx.strokeStyle = 'rgba(255,255,255,.5)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const x = ((i * 613 + t * 22) % (WORLD.w + 300)) - 150;
    const y = (i * 389) % WORLD.h;
    if (x < cam.x - 120 || x > cam.x + view.w + 120 || y < cam.y - 60 || y > cam.y + view.h + 60) continue;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 34, y - 13, x + 68, y); ctx.stroke();
  }
  // Sand rim then mint grass, with soft district tints.
  ctx.fillStyle = '#ffe3a3';
  ctx.beginPath(); ctx.ellipse(ISLAND.cx, ISLAND.cy, ISLAND.rx, ISLAND.ry, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#7ed957';
  ctx.beginPath(); ctx.ellipse(ISLAND.cx, ISLAND.cy, ISLAND.rx - 78, ISLAND.ry - 78, 0, 0, 6.29); ctx.fill();
  const tints = [[700, 620, 430, 'rgba(67,160,71,.35)'], [820, 1420, 400, 'rgba(255,183,213,.45)'],
    [1700, 520, 380, 'rgba(206,147,216,.35)'], [2620, 1780, 430, 'rgba(255,224,130,.75)'],
    [2750, 1050, 330, 'rgba(179,229,252,.55)'], [2880, 430, 300, 'rgba(255,213,79,.4)'],
    [1180, 1820, 360, 'rgba(179,229,252,.5)']];
  for (const [x, y, r, c] of tints) {
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.72, 0, 0, 6.29); ctx.fill();
  }
}

function drawRiverAndBridge(ctx) {
  ctx.lineCap = 'round';
  for (const [w, c] of [[168, '#6d3f16'], [140, '#8d5a2b'], [96, '#a9713a']]) {
    ctx.strokeStyle = c; ctx.lineWidth = w;
    ctx.beginPath();
    for (let y = 120; y <= 2300; y += 60) {
      const x = riverX(y);
      y === 120 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,235,200,.65)'; ctx.lineWidth = 9;
  for (let y = 260; y < 2250; y += 210) {
    ctx.beginPath();
    ctx.moveTo(riverX(y) - 38, y);
    ctx.quadraticCurveTo(riverX(y), y - 20, riverX(y) + 40, y);
    ctx.stroke();
  }
  // Waffle bridges (landmark bridge + southern loop bridge).
  for (const bridge of [BRIDGE, BRIDGE2]) {
    const bx = riverX((bridge.y0 + bridge.y1) / 2);
    ctx.fillStyle = '#e8b06a';
    rr(ctx, bx - 190, bridge.y0 + 8, 380, bridge.y1 - bridge.y0 - 16, 22); ctx.fill();
    ctx.strokeStyle = '#b97e35'; ctx.lineWidth = 6;
    for (let x = bx - 160; x < bx + 180; x += 48) {
      ctx.beginPath(); ctx.moveTo(x, bridge.y0 + 14); ctx.lineTo(x, bridge.y1 - 14); ctx.stroke();
    }
    ctx.fillStyle = '#fff3e0';
    rr(ctx, bx - 196, bridge.y0 - 4, 392, 20, 10); ctx.fill();
    rr(ctx, bx - 196, bridge.y1 - 16, 392, 20, 10); ctx.fill();
  }
}

function drawRoads(ctx) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [w, c, dash] of [[86, '#e8c98f', []], [68, '#fff3d6', []], [7, '#ff9ecb', [26, 30]]]) {
    ctx.strokeStyle = c; ctx.lineWidth = w; ctx.setLineDash(dash);
    for (const road of ROADS) {
      ctx.beginPath();
      road.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();
    }
  }
  ctx.setLineDash([]);
}

function lollipopTree(ctx, t, time) {
  ctx.fillStyle = 'rgba(0,0,0,.16)';
  ctx.beginPath(); ctx.ellipse(t.x + 8, t.y + t.r * 0.95, t.r * 0.9, t.r * 0.3, 0, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(t.x, t.y + t.r * 0.95); ctx.lineTo(t.x, t.y); ctx.stroke();
  ctx.strokeStyle = '#ef5350'; ctx.lineWidth = 13; ctx.setLineDash([13, 15]);
  ctx.beginPath(); ctx.moveTo(t.x, t.y + t.r * 0.95); ctx.lineTo(t.x, t.y); ctx.stroke();
  ctx.setLineDash([]);
  const sway = Math.sin(time * 1.4 + t.phase) * 3;
  ctx.fillStyle = t.color;
  ctx.beginPath(); ctx.arc(t.x + sway, t.y - t.r * 0.35, t.r, 0, 6.29); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 8;
  ctx.beginPath();
  for (let a = 0; a < 12.6; a += 0.35) {
    const r = (a / 12.6) * t.r * 0.82;
    const px = t.x + sway + Math.cos(a + t.phase) * r;
    const py = t.y - t.r * 0.35 + Math.sin(a + t.phase) * r;
    a === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
  }
  ctx.stroke();
}

function house(ctx, h) {
  ctx.fillStyle = 'rgba(0,0,0,.15)';
  ctx.beginPath(); ctx.ellipse(h.x + 8, h.y + h.h * 0.55, h.w * 0.58, 20, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#fff8f0';
  rr(ctx, h.x - h.w / 2, h.y - h.h / 2, h.w, h.h, 26); ctx.fill();
  ctx.fillStyle = h.color;
  ctx.beginPath();
  ctx.moveTo(h.x - h.w / 2 - 16, h.y - h.h / 2 + 12);
  ctx.quadraticCurveTo(h.x, h.y - h.h - 46, h.x + h.w / 2 + 16, h.y - h.h / 2 + 12);
  ctx.quadraticCurveTo(h.x, h.y - h.h / 2 - 22, h.x - h.w / 2 - 16, h.y - h.h / 2 + 12);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  for (const dx of [-38, 0, 38]) { ctx.beginPath(); ctx.arc(h.x + dx, h.y - h.h / 2 - 14, 9, 0, 6.29); ctx.fill(); }
  ctx.fillStyle = '#8d5a2b';
  rr(ctx, h.x - 19, h.y + 2, 38, 52, 16); ctx.fill();
  ctx.fillStyle = '#b3e5fc';
  ctx.beginPath(); ctx.arc(h.x - 38, h.y - 8, 15, 0, 6.29); ctx.arc(h.x + 38, h.y - 8, 15, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(h.x - 38, h.y - 8, 15, 0, 6.29); ctx.arc(h.x + 38, h.y - 8, 15, 0, 6.29); ctx.stroke();
}

function castle(ctx, x, y) {
  ctx.fillStyle = 'rgba(0,0,0,.16)';
  ctx.beginPath(); ctx.ellipse(x + 10, y + 128, 215, 34, 0, 0, 6.29); ctx.fill();
  for (const [dx, h, w] of [[-150, 190, 92], [150, 190, 92], [0, 270, 150]]) {
    ctx.fillStyle = '#fff0f6';
    rr(ctx, x + dx - w / 2, y + 110 - h, w, h, 18); ctx.fill();
    ctx.fillStyle = dx === 0 ? '#ff5fa2' : '#ba68c8';
    ctx.beginPath();
    ctx.moveTo(x + dx - w / 2 - 14, y + 116 - h);
    ctx.quadraticCurveTo(x + dx, y + 30 - h, x + dx + w / 2 + 14, y + 116 - h);
    ctx.quadraticCurveTo(x + dx, y + 86 - h, x + dx - w / 2 - 14, y + 116 - h);
    ctx.fill();
    star(ctx, x + dx, y + 58 - h, 17, '#ffd54f');
    ctx.fillStyle = '#b3e5fc';
    rr(ctx, x + dx - 15, y + 66 - h, 30, 44, 14); ctx.fill();
  }
  ctx.fillStyle = '#7b1fa2';
  rr(ctx, x - 36, y + 34, 72, 80, 32); ctx.fill();
  ctx.fillStyle = '#ffd54f';
  ctx.beginPath(); ctx.arc(x + 20, y + 76, 6, 0, 6.29); ctx.fill();
}

function lighthouse(ctx, x, y, lit, time) {
  if (lit) {
    const a = Math.sin(time * 0.7) * 0.5;
    for (const s of [1, -1]) {
      const grad = ctx.createLinearGradient(x, y - 190, x + s * 620, y - 190 + a * 260);
      grad.addColorStop(0, 'rgba(255,241,150,.75)');
      grad.addColorStop(1, 'rgba(255,241,150,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(x, y - 196);
      ctx.lineTo(x + s * 620, y - 300 + a * 260);
      ctx.lineTo(x + s * 620, y - 80 + a * 260);
      ctx.closePath(); ctx.fill();
    }
  }
  ctx.fillStyle = 'rgba(0,0,0,.16)';
  ctx.beginPath(); ctx.ellipse(x + 8, y + 66, 92, 20, 0, 0, 6.29); ctx.fill();
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 ? '#fff' : '#ef5350';
    const wTop = 52 - i * 3, wBot = 58 - i * 3, yy = y + 58 - i * 46;
    ctx.beginPath();
    ctx.moveTo(x - wBot, yy); ctx.lineTo(x + wBot, yy);
    ctx.lineTo(x + wTop, yy - 46); ctx.lineTo(x - wTop, yy - 46);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#37474f';
  rr(ctx, x - 44, y - 218, 88, 52, 12); ctx.fill();
  ctx.fillStyle = lit ? '#fff59d' : '#cfd8dc';
  ctx.beginPath(); ctx.arc(x, y - 192, 27, 0, 6.29); ctx.fill();
  if (lit) star(ctx, x, y - 192, 20, '#ffd54f', time);
  ctx.fillStyle = '#ef5350';
  ctx.beginPath(); ctx.moveTo(x - 54, y - 214); ctx.lineTo(x, y - 268); ctx.lineTo(x + 54, y - 214); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5d4037';
  rr(ctx, x - 17, y + 12, 34, 48, 15); ctx.fill();
}

function gate(ctx, x, y) {
  for (const dx of [-95, 95]) {
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 30; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + dx, y + 78); ctx.lineTo(x + dx, y - 92); ctx.stroke();
    ctx.strokeStyle = '#ef5350'; ctx.setLineDash([26, 28]);
    ctx.beginPath(); ctx.moveTo(x + dx, y + 78); ctx.lineTo(x + dx, y - 92); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#ffd54f';
    ctx.beginPath(); ctx.arc(x + dx, y - 104, 24, 0, 6.29); ctx.fill();
    star(ctx, x + dx, y - 104, 15, '#fff');
  }
  ctx.strokeStyle = '#ff5fa2'; ctx.lineWidth = 20;
  ctx.beginPath(); ctx.arc(x, y - 40, 98, Math.PI, 0); ctx.stroke();
  pill(ctx, x, y - 140, T('CANDY CANE GATE', '拐杖糖大门'), 25, '#c2185b');
}

function harbor(ctx, world, time) {
  ctx.fillStyle = '#a9713a';
  rr(ctx, 2830, 900, 250, 46, 14); ctx.fill();
  rr(ctx, 2830, 1170, 250, 46, 14); ctx.fill();
  ctx.strokeStyle = '#7c4d1e'; ctx.lineWidth = 5;
  for (let x = 2860; x < 3080; x += 42) {
    ctx.beginPath(); ctx.moveTo(x, 904); ctx.lineTo(x, 942); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, 1174); ctx.lineTo(x, 1212); ctx.stroke();
  }
  for (const b of world.boats) {
    const bob = Math.sin(time * 1.6 + b.x) * 5;
    ctx.fillStyle = b.color;
    ctx.beginPath();
    ctx.moveTo(b.x - 62, b.y + bob); ctx.lineTo(b.x + 62, b.y + bob);
    ctx.lineTo(b.x + 38, b.y + 38 + bob); ctx.lineTo(b.x - 38, b.y + 38 + bob);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#6d3f16'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(b.x, b.y + bob); ctx.lineTo(b.x, b.y - 86 + bob); ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.moveTo(b.x + 5, b.y - 84 + bob); ctx.lineTo(b.x + 56, b.y - 12 + bob); ctx.lineTo(b.x + 5, b.y - 12 + bob);
    ctx.closePath(); ctx.fill();
    star(ctx, b.x + 24, b.y - 42 + bob, 13, '#ffd54f');
  }
}

function beach(ctx, world) {
  for (const u of world.umbrellas) {
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(u.x, u.y + 34); ctx.lineTo(u.x, u.y - 16); ctx.stroke();
    ctx.fillStyle = u.color;
    ctx.beginPath(); ctx.arc(u.x, u.y - 14, 52, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    ctx.beginPath(); ctx.arc(u.x, u.y - 14, 26, Math.PI, 0); ctx.closePath(); ctx.fill();
  }
}

// Rainbow Falls: cliff, animated waterfall, pond, and a rainbow arch that
// brightens with every gem found (full glow + sockets filled at 5/5).
const RAINBOW = ['#ef5350', '#ff9800', '#ffd54f', '#43a047', '#29b6f6', '#8e24aa'];
function drawRainbowFalls(ctx, state, time) {
  const { x, y } = FALLS;
  const found = state.gemsTaken ? state.gemsTaken.size : 0;
  const glow = 0.14 + found * 0.17; // 0.14 faint hint -> ~1.0 awakened
  // Rainbow arch behind the cliff.
  ctx.save();
  ctx.globalAlpha = Math.min(1, glow);
  ctx.lineCap = 'round';
  RAINBOW.forEach((c, i) => {
    ctx.strokeStyle = c;
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.arc(x, y - 40, 300 - i * 27, Math.PI * 1.02, Math.PI * 1.98);
    ctx.stroke();
  });
  ctx.restore();
  // Pond.
  ctx.fillStyle = '#4fc3f7';
  ctx.beginPath(); ctx.ellipse(x, y + 62, 190, 62, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#81d4fa';
  ctx.beginPath(); ctx.ellipse(x, y + 54, 150, 44, 0, 0, 6.29); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const rx = 46 + i * 38 + Math.sin(time * 2 + i) * 6;
    ctx.beginPath(); ctx.ellipse(x, y + 58, rx, rx * 0.3, 0, 0.2, Math.PI - 0.2); ctx.stroke();
  }
  // Candy-rock cliff.
  ctx.fillStyle = 'rgba(0,0,0,.15)';
  ctx.beginPath(); ctx.ellipse(x + 8, y + 40, 150, 26, 0, 0, 6.29); ctx.fill();
  for (const [dx, w, h, c] of [[-96, 104, 150, '#b39ddb'], [96, 104, 150, '#9575cd'], [0, 150, 196, '#ce93d8']]) {
    ctx.fillStyle = c;
    rr(ctx, x + dx - w / 2, y + 36 - h, w, h, 34); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.5)';
    ctx.beginPath(); ctx.ellipse(x + dx, y + 36 - h + 12, w * 0.42, 15, 0, 0, 6.29); ctx.fill();
  }
  // Waterfall sheet with moving stripes + foam.
  const grad = ctx.createLinearGradient(x, y - 160, x, y + 60);
  grad.addColorStop(0, '#b3e5fc'); grad.addColorStop(1, '#29b6f6');
  ctx.fillStyle = grad;
  rr(ctx, x - 44, y - 158, 88, 216, 26); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const fx = x - 30 + i * 20;
    const off = (time * 150 + i * 53) % 190;
    ctx.beginPath(); ctx.moveTo(fx, y - 150 + off); ctx.lineTo(fx, y - 108 + off); ctx.stroke();
  }
  ctx.fillStyle = '#fff';
  for (let i = 0; i < 6; i++) {
    const fx = x - 58 + i * 23, fy = y + 56 + Math.sin(time * 5 + i * 1.9) * 5;
    ctx.beginPath(); ctx.arc(fx, fy, 15, 0, 6.29); ctx.fill();
  }
  // Gem sockets along the arch crown: grey until found, then gem-coloured.
  GEMS.forEach((gem, i) => {
    const a = Math.PI * (1.22 + i * 0.14);
    const sx = x + Math.cos(a) * 300, sy = y - 40 + Math.sin(a) * 300;
    if (state.gemsTaken && state.gemsTaken.has(i)) gemShape(ctx, sx, sy, 27, gem.color);
    else {
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.beginPath(); ctx.arc(sx, sy, 17, 0, 6.29); ctx.fill();
      ctx.strokeStyle = 'rgba(74,20,90,.5)'; ctx.lineWidth = 4; ctx.stroke();
    }
  });
  if (state.rainbowUnlocked) {
    // Sparkles raining off the awakened rainbow.
    for (let i = 0; i < 14; i++) {
      const a = Math.PI * (1.05 + ((i * 37) % 90) / 100);
      const fall = (time * 60 + i * 47) % 130;
      const sx = x + Math.cos(a) * 300, sy = y - 40 + Math.sin(a) * 300 + fall;
      star(ctx, sx, sy, 11, RAINBOW[i % RAINBOW.length], time * 3 + i);
    }
  }
}

// The Candy Ferris Wheel: a big turning wheel with eight candy cabins that
// stay upright, blinking rim lights, bunting and a ticket booth. The tenth
// landmark, in the meadow between the village, the forest and the gate.
const CABIN_COLORS = ['#ff5fa2', '#ffd54f', '#4fc3f7', '#81c784',
                      '#ba68c8', '#ff8a65', '#f06292', '#4db6ac'];
function drawFerrisWheel(ctx, time) {
  const { x, y, r } = FERRIS;
  const ground = y + r + 34;
  const angle = time * 0.16;
  // Plaza + shadow.
  ctx.fillStyle = 'rgba(255,227,163,.8)';
  ctx.beginPath(); ctx.ellipse(x, ground + 16, r * 0.92, 44, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.14)';
  ctx.beginPath(); ctx.ellipse(x + 14, ground + 20, r * 0.8, 30, 0, 0, 6.29); ctx.fill();
  // A-frame legs.
  ctx.strokeStyle = '#7b1fa2'; ctx.lineWidth = 17; ctx.lineCap = 'round';
  for (const dx of [-118, 118]) {
    ctx.beginPath(); ctx.moveTo(x + dx, ground + 8); ctx.lineTo(x, y); ctx.stroke();
  }
  ctx.strokeStyle = '#ff9ecb'; ctx.lineWidth = 7;
  for (const dx of [-118, 118]) {
    ctx.beginPath(); ctx.moveTo(x + dx, ground + 8); ctx.lineTo(x, y); ctx.stroke();
  }
  // Rim (double ring) + spokes, turning slowly.
  ctx.strokeStyle = '#ff4081'; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 6.29); ctx.stroke();
  ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(x, y, r - 26, 0, 6.29); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.92)'; ctx.lineWidth = 7;
  for (let i = 0; i < 8; i++) {
    const a = angle + (i * Math.PI) / 4;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); ctx.stroke();
  }
  // Blinking rim lights.
  for (let i = 0; i < 24; i++) {
    const a = angle + (i * Math.PI) / 12;
    const on = Math.sin(time * 4 + i * 1.7) > -0.2;
    ctx.fillStyle = on ? CABIN_COLORS[i % CABIN_COLORS.length] : '#fff3e0';
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, on ? 10 : 7, 0, 6.29);
    ctx.fill();
  }
  // Cabins hang upright from the rim points.
  for (let i = 0; i < 8; i++) {
    const a = angle + (i * Math.PI) / 4;
    const cx = x + Math.cos(a) * r, cy = y + Math.sin(a) * r;
    ctx.strokeStyle = '#6a1b9a'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy + 20); ctx.stroke();
    ctx.fillStyle = CABIN_COLORS[i];
    rr(ctx, cx - 31, cy + 20, 62, 48, 16); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.moveTo(cx - 36, cy + 24); ctx.quadraticCurveTo(cx, cy - 4, cx + 36, cy + 24);
    ctx.quadraticCurveTo(cx, cy + 12, cx - 36, cy + 24); ctx.fill();
    ctx.fillStyle = '#b3e5fc';
    rr(ctx, cx - 20, cy + 32, 40, 24, 10); ctx.fill();
    star(ctx, cx, cy + 44, 10, '#ffd54f');
  }
  // Hub star.
  ctx.fillStyle = '#7b1fa2';
  ctx.beginPath(); ctx.arc(x, y, 34, 0, 6.29); ctx.fill();
  star(ctx, x, y, 25, '#ffd54f', time * 0.8);
  // Ticket booth + bunting flags to the plaza corners.
  ctx.fillStyle = '#fff8f0';
  rr(ctx, x - 46, ground - 52, 92, 66, 14); ctx.fill();
  ctx.fillStyle = '#ff5fa2';
  ctx.beginPath();
  ctx.moveTo(x - 56, ground - 46); ctx.quadraticCurveTo(x, ground - 96, x + 56, ground - 46);
  ctx.quadraticCurveTo(x, ground - 66, x - 56, ground - 46); ctx.fill();
  star(ctx, x, ground - 58, 13, '#ffd54f');
  ctx.fillStyle = '#8d5a2b';
  rr(ctx, x - 17, ground - 34, 34, 48, 13); ctx.fill();
  for (const sign of [-1, 1]) {
    const x0 = x + sign * 44, y0 = ground - 78;
    const x1 = x + sign * 205, y1 = ground - 30;
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + 34, x1, y1); ctx.stroke();
    for (let i = 1; i < 7; i++) {
      const t = i / 7;
      const fx = x0 + (x1 - x0) * t;
      const fy = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (Math.max(y0, y1) + 34) + t * t * y1;
      ctx.fillStyle = CABIN_COLORS[(i + (sign > 0 ? 3 : 0)) % CABIN_COLORS.length];
      ctx.beginPath();
      ctx.moveTo(fx - 13, fy); ctx.lineTo(fx + 13, fy); ctx.lineTo(fx, fy + 26);
      ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = '#6a1b9a'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y1 + 66); ctx.lineTo(x1, y1); ctx.stroke();
    star(ctx, x1, y1 - 10, 13, '#ffd54f', time + sign);
  }
}

// Candy hot-air balloons drifting over the island (striped envelope, basket,
// soft shadow on the ground far below to sell the height).
function drawBalloon(ctx, bx, by, s, colors, time, phase) {
  const bob = Math.sin(time * 0.55 + phase) * 13;
  const y = by + bob;
  ctx.fillStyle = 'rgba(0,0,0,.13)';
  ctx.beginPath(); ctx.ellipse(bx + 54 * s, by + 248 * s, 62 * s, 17 * s, 0, 0, 6.29); ctx.fill();
  ctx.save();
  ctx.translate(bx, y); ctx.scale(s, s);
  // Envelope with candy stripes.
  ctx.save();
  ctx.beginPath(); ctx.arc(0, 0, 84, 0, 6.29); ctx.clip();
  ctx.fillStyle = colors[0]; ctx.fillRect(-84, -84, 168, 168);
  ctx.fillStyle = colors[1];
  ctx.beginPath(); ctx.ellipse(0, 0, 52, 86, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = colors[2];
  ctx.beginPath(); ctx.ellipse(0, 0, 24, 86, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.35)';
  ctx.beginPath(); ctx.ellipse(-34, -38, 26, 40, 0.5, 0, 6.29); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(74,20,90,.35)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(0, 0, 84, 0, 6.29); ctx.stroke();
  star(ctx, 0, -6, 24, '#ffd54f', Math.sin(time + phase) * 0.25);
  // Taper, ropes and basket.
  ctx.fillStyle = colors[0];
  ctx.beginPath();
  ctx.moveTo(-34, 72); ctx.lineTo(34, 72); ctx.lineTo(18, 104); ctx.lineTo(-18, 104);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#6d3f16'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (const dx of [-17, 17]) {
    ctx.beginPath(); ctx.moveTo(dx, 100); ctx.lineTo(dx * 1.5, 132); ctx.stroke();
  }
  ctx.fillStyle = '#b97e35';
  rr(ctx, -30, 130, 60, 44, 10); ctx.fill();
  ctx.fillStyle = '#8d5a2b';
  rr(ctx, -30, 130, 60, 13, 6); ctx.fill();
  star(ctx, 0, 154, 11, '#ffd54f');
  ctx.restore();
}
function drawBalloons(ctx, cam, view, time) {
  for (const b of BALLOONS) {
    const bx = b.x + Math.sin(time * 0.07 + b.phase) * 185;
    if (bx < cam.x - 220 || bx > cam.x + view.w + 220 ||
        b.y < cam.y - 320 || b.y > cam.y + view.h + 160) continue;
    drawBalloon(ctx, bx, b.y, b.s, b.colors, time, b.phase);
  }
}

// Drifting candy petals in the breeze (screen-space, always gentle).
function drawPetals(ctx, cam, view, time) {
  const colors = ['#ff9ecb', '#ffd54f', '#ffffff', '#b3e5fc', '#f8bbd0'];
  for (let i = 0; i < 26; i++) {
    const px = cam.x + (((i * 197 + time * (24 + (i % 3) * 9)) % (view.w + 70)) + view.w + 70) % (view.w + 70) - 35;
    const py = cam.y + (((i * 149 + time * 33) % (view.h + 70)) + view.h + 70) % (view.h + 70) - 35;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(time * 1.6 + i * 2.1);
    ctx.globalAlpha = 0.4;
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath(); ctx.ellipse(0, 0, 8, 4.5, 0, 0, 6.29); ctx.fill();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

// ---------- characters ----------
export function drawGirl(ctx, x, y, s, dir, phase, riding) {
  // Pink-haired heroine with blue eyes and a unicorn hair ornament.
  const bob = Math.abs(Math.sin(phase)) * 5 * s;
  const legSwing = Math.sin(phase) * 13 * s;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(dir * s, s);
  if (!riding) {
    ctx.strokeStyle = '#ff8fab'; ctx.lineWidth = 13; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-6, -34); ctx.lineTo(-6 + legSwing, -2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(9, -34); ctx.lineTo(9 - legSwing, -2); ctx.stroke();
    ctx.fillStyle = '#c2185b';
    ctx.beginPath(); ctx.ellipse(-6 + legSwing + 5, -1, 11, 6, 0, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.ellipse(9 - legSwing + 5, -1, 11, 6, 0, 0, 6.29); ctx.fill();
  }
  // Long pink hair behind.
  ctx.fillStyle = '#ff7eb6';
  ctx.beginPath();
  ctx.moveTo(-24, -104);
  ctx.quadraticCurveTo(-38, -46, -27, riding ? -30 : -12);
  ctx.quadraticCurveTo(-12, -24, -8, -52);
  ctx.lineTo(16, -52);
  ctx.quadraticCurveTo(28, -70, 22, -104);
  ctx.quadraticCurveTo(0, -124, -24, -104);
  ctx.fill();
  // Dress.
  ctx.fillStyle = '#ff5fa2';
  ctx.beginPath();
  ctx.moveTo(-15, -78); ctx.lineTo(17, -78); ctx.lineTo(27, -34); ctx.lineTo(-25, -34);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.ellipse(1, -34, 26, 8, 0, 0, 6.29); ctx.fill();
  star(ctx, 1, -58, 11, '#ffd54f');
  // Arms.
  ctx.strokeStyle = '#ffd9c0'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(13, -72); ctx.lineTo(riding ? 36 : 27, riding ? -52 : -44 + legSwing * 0.5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-13, -72); ctx.lineTo(-25, -46 - legSwing * 0.5); ctx.stroke();
  // Face.
  ctx.fillStyle = '#ffd9c0';
  ctx.beginPath(); ctx.arc(1, -96, 24, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#ff9ecb';
  ctx.beginPath(); ctx.arc(1, -106, 25, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-19, -88, 9, 20, 0.25, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.ellipse(21, -88, 9, 20, -0.25, 0, 6.29); ctx.fill();
  // Blue eyes, blush, smile.
  ctx.fillStyle = '#1976d2';
  ctx.beginPath(); ctx.ellipse(10, -95, 4.6, 6.4, 0, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-8, -95, 4.6, 6.4, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(11.6, -97.5, 1.8, 0, 6.29); ctx.arc(-6.4, -97.5, 1.8, 0, 6.29); ctx.fill();
  ctx.fillStyle = 'rgba(255,105,160,.65)';
  ctx.beginPath(); ctx.ellipse(17, -86, 6, 3.6, 0, 0, 6.29); ctx.ellipse(-15, -86, 6, 3.6, 0, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#c2185b'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(1, -87, 7, 0.25, Math.PI - 0.25); ctx.stroke();
  // Unicorn ornament: golden horn + ears on a headband.
  ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(1, -104, 24, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  ctx.fillStyle = '#ffd54f';
  ctx.beginPath(); ctx.moveTo(-4, -122); ctx.lineTo(3, -148); ctx.lineTo(9, -121); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.moveTo(-22, -116); ctx.lineTo(-30, -136); ctx.lineTo(-12, -124); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(24, -116); ctx.lineTo(32, -136); ctx.lineTo(14, -124); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ff9ecb';
  ctx.beginPath(); ctx.moveTo(-21, -120); ctx.lineTo(-26, -131); ctx.lineTo(-15, -123); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(23, -120); ctx.lineTo(28, -131); ctx.lineTo(17, -123); ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function drawCart(ctx, x, y, s, dir, phase) {
  // Unicorn cart: white unicorn pulling a pink candy cart, seen side-on.
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * s, s);
  const gallop = Math.sin(phase * 1.7);
  ctx.fillStyle = 'rgba(0,0,0,.18)';
  ctx.beginPath(); ctx.ellipse(0, 8, 105, 16, 0, 0, 6.29); ctx.fill();
  // Cart wheels + body (behind, left).
  for (const wx of [-72, -18]) {
    ctx.fillStyle = '#7b1fa2';
    ctx.beginPath(); ctx.arc(wx, -16, 21, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#ffd54f';
    ctx.beginPath(); ctx.arc(wx, -16, 9, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 4;
    for (let i = 0; i < 4; i++) {
      const a = phase + (i * Math.PI) / 2;
      ctx.beginPath(); ctx.moveTo(wx, -16);
      ctx.lineTo(wx + Math.cos(a) * 18, -16 + Math.sin(a) * 18); ctx.stroke();
    }
  }
  ctx.fillStyle = '#ff5fa2';
  rr(ctx, -104, -78, 104, 52, 20); ctx.fill();
  ctx.fillStyle = '#ff9ecb';
  rr(ctx, -104, -78, 104, 18, 9); ctx.fill();
  star(ctx, -52, -50, 17, '#ffd54f');
  // Shafts to the unicorn.
  ctx.strokeStyle = '#b97e35'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, -46); ctx.lineTo(48, -52); ctx.stroke();
  // Unicorn body, legs, neck, head.
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 15;
  for (const [lx, ph] of [[38, 0], [52, Math.PI], [92, Math.PI], [104, 0]]) {
    ctx.beginPath(); ctx.moveTo(lx, -48);
    ctx.lineTo(lx + Math.sin(phase * 1.7 + ph) * 17, -4); ctx.stroke();
  }
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.ellipse(72, -66, 46, 29, 0, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.ellipse(112, -92, 24, 34, -0.55, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.ellipse(134, -112, 27, 19, 0.35, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#f8bbd0';
  ctx.beginPath(); ctx.ellipse(152, -104, 12, 9, 0.35, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#263238';
  ctx.beginPath(); ctx.arc(130, -118, 4.6, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#ffd54f';
  ctx.beginPath(); ctx.moveTo(122, -128); ctx.lineTo(140, -164); ctx.lineTo(136, -124); ctx.closePath(); ctx.fill();
  // Rainbow mane + tail.
  const mane = ['#ff5fa2', '#ffd54f', '#4fc3f7', '#81c784'];
  mane.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.ellipse(96 - i * 7, -104 + i * 13 + gallop * 3, 13, 24, 0.5, 0, 6.29);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(28 - i * 4, -76 + i * 12, 11, 22, -0.6, 0, 6.29);
    ctx.fill();
  });
  // Saddle blanket + heart.
  ctx.fillStyle = '#ba68c8';
  rr(ctx, 52, -92, 42, 26, 10); ctx.fill();
  star(ctx, 73, -79, 11, '#ffd54f');
  ctx.restore();
}

function drawNPC(ctx, npc, time, isTarget) {
  // NPCs wander around their home spot; walking = faster, bigger bob.
  const bob = npc.moving
    ? Math.abs(Math.sin(time * 9 + (npc.phase || 0))) * 6
    : Math.sin(time * 2.2 + npc.x) * 3;
  ctx.fillStyle = 'rgba(0,0,0,.16)';
  ctx.beginPath(); ctx.ellipse(npc.x, npc.y + 6, 34, 10, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = npc.color;
  ctx.beginPath(); ctx.ellipse(npc.x, npc.y - 34 + bob, 30, 36, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#fff8f0';
  ctx.beginPath(); ctx.ellipse(npc.x, npc.y - 22 + bob, 18, 22, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = npc.color;
  ctx.beginPath(); ctx.arc(npc.x, npc.y - 82 + bob, 27, 0, 6.29); ctx.fill();
  if (npc.kind === 'bunny') {
    for (const dx of [-14, 14]) {
      ctx.beginPath(); ctx.ellipse(npc.x + dx, npc.y - 128 + bob, 10, 30, dx * 0.012, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#ff9ecb';
      ctx.beginPath(); ctx.ellipse(npc.x + dx, npc.y - 126 + bob, 5, 20, dx * 0.012, 0, 6.29); ctx.fill();
      ctx.fillStyle = npc.color;
    }
  } else if (npc.kind === 'cat' || npc.kind === 'fox') {
    for (const dx of [-18, 18]) {
      ctx.beginPath();
      ctx.moveTo(npc.x + dx - 11, npc.y - 100 + bob);
      ctx.lineTo(npc.x + dx, npc.y - 128 + bob);
      ctx.lineTo(npc.x + dx + 11, npc.y - 100 + bob);
      ctx.closePath(); ctx.fill();
    }
    if (npc.kind === 'fox') {
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.ellipse(npc.x, npc.y - 70 + bob, 17, 12, 0, 0, 6.29); ctx.fill();
    }
  } else {
    for (const dx of [-21, 21]) {
      ctx.beginPath(); ctx.arc(npc.x + dx, npc.y - 102 + bob, 13, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#fff0f6';
      ctx.beginPath(); ctx.arc(npc.x + dx, npc.y - 102 + bob, 7, 0, 6.29); ctx.fill();
      ctx.fillStyle = npc.color;
    }
  }
  ctx.fillStyle = '#263238';
  ctx.beginPath(); ctx.arc(npc.x - 9, npc.y - 84 + bob, 3.6, 0, 6.29); ctx.arc(npc.x + 9, npc.y - 84 + bob, 3.6, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#ff8fab';
  ctx.beginPath(); ctx.ellipse(npc.x, npc.y - 74 + bob, 5, 3.6, 0, 0, 6.29); ctx.fill();
  pill(ctx, npc.x, npc.y + 30, npc.name, 21, 'rgba(74,20,90,.82)');
  if (isTarget) {
    const yy = npc.y - 168 + Math.sin(time * 4) * 7;
    ctx.fillStyle = '#ffd54f';
    ctx.beginPath(); ctx.moveTo(npc.x - 17, yy); ctx.lineTo(npc.x + 17, yy); ctx.lineTo(npc.x, yy + 26); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#c2185b'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#c2185b'; ctx.font = font(30); ctx.textAlign = 'center';
    ctx.fillText('!', npc.x, yy - 12);
  }
}

// ---------- main scene ----------
export function drawWorld(ctx, state, view) {
  const { cam, world, time } = state;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  drawSeaAndIsland(ctx, cam, view, time);
  drawRoads(ctx);
  drawRiverAndBridge(ctx);
  drawRainbowFalls(ctx, state, time);
  for (const f of world.flowers) {
    if (f.x < cam.x - 30 || f.x > cam.x + view.w + 30 || f.y < cam.y - 30 || f.y > cam.y + view.h + 30) continue;
    ctx.fillStyle = f.color;
    ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#fff9c4';
    ctx.beginPath(); ctx.arc(f.x, f.y, f.r * 0.42, 0, 6.29); ctx.fill();
  }
  beach(ctx, world);
  harbor(ctx, world, time);
  for (const h of world.houses) house(ctx, h);
  castle(ctx, 1700, 520);
  gate(ctx, 1500, 1180);
  drawFerrisWheel(ctx, time);
  // Lamps.
  LAMPS.forEach(([x, y], i) => {
    const lit = state.lampsLit.has(i);
    ctx.strokeStyle = '#6a1b9a'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 74); ctx.stroke();
    if (lit) {
      const g = ctx.createRadialGradient(x, y - 92, 4, x, y - 92, 74);
      g.addColorStop(0, 'rgba(255,241,150,.85)'); g.addColorStop(1, 'rgba(255,241,150,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - 92, 74, 0, 6.29); ctx.fill();
    }
    star(ctx, x, y - 92, 25, lit ? '#ffd54f' : '#b0bec5', time * (lit ? 0.8 : 0));
  });
  // Star candies still to collect.
  if (state.quest === 1) {
    STAR_SPOTS.forEach(([x, y], i) => {
      if (state.starsTaken.has(i)) return;
      const bob = Math.sin(time * 3 + i * 1.7) * 8;
      const g = ctx.createRadialGradient(x, y + bob, 4, x, y + bob, 58);
      g.addColorStop(0, 'rgba(255,213,79,.75)'); g.addColorStop(1, 'rgba(255,213,79,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y + bob, 58, 0, 6.29); ctx.fill();
      star(ctx, x, y + bob, 30, '#ffd54f', time * 1.6 + i);
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(x - 8, y - 9 + bob, 6, 0, 6.29); ctx.fill();
    });
  }
  // Rainbow gems still to find: big, glowing, impossible to miss.
  GEMS.forEach((gem, i) => {
    if (state.gemsTaken && state.gemsTaken.has(i)) return;
    if (gem.x < cam.x - 90 || gem.x > cam.x + view.w + 90 || gem.y < cam.y - 120 || gem.y > cam.y + view.h + 90) return;
    const bob = Math.sin(time * 2.6 + i * 1.9) * 9;
    const g = ctx.createRadialGradient(gem.x, gem.y + bob, 4, gem.x, gem.y + bob, 72);
    g.addColorStop(0, 'rgba(255,255,255,.85)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(gem.x, gem.y + bob, 72, 0, 6.29); ctx.fill();
    ctx.strokeStyle = gem.color; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(gem.x, gem.y + 46, 34 + Math.sin(time * 3 + i) * 6, 11, 0, 0, 6.29); ctx.stroke();
    gemShape(ctx, gem.x, gem.y + bob, 36, gem.color);
    star(ctx, gem.x + 34, gem.y - 34 + bob, 13, '#fff', time * 3 + i);
  });
  const sortedTrees = world.trees
    .filter((t) => t.x > cam.x - 120 && t.x < cam.x + view.w + 120 && t.y > cam.y - 160 && t.y < cam.y + view.h + 120)
    .sort((a, b) => a.y - b.y);
  for (const t of sortedTrees) if (t.y < state.player.y) lollipopTree(ctx, t, time);
  const target = questTarget(state);
  for (const npc of (state.npcs || NPCS)) drawNPC(ctx, npc, time, target && Math.hypot(npc.x - target[0], npc.y - target[1]) < 4);
  lighthouse(ctx, 2880, 430, state.lighthouseLit, time);
  // Player (cart under rider).
  const p = state.player;
  if (p.mounted) {
    drawCart(ctx, p.x, p.y + 6, 1.05, p.dir, p.phase);
    drawGirl(ctx, p.x - 52 * p.dir, p.y - 58, 0.92, p.dir, p.phase, true);
  } else {
    ctx.fillStyle = 'rgba(0,0,0,.18)';
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 5, 30, 10, 0, 0, 6.29); ctx.fill();
    drawGirl(ctx, p.x, p.y + 4, 1.0, p.dir, p.phase, false);
    // Parked cart waits beside her so E-to-ride is always visible.
    drawCart(ctx, p.x + 118 * p.dir, p.y + 10, 0.82, p.dir, 0);
  }
  for (const t of sortedTrees) if (t.y >= state.player.y) lollipopTree(ctx, t, time);
  // Balloons float above the world; petals drift on the breeze.
  drawBalloons(ctx, cam, view, time);
  drawPetals(ctx, cam, view, time);
  // Landmark labels (big pills) when on screen.
  for (const lm of LANDMARKS) {
    if (lm.x < cam.x - 160 || lm.x > cam.x + view.w + 160 || lm.y < cam.y - 200 || lm.y > cam.y + view.h + 80) continue;
    const yOff = lm.id === 'lighthouse' ? -330 : lm.id === 'castle' ? -268 : lm.id === 'falls' ? -392 : lm.id === 'ferris' ? -262 : lm.id === 'gate' ? -196 : -168;
    pill(ctx, lm.x, lm.y + yOff, `${lm.icon} ${lm.name}`, 27, 'rgba(74,20,90,.85)');
  }
  // Objective beacon.
  if (target && state.mode === 'play') {
    const pulse = 34 + Math.sin(time * 4) * 8;
    ctx.strokeStyle = '#ff4081'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(target[0], target[1] - 30, pulse, 0, 6.29); ctx.stroke();
    star(ctx, target[0], target[1] - 118 + Math.sin(time * 4) * 8, 26, '#ffd54f', time * 2);
  }
  // Particles: star bursts + the cart's rainbow trail (soft circles).
  for (const pt of state.particles) {
    ctx.globalAlpha = Math.max(0, Math.min(1, pt.life));
    if (pt.kind === 'trail') {
      ctx.fillStyle = pt.color;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, 6.29); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.beginPath(); ctx.arc(pt.x - pt.r * 0.3, pt.y - pt.r * 0.3, pt.r * 0.38, 0, 6.29); ctx.fill();
    } else {
      star(ctx, pt.x, pt.y, pt.r, pt.color, pt.rot);
    }
  }
  ctx.globalAlpha = 1;
  // Fireflies drift in at dusk (and during the sunset finale).
  const wash = dayWash(state.dayT ?? 0.3);
  const dusk = Math.max(wash.dusk, state.sunset || 0);
  if (dusk > 0.05) {
    for (let i = 0; i < 42; i++) {
      const fx = cam.x + ((i * 337 + Math.sin(time * 0.7 + i * 2.3) * 46) % (view.w + 80)) - 40;
      const fy = cam.y + ((i * 211 + Math.cos(time * 0.9 + i * 1.7) * 34) % (view.h + 60)) - 30;
      const tw = 0.45 + 0.55 * Math.abs(Math.sin(time * 2.4 + i * 2.9));
      ctx.globalAlpha = dusk * tw;
      const g = ctx.createRadialGradient(fx, fy, 1, fx, fy, 17);
      g.addColorStop(0, 'rgba(255,245,150,.95)'); g.addColorStop(1, 'rgba(255,245,150,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(fx, fy, 17, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#fff59d';
      ctx.beginPath(); ctx.arc(fx, fy, 3.4, 0, 6.29); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();

  // Day-cycle wash (dawn pink -> clear noon -> golden -> dusk purple);
  // eases off during the sunset finale so the two washes don't stack dark.
  const washAlpha = wash.alpha * (1 - (state.sunset || 0) * 0.7);
  if (washAlpha > 0.005) {
    ctx.fillStyle = `rgba(${wash.r},${wash.g},${wash.b},${washAlpha})`;
    ctx.fillRect(0, 0, view.w, view.h);
  }
  // Sunset wash for the finale.
  if (state.sunset > 0) {
    const g = ctx.createLinearGradient(0, 0, 0, view.h);
    g.addColorStop(0, `rgba(255,112,67,${0.34 * state.sunset})`);
    g.addColorStop(0.6, `rgba(255,64,129,${0.20 * state.sunset})`);
    g.addColorStop(1, `rgba(74,20,90,${0.28 * state.sunset})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, view.w, view.h);
  }
}

export function questTarget(state) {
  if (state.quest >= QUESTS.length) return null;
  // NPC quests point at the (wandering) NPC's live position.
  const npcQuest = { 0: 'mayor', 2: 'sailor', 4: 'fox' }[state.quest];
  if (npcQuest && state.npcs) {
    const npc = state.npcs.find((n) => n.id === npcQuest);
    if (npc) return [npc.x, npc.y];
  }
  if (state.quest === 1) {
    const next = STAR_SPOTS.findIndex((_, i) => !state.starsTaken.has(i));
    return next >= 0 ? STAR_SPOTS[next] : null;
  }
  if (state.quest === 3) {
    const next = LAMPS.findIndex((_, i) => !state.lampsLit.has(i));
    return next >= 0 ? LAMPS[next] : null;
  }
  return QUESTS[state.quest].target;
}

// ---------- HUD ----------
function panel(ctx, x, y, w, h, fill = 'rgba(74,20,90,.86)') {
  ctx.fillStyle = fill;
  rr(ctx, x, y, w, h, 22); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 3.5; ctx.stroke();
}

export function drawMinimap(ctx, state, view, big = false) {
  const w = big ? Math.min(view.w * 0.86, 1060) : 300;
  const h = w * (WORLD.h / WORLD.w);
  const x = big ? (view.w - w) / 2 : view.w - w - 18;
  const y = big ? (view.h - h) / 2 + 26 : view.h - h - 18;
  const sx = (wx) => x + (wx / WORLD.w) * w;
  const sy = (wy) => y + (wy / WORLD.h) * h;
  if (big) {
    ctx.fillStyle = 'rgba(38,10,54,.72)';
    ctx.fillRect(0, 0, view.w, view.h);
    ctx.fillStyle = '#fff'; ctx.font = font(46); ctx.textAlign = 'center';
    ctx.fillText(STR.mapTitle, view.w / 2, 58);
    ctx.font = font(25, 700); ctx.fillStyle = '#ffd9ec';
    ctx.fillText(STR.mapHint, view.w / 2, view.h - 26);
  }
  panel(ctx, x - 10, y - 10, w + 20, h + 20, big ? '#35b6e8' : 'rgba(53,182,232,.94)');
  ctx.save();
  rr(ctx, x, y, w, h, 16); ctx.clip();
  ctx.fillStyle = '#ffe3a3';
  ctx.beginPath(); ctx.ellipse(sx(ISLAND.cx), sy(ISLAND.cy), (ISLAND.rx / WORLD.w) * w, (ISLAND.ry / WORLD.h) * h, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#7ed957';
  ctx.beginPath(); ctx.ellipse(sx(ISLAND.cx), sy(ISLAND.cy), ((ISLAND.rx - 78) / WORLD.w) * w, ((ISLAND.ry - 78) / WORLD.h) * h, 0, 0, 6.29); ctx.fill();
  if (big) {
    // District tints + lollipop-tree dots so no meadow reads as empty.
    const tints = [[700, 620, 430, 'rgba(67,160,71,.25)'], [820, 1420, 400, 'rgba(255,183,213,.3)'],
      [1700, 520, 380, 'rgba(206,147,216,.25)'], [2620, 1780, 430, 'rgba(255,224,130,.5)'],
      [2750, 1050, 330, 'rgba(179,229,252,.35)'], [2880, 430, 300, 'rgba(255,213,79,.25)'],
      [1180, 1820, 360, 'rgba(179,229,252,.3)'], [1080, 900, 300, 'rgba(255,158,203,.25)']];
    for (const [tx, ty, tr, tc] of tints) {
      ctx.fillStyle = tc;
      ctx.beginPath(); ctx.ellipse(sx(tx), sy(ty), (tr / WORLD.w) * w, (tr * 0.72 / WORLD.h) * h, 0, 0, 6.29); ctx.fill();
    }
    if (state.world) {
      for (const t of state.world.trees) {
        ctx.fillStyle = t.color;
        ctx.beginPath(); ctx.arc(sx(t.x), sy(t.y), 5.5, 0, 6.29); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.85)';
        ctx.beginPath(); ctx.arc(sx(t.x) - 2, sy(t.y) - 2, 2, 0, 6.29); ctx.fill();
      }
    }
  }
  // River.
  ctx.strokeStyle = '#8d5a2b'; ctx.lineWidth = big ? 17 : 7; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let wy = 140; wy <= 2280; wy += 80) {
    const px = sx(riverX(wy)), py = sy(wy);
    wy === 140 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
  }
  ctx.stroke();
  // Roads = the route.
  ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = big ? 13 : 5.5; ctx.lineJoin = 'round';
  for (const road of ROADS) {
    ctx.beginPath();
    road.forEach(([wx, wy], i) => (i ? ctx.lineTo(sx(wx), sy(wy)) : ctx.moveTo(sx(wx), sy(wy))));
    ctx.stroke();
  }
  ctx.strokeStyle = '#ff5fa2'; ctx.lineWidth = big ? 4 : 2; ctx.setLineDash([big ? 13 : 6, big ? 11 : 5]);
  for (const road of ROADS) {
    ctx.beginPath();
    road.forEach(([wx, wy], i) => (i ? ctx.lineTo(sx(wx), sy(wy)) : ctx.moveTo(sx(wx), sy(wy))));
    ctx.stroke();
  }
  ctx.setLineDash([]);
  for (const lm of LANDMARKS) {
    if (lm.id === 'ferris' && big) {
      // The wheel itself on the map: pink rim, spokes, candy cabins.
      const fx = sx(lm.x), fy = sy(lm.y), fr = 30;
      ctx.strokeStyle = '#ff4081'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(fx, fy, fr, 0, 6.29); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 3.5;
      for (let i = 0; i < 4; i++) {
        const a = state.time * 0.16 + (i * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(fx + Math.cos(a) * fr, fy + Math.sin(a) * fr);
        ctx.lineTo(fx - Math.cos(a) * fr, fy - Math.sin(a) * fr); ctx.stroke();
      }
      for (let i = 0; i < 8; i++) {
        const a = state.time * 0.16 + (i * Math.PI) / 4;
        ctx.fillStyle = CABIN_COLORS[i];
        ctx.beginPath();
        ctx.arc(fx + Math.cos(a) * fr, fy + Math.sin(a) * fr, 7.5, 0, 6.29); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.stroke();
      }
      star(ctx, fx, fy, 11, '#ffd54f');
    } else {
      ctx.fillStyle = lm.color;
      ctx.beginPath(); ctx.arc(sx(lm.x), sy(lm.y), big ? 15 : 8, 0, 6.29); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = big ? 4 : 2.5; ctx.stroke();
    }
    if (big) {
      const off = { gate: [-120, -16], bridge: [56, 44], harbor: [8, -38], falls: [0, 42], village: [-30, 44], ferris: [0, -52] }[lm.id] ?? [0, -34];
      pill(ctx, sx(lm.x) + off[0], sy(lm.y) + off[1], `${lm.icon} ${lm.name}`, 25, 'rgba(74,20,90,.88)');
    }
  }
  // Rainbow gems still out there (◆ markers in their own colours).
  GEMS.forEach((gem, i) => {
    if (state.gemsTaken && state.gemsTaken.has(i)) return;
    gemShape(ctx, sx(gem.x), sy(gem.y), big ? 19 : 11, gem.color);
  });
  if (big) {
    // Balloon icons where the balloons drift + a compass rose.
    for (const b of BALLOONS) {
      const bx = sx(b.x + Math.sin(state.time * 0.07 + b.phase) * 185), by = sy(b.y);
      ctx.fillStyle = b.colors[0];
      ctx.beginPath(); ctx.arc(bx, by, 17, 0, 6.29); ctx.fill();
      ctx.fillStyle = b.colors[1];
      ctx.beginPath(); ctx.ellipse(bx, by, 9, 17, 0, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#b97e35';
      rr(ctx, bx - 7, by + 20, 14, 11, 3); ctx.fill();
    }
    const cxp = x + w - 58, cyp = y + h - 150;
    ctx.fillStyle = 'rgba(74,20,90,.85)';
    ctx.beginPath(); ctx.arc(cxp, cyp, 42, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3.5; ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 - Math.PI / 2;
      ctx.fillStyle = i === 0 ? '#ff4081' : '#ffd54f';
      ctx.beginPath();
      ctx.moveTo(cxp + Math.cos(a) * 34, cyp + Math.sin(a) * 34);
      ctx.lineTo(cxp + Math.cos(a + 2.2) * 11, cyp + Math.sin(a + 2.2) * 11);
      ctx.lineTo(cxp + Math.cos(a - 2.2) * 11, cyp + Math.sin(a - 2.2) * 11);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#fff'; ctx.font = font(24); ctx.textAlign = 'center';
    ctx.fillText('N', cxp, cyp - 50);
  }
  const target = questTarget(state);
  if (target) star(ctx, sx(target[0]), sy(target[1]), big ? 30 : 17, '#ffd54f', state.time * 2);
  // Player dot with white ring.
  ctx.fillStyle = '#ff4081';
  ctx.beginPath(); ctx.arc(sx(state.player.x), sy(state.player.y), big ? 16 : 10, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = big ? 5 : 3.5; ctx.stroke();
  ctx.restore();
  if (!big) pill(ctx, x + w / 2, y - 16, T('MAP · M', '地图 · M'), 20, '#c2185b');
}

export function drawHUD(ctx, state, view) {
  const q = QUESTS[Math.min(state.quest, QUESTS.length - 1)];
  const done = state.quest >= QUESTS.length;
  // Quest tracker, top-left, big and readable.
  panel(ctx, 18, 18, 520, 118);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd54f'; ctx.font = font(29);
  ctx.fillText(done ? T('★ Island saved!', '★ 岛屿得救啦！') : `★ ${q.title}`, 42, 52);
  ctx.fillStyle = '#fff'; ctx.font = font(26, 700);
  let goal = done ? STR.winSub : q.goal;
  if (state.quest === 1) goal += `  (${state.starsTaken.size}/8)`;
  if (state.quest === 3) goal += `  (${state.lampsLit.size}/3)`;
  wrapText(ctx, goal, 42, 94, 478, 31, 2);
  // Side-quest tracker under the main quest panel.
  const gemsFound = state.gemsTaken ? state.gemsTaken.size : 0;
  const sideText = state.rainbowUnlocked
    ? `🌈 ${STR.rainbowSub}`
    : STR.gemQuest.replace('{n}', gemsFound);
  ctx.font = font(23);
  const sideW = ctx.measureText(sideText).width + 26;
  pill(ctx, Math.max(278, sideW / 2 + 18), 164, sideText, 23,
    state.rainbowUnlocked ? '#8e24aa' : 'rgba(74,20,90,.85)');
  // Stars + gems + timer + mode, top-right.
  panel(ctx, view.w - 438, 18, 420, 74);
  star(ctx, view.w - 398, 55, 21, '#ffd54f');
  ctx.fillStyle = '#fff'; ctx.font = font(30);
  const mm = String(Math.floor(state.elapsed / 60)).padStart(2, '0');
  const ss = String(Math.floor(state.elapsed % 60)).padStart(2, '0');
  ctx.fillText(`${state.totalStars}`, view.w - 368, 56);
  gemShape(ctx, view.w - 306, 55, 19, '#e040fb');
  ctx.fillStyle = '#fff';
  ctx.fillText(`${gemsFound}/5   ${dayIcon(state.dayT ?? 0.3)} ${mm}:${ss}`, view.w - 278, 56);
  pill(ctx, view.w - 228, 122, state.player.mounted ? `🦄 ${STR.riding}` : `👣 ${STR.onFoot}`, 24,
       state.player.mounted ? '#c2185b' : 'rgba(74,20,90,.85)');
  // Objective arrow at screen edge / above player.
  const target = questTarget(state);
  if (target && state.mode === 'play') {
    const dx = target[0] - state.player.x, dy = target[1] - state.player.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 130) {
      const a = Math.atan2(dy, dx);
      const ax = view.w / 2 + Math.cos(a) * 150, ay = view.h / 2 - 40 + Math.sin(a) * 150;
      ctx.save();
      ctx.translate(ax, ay); ctx.rotate(a);
      ctx.fillStyle = '#ff4081';
      ctx.beginPath(); ctx.moveTo(34, 0); ctx.lineTo(-16, -21); ctx.lineTo(-6, 0); ctx.lineTo(-16, 21); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.stroke();
      ctx.restore();
      pill(ctx, ax, ay + 44, `${Math.round(dist / 10)}m`, 21, 'rgba(194,24,91,.9)');
    }
  }
  // Controls strip, bottom-left.
  panel(ctx, 18, view.h - 66, 650, 50, 'rgba(38,10,54,.72)');
  ctx.fillStyle = '#ffe3f1'; ctx.font = font(20, 700); ctx.textAlign = 'left';
  ctx.fillText(STR.how, 38, view.h - 40);
  drawMinimap(ctx, state, view, false);
  // Dialogue box.
  if (state.dialogue) {
    const d = state.dialogue;
    panel(ctx, 140, view.h - 200, Math.min(800, view.w - 480), 118, 'rgba(255,248,240,.96)');
    ctx.fillStyle = '#c2185b'; ctx.font = font(28); ctx.textAlign = 'left';
    ctx.fillText(d.name, 178, view.h - 166);
    ctx.fillStyle = '#4a145a'; ctx.font = font(27, 700);
    wrapText(ctx, d.text, 178, view.h - 126, Math.min(730, view.w - 550), 33, 2);
  }
  // Banner (quest complete etc).
  if (state.banner && state.time < state.banner.until) {
    const scale = 1 + Math.max(0, state.banner.until - state.time - 2.2) * 0.35;
    ctx.save();
    ctx.translate(view.w / 2, 196); ctx.scale(scale, scale);
    pill(ctx, 0, 0, state.banner.text, 42, '#c2185b');
    ctx.restore();
  }
  if (state.paused) pill(ctx, view.w / 2, view.h / 2, STR.paused, 40, 'rgba(38,10,54,.92)');
}

function wrapText(ctx, text, x, y, maxW, lineH, maxLines) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = word; }
    else line = test;
  }
  if (line) lines.push(line);
  // Chinese text has no spaces: hard-wrap by characters if one long line.
  const out = [];
  for (const l of lines) {
    if (ctx.measureText(l).width <= maxW) { out.push(l); continue; }
    let cur = '';
    for (const ch of l) {
      if (ctx.measureText(cur + ch).width > maxW) { out.push(cur); cur = ch; }
      else cur += ch;
    }
    if (cur) out.push(cur);
  }
  out.slice(0, maxLines).forEach((l, i) => ctx.fillText(l, x, y + i * lineH));
}

export function drawTitle(ctx, state, view) {
  ctx.fillStyle = 'rgba(74,20,90,.34)';
  ctx.fillRect(0, 0, view.w, view.h);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = font(96);
  ctx.lineWidth = 16; ctx.strokeStyle = '#c2185b'; ctx.lineJoin = 'round';
  ctx.strokeText(STR.title, view.w / 2, 128);
  ctx.fillStyle = '#fff';
  ctx.fillText(STR.title, view.w / 2, 128);
  pill(ctx, view.w / 2, 208, `🦄 ${STR.subtitle} ★`, 34, '#7b1fa2');
  // The five rainbow gems to hunt, bobbing above the start button.
  GEMS.forEach((gem, i) => {
    const gx = view.w / 2 + (i - 2) * 74;
    const gy = view.h - 228 + Math.sin(state.time * 2.6 + i * 1.9) * 7;
    gemShape(ctx, gx, gy, 27, gem.color);
  });
  const pulse = 1 + Math.sin(state.time * 4) * 0.045;
  ctx.save(); ctx.translate(view.w / 2, view.h - 148); ctx.scale(pulse, pulse);
  pill(ctx, 0, 0, `▶ ${STR.start}`, 36, '#ff4081');
  ctx.restore();
  pill(ctx, view.w / 2, view.h - 78, STR.how, 24, 'rgba(38,10,54,.85)');
}

export function drawWin(ctx, state, view) {
  panel(ctx, view.w / 2 - 470, 84, 940, 196, 'rgba(74,20,90,.9)');
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd54f'; ctx.font = font(44);
  ctx.fillText(`★ ${STR.win} ★`, view.w / 2, 140);
  ctx.fillStyle = '#fff'; ctx.font = font(25, 700);
  ctx.fillText(STR.winSub, view.w / 2, 196);
  const mm = String(Math.floor(state.elapsed / 60)).padStart(2, '0');
  const ss = String(Math.floor(state.elapsed % 60)).padStart(2, '0');
  ctx.fillStyle = '#ffd9ec'; ctx.font = font(27, 700);
  const gemsFound = state.gemsTaken ? state.gemsTaken.size : 0;
  ctx.fillText(`${STR.questsDone} 6/6 · ${STR.stars} ${state.totalStars} · ◆ ${STR.gems} ${gemsFound}/5${state.rainbowUnlocked ? ' 🌈' : ''} · ${STR.time} ${mm}:${ss}`, view.w / 2, 240);
  pill(ctx, view.w / 2, view.h - 70, STR.again, 26, '#c2185b');
}

export function drawHelp(ctx, view) {
  ctx.fillStyle = 'rgba(38,10,54,.72)';
  ctx.fillRect(0, 0, view.w, view.h);
  panel(ctx, view.w / 2 - 470, view.h / 2 - 252, 940, 504, 'rgba(255,248,240,.97)');
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#c2185b'; ctx.font = font(46);
  ctx.fillText(STR.helpTitle, view.w / 2, view.h / 2 - 192);
  ctx.fillStyle = '#4a145a'; ctx.font = font(28, 700); ctx.textAlign = 'left';
  STR.help.forEach((line, i) => ctx.fillText(`• ${line}`, view.w / 2 - 420, view.h / 2 - 124 + i * 52));
}
