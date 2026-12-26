// World generation (seeded, deterministic) and movement collision.

import { ISLAND, riverX, BRIDGE, BRIDGE2, ROADS, FERRIS } from './config.js';

// Small seeded RNG so the island is the same every visit (and in screenshots).
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const onIsland = (x, y, pad = 0) => {
  const dx = (x - ISLAND.cx) / (ISLAND.rx - pad);
  const dy = (y - ISLAND.cy) / (ISLAND.ry - pad);
  return dx * dx + dy * dy <= 1;
};

function distToRoads(x, y) {
  let best = 1e9;
  for (const road of ROADS) {
    for (let i = 0; i + 1 < road.length; i++) {
      const [ax, ay] = road[i], [bx, by] = road[i + 1];
      const dx = bx - ax, dy = by - ay;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
      best = Math.min(best, Math.hypot(x - (ax + dx * t), y - (ay + dy * t)));
    }
  }
  return best;
}

const CANDY = ['#ff5fa2', '#ffd54f', '#4fc3f7', '#81c784', '#ba68c8', '#ff8a65', '#f06292'];

export function buildWorld() {
  const rnd = mulberry32(20261224);
  const trees = [], flowers = [], rocks = [], houses = [], umbrellas = [], boats = [];

  // Lollipop forest: dense spiral trees in the north-west, sprinkled elsewhere.
  for (let i = 0; i < 900 && trees.length < 150; i++) {
    const inForest = i < 620;
    const x = inForest ? 330 + rnd() * 780 : 300 + rnd() * 2800;
    const y = inForest ? 300 + rnd() * 640 : 260 + rnd() * 1900;
    if (!onIsland(x, y, 90) || distToRoads(x, y) < 95) continue;
    if (Math.abs(x - riverX(y)) < 130) continue;
    if (Math.hypot(x - FERRIS.x, y - FERRIS.y) < 245) continue; // ferris plaza
    if (trees.some((t) => Math.hypot(t.x - x, t.y - y) < 105)) continue;
    trees.push({ x, y, r: 34 + rnd() * 26, color: CANDY[(rnd() * CANDY.length) | 0], phase: rnd() * 6.28 });
  }
  for (let i = 0; i < 700; i++) {
    const x = 260 + rnd() * 2900, y = 240 + rnd() * 1950;
    if (!onIsland(x, y, 70) || Math.abs(x - riverX(y)) < 95) continue;
    flowers.push({ x, y, color: CANDY[(rnd() * CANDY.length) | 0], r: 5 + rnd() * 6 });
  }
  for (let i = 0; i < 60; i++) {
    const x = 300 + rnd() * 2800, y = 280 + rnd() * 1850;
    if (!onIsland(x, y, 80) || distToRoads(x, y) < 80) continue;
    rocks.push({ x, y, r: 16 + rnd() * 22 });
  }
  // Marshmallow village houses (rounded pastel cottages around the plaza).
  const houseSpots = [[640, 1330], [980, 1490], [660, 1560], [1010, 1540], [960, 1160], [560, 1440]];
  houseSpots.forEach(([x, y], i) => houses.push({ x, y, w: 130, h: 105, color: CANDY[i % CANDY.length] }));
  // Jellybean beach umbrellas + harbor boats.
  for (let i = 0; i < 9; i++) umbrellas.push({ x: 2380 + rnd() * 560, y: 1720 + rnd() * 300, color: CANDY[i % CANDY.length] });
  boats.push({ x: 2980, y: 980, color: '#ff5fa2' }, { x: 3050, y: 1150, color: '#4fc3f7' }, { x: 2960, y: 1320, color: '#ffd54f' });
  return { trees, flowers, rocks, houses, umbrellas, boats };
}

// Solid circles: castle, lighthouse, houses, gate posts, big trees.
export function solids(world) {
  const s = [
    { x: 1700, y: 500, r: 150 }, { x: 2880, y: 410, r: 78 },
    { x: 1405, y: 1180, r: 30 }, { x: 1595, y: 1180, r: 30 },
    { x: 1180, y: 1760, r: 96 }, // Rainbow Falls cliff + pond
    { x: FERRIS.x, y: FERRIS.y + 185, r: 72 }, // ferris wheel legs + booth
  ];
  for (const h of world.houses) s.push({ x: h.x, y: h.y, r: 72 });
  for (const t of world.trees) s.push({ x: t.x, y: t.y + 18, r: 20 });
  return s;
}

// Can the player stand at (x,y)? Sea and chocolate river block, bridges cross.
export function walkable(x, y, solidList) {
  if (!onIsland(x, y, 46)) return false;
  const onBridge = (y > BRIDGE.y0 && y < BRIDGE.y1) || (y > BRIDGE2.y0 && y < BRIDGE2.y1);
  if (!onBridge && Math.abs(x - riverX(y)) < 78) return false;
  for (const s of solidList) {
    if (Math.hypot(x - s.x, y - s.y) < s.r + 16) return false;
  }
  return true;
}
