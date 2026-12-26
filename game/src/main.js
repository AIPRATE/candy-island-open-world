// Candy Island — a pink-haired unicorn explorer's open world.
// Walk or ride across one big candy island, follow the quest chain through
// ten landmarks (including the turning Candy Ferris Wheel), and light the
// lighthouse at sunset. Side quest: hunt the five rainbow gems to wake
// Rainbow Falls (rainbow arch + fireworks). NPCs wander their home spots,
// the day cycles dawn->dusk with fireflies, candy balloons drift overhead,
// petals float on the breeze, and the unicorn cart leaves a rainbow trail.
// Controls: WASD/arrows move · E/F mount cart · Shift dash · Space talk ·
// M map · H help · P pause · N sound · R restart after winning.
// Screenshot poses: ?shot=start|play|map|end

import { WORLD, NPCS, STAR_SPOTS, LAMPS, GEMS, FALLS, FERRIS, QUESTS, STR, T } from './config.js';
import { buildWorld, solids, walkable } from './world.js';
import { drawWorld, drawHUD, drawMinimap, drawTitle, drawWin, drawHelp, questTarget } from './render.js';
import { ensureAudio, startMusic, sfx, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const view = { w: 1280, h: 720 };
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  view.w = window.innerWidth;
  view.h = window.innerHeight;
  view.dpr = dpr;
}
window.addEventListener('resize', resize);
resize();

const world = buildWorld();
const solidList = solids(world);

const state = {
  mode: 'title', // title | play | win
  time: 0,
  elapsed: 0,
  quest: 0,
  starsTaken: new Set(),
  lampsLit: new Set(),
  gemsTaken: new Set(),
  rainbowUnlocked: false,
  totalStars: 0,
  lighthouseLit: false,
  sunset: 0,
  dayT: 0.22, // day cycle 0..1 (dawn -> noon -> golden -> dusk), ~4 min loop
  // Live NPC copies that wander around their home spots.
  npcs: NPCS.map((n, i) => ({ ...n, homeX: n.x, homeY: n.y, tx: n.x, ty: n.y,
                              wait: i * 0.7, moving: false, phase: i * 1.7 })),
  dialogue: null,
  banner: null,
  paused: false,
  mapOpen: false,
  helpOpen: false,
  particles: [],
  player: { x: 820, y: 1470, dir: 1, phase: 0, mounted: false, moving: false },
  cam: { x: 0, y: 0 },
  world,
};

const DIALOGUE = {
  mayor: T('Welcome to Candy Island! Our lighthouse went dark — and 5 rainbow gems are hidden out there. Find them to wake Rainbow Falls!',
           '欢迎来到糖果岛！我们的灯塔熄灭了——岛上还藏着 5 颗彩虹宝石，找到它们就能唤醒彩虹瀑布！'),
  baker: T('Fresh marshmallow buns! Take this parcel to Captain Miso at the harbor, please.',
           '新鲜的棉花糖面包！请把这个包裹送到港口的味噌船长手里。'),
  sailor: T('A parcel for me? Wonderful! Light the candy lamps on your way back, sailor!',
            '给我的包裹？太棒了！回去的路上把糖果路灯都点亮吧！'),
  fox: T('You found me! The lighthouse keeper is waiting at Lighthouse Point. Ride, ride!',
         '你找到我啦！守塔人在灯塔角等你。快骑小车出发吧！'),
  princess: T('A rainbow gem glitters east of my castle! Press M — gems are ◆ on your map.',
              '城堡东边有一颗彩虹宝石在闪光！按 M 看地图，宝石标着 ◆。'),
  keeper: T('The great lamp is ready. Stand by the lighthouse and let the star candies shine!',
            '大灯已经准备好了。站在灯塔旁，让星星糖发光吧！'),
};

function say(name, text, secs = 4.5) {
  state.dialogue = { name, text, until: state.time + secs };
}
function banner(text) {
  state.banner = { text, until: state.time + 3 };
}
function burst(x, y, n = 16) {
  const colors = ['#ffd54f', '#ff5fa2', '#4fc3f7', '#81c784', '#ba68c8'];
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.28, sp = 60 + Math.random() * 190;
    state.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 70,
      r: 7 + Math.random() * 11, rot: Math.random() * 6.28,
      color: colors[i % colors.length], life: 1,
    });
  }
}
function completeQuest(nextDialogue) {
  sfx.quest();
  banner(`★ ${STR.questDone}`);
  burst(state.player.x, state.player.y - 90, 26);
  state.quest++;
  if (nextDialogue) say(nextDialogue[0], nextDialogue[1], 5.5);
  announce();
}
function announce() {
  if (!statusEl) return;
  const q = QUESTS[state.quest];
  const gems = `${STR.gems} ${state.gemsTaken.size}/5`;
  statusEl.textContent = q ? `${q.title}. ${q.goal}. ${gems}` : `${STR.win} ${gems}`;
}

// ---------- input ----------
const keys = new Set();
let touchVec = null;
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  ensureAudio();
  if (state.mode === 'title' && (k === 'enter' || k === ' ')) return startGame();
  if (k === 'm' || k === 'tab') { e.preventDefault(); state.mapOpen = !state.mapOpen; sfx.pop(); return; }
  if (k === 'escape') { state.mapOpen = false; state.helpOpen = false; return; }
  if (k === 'h') { state.helpOpen = !state.helpOpen; return; }
  if (k === 'p') { state.paused = !state.paused; return; }
  if (k === 'n') { toggleMute(); return; }
  if (k === 'r' && state.mode === 'win') return location.reload();
  if ((k === 'e' || k === 'f') && state.mode !== 'title') return toggleMount();
  if (k === ' ' && state.mode === 'play') interact();
  keys.add(k);
});
window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
canvas.addEventListener('pointerdown', (e) => {
  ensureAudio();
  if (state.mode === 'title') return startGame();
  touchVec = { id: e.pointerId, ox: e.clientX, oy: e.clientY, dx: 0, dy: 0 };
});
canvas.addEventListener('pointermove', (e) => {
  if (touchVec && e.pointerId === touchVec.id) {
    touchVec.dx = e.clientX - touchVec.ox;
    touchVec.dy = e.clientY - touchVec.oy;
  }
});
const endTouch = (e) => { if (touchVec && e.pointerId === touchVec.id) touchVec = null; };
canvas.addEventListener('pointerup', endTouch);
canvas.addEventListener('pointercancel', endTouch);
canvas.addEventListener('dblclick', () => { if (state.mode !== 'title') toggleMount(); });

function startGame() {
  if (state.mode !== 'title') return;
  state.mode = 'play';
  ensureAudio();
  startMusic();
  sfx.quest();
  say(NPCS[0].name, DIALOGUE.mayor, 6);
  announce();
}
function toggleMount() {
  state.player.mounted = !state.player.mounted;
  sfx.mount();
  burst(state.player.x, state.player.y - 50, 10);
}
function interact() {
  const p = state.player;
  // The ferris wheel plaza: Space by the ticket booth for a little show.
  if (Math.hypot(p.x - FERRIS.x, p.y - (FERRIS.y + 185)) < 240) {
    say(T('Candy Ferris Wheel', '糖果摩天轮'),
        T('The great wheel turns all day and balloons drift overhead — what a view of the island!',
          '大摩天轮整天转个不停，热气球在头顶飘着——整座岛的风景都看得见！'), 5);
    burst(FERRIS.x, FERRIS.y, 22);
    sfx.pop();
    return;
  }
  for (const npc of state.npcs) {
    if (Math.hypot(p.x - npc.x, p.y - npc.y) < 130) {
      say(npc.name, DIALOGUE[npc.id], 5);
      sfx.pop();
      return;
    }
  }
}

// ---------- side quest: rainbow gems ----------
function updateGems() {
  const p = state.player;
  GEMS.forEach((gem, i) => {
    if (state.gemsTaken.has(i)) return;
    if (Math.hypot(p.x - gem.x, p.y - gem.y) >= 82) return;
    state.gemsTaken.add(i);
    sfx.gem(state.gemsTaken.size);
    burst(gem.x, gem.y, 30);
    if (state.gemsTaken.size >= GEMS.length && !state.rainbowUnlocked) {
      state.rainbowUnlocked = true;
      sfx.rainbow();
      banner(STR.rainbowUnlocked);
      burst(p.x, p.y - 140, 60);
      burst(FALLS.x, FALLS.y - 330, 60);
      say(T('Rainbow Falls', '彩虹瀑布'), STR.rainbowSub, 6);
    } else {
      banner(STR.gemFound.replace('{name}', gem.name).replace('{n}', state.gemsTaken.size));
    }
    announce();
  });
}

// NPCs stroll around their home spot, pausing to look around.
function updateNPCs(dt) {
  for (const npc of state.npcs) {
    if (npc.wait > 0) { npc.wait -= dt; npc.moving = false; continue; }
    const dx = npc.tx - npc.x, dy = npc.ty - npc.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 8) {
      npc.wait = 1.2 + Math.random() * 2.6;
      npc.moving = false;
      const a = Math.random() * 6.28, r = 30 + Math.random() * 62;
      npc.tx = npc.homeX + Math.cos(a) * r;
      npc.ty = npc.homeY + Math.sin(a) * r * 0.72;
      continue;
    }
    const step = 34 * dt;
    const nx = npc.x + (dx / dist) * step;
    const ny = npc.y + (dy / dist) * step;
    // Allow stepping out if a tree solid overlaps the current spot.
    if (walkable(nx, ny, solidList) || !walkable(npc.x, npc.y, solidList)) {
      npc.x = nx; npc.y = ny; npc.moving = true;
    }
    else { npc.wait = 0.6; npc.tx = npc.homeX; npc.ty = npc.homeY; npc.moving = false; }
  }
}

// ---------- quest logic ----------
function updateQuests() {
  const p = state.player;
  const near = (x, y, r) => Math.hypot(p.x - x, p.y - y) < r;
  const npcAt = (id) => state.npcs.find((n) => n.id === id);
  switch (state.quest) {
    case 0: {
      const mayor = npcAt('mayor');
      if (near(mayor.x, mayor.y, 130)) completeQuest([NPCS[0].name, DIALOGUE.mayor]);
      break;
    }
    case 1:
      STAR_SPOTS.forEach(([x, y], i) => {
        if (!state.starsTaken.has(i) && near(x, y, 74)) {
          state.starsTaken.add(i);
          state.totalStars++;
          sfx.star();
          burst(x, y, 18);
          banner(`★ ${STR.stars} ${state.starsTaken.size}/8`);
          if (state.starsTaken.size >= 8) {
            completeQuest([NPCS[1].name, DIALOGUE.baker]);
          }
        }
      });
      break;
    case 2: {
      const sailor = npcAt('sailor');
      if (near(sailor.x, sailor.y, 140)) completeQuest([NPCS[2].name, DIALOGUE.sailor]);
      break;
    }
    case 3:
      LAMPS.forEach(([x, y], i) => {
        if (!state.lampsLit.has(i) && near(x, y, 110)) {
          state.lampsLit.add(i);
          sfx.lamp();
          burst(x, y - 92, 20);
          banner(`★ ${state.lampsLit.size}/3`);
          if (state.lampsLit.size >= 3) completeQuest([NPCS[3].name, DIALOGUE.fox]);
        }
      });
      break;
    case 4: {
      const fox = npcAt('fox');
      if (near(fox.x, fox.y, 140)) completeQuest([NPCS[3].name, DIALOGUE.fox]);
      break;
    }
    case 5:
      if (near(2880, 520, 190)) {
        state.quest = 6;
        state.lighthouseLit = true;
        state.mode = 'win';
        sfx.win();
        burst(2880, 240, 60);
        say(NPCS[5].name, DIALOGUE.keeper, 7);
        announce();
      }
      break;
    default:
      break;
  }
}

// ---------- screenshot poses ----------
function applyShot() {
  const p = state.player;
  if (shot === 'start') {
    state.mode = 'title';
    p.x = 900; p.y = 1490; p.dir = 1; p.mounted = true; p.phase = 2.2;
    state.quest = 0;
    state.dayT = 0.22;
  } else if (shot === 'play') {
    state.mode = 'play';
    p.x = 1980; p.y = 1258; p.dir = 1; p.mounted = true; p.phase = 3.4;
    state.quest = 1;
    state.starsTaken = new Set([0, 1, 2, 3, 4]);
    state.gemsTaken = new Set([0, 1, 4]); // 3/5; topaz gem glitters past the bridge
    state.totalStars = 5;
    state.elapsed = 154;
    state.dayT = 0.62; // golden afternoon
    say(NPCS[2].name, T('Cross the Chocolate Bridge — a rainbow gem glitters ahead!', '穿过巧克力桥——前面有颗彩虹宝石在闪光！'), 999);
  } else if (shot === 'map') {
    state.mode = 'play';
    p.x = 1500; p.y = 1180; p.dir = 1; p.mounted = true;
    state.quest = 2;
    state.gemsTaken = new Set([0, 1, 4]);
    state.totalStars = 8;
    state.elapsed = 326;
    state.dayT = 0.3;
    state.mapOpen = true;
  } else if (shot === 'end') {
    state.mode = 'win';
    p.x = 2720; p.y = 560; p.dir = 1; p.mounted = true; p.phase = 1.4;
    state.quest = 6;
    state.gemsTaken = new Set([0, 1, 2, 3, 4]);
    state.rainbowUnlocked = true;
    state.totalStars = 8;
    state.elapsed = 512;
    state.dayT = 0.85;
    state.lighthouseLit = true;
    state.sunset = 1;
    burst(2880, 250, 34);
  }
  updateCamera(1);
}
function updateCamera(snap = 0) {
  const p = state.player;
  const tx = Math.max(-60, Math.min(WORLD.w - view.w + 60, p.x - view.w / 2));
  const ty = Math.max(-60, Math.min(WORLD.h - view.h + 60, p.y - view.h / 2));
  if (snap) { state.cam.x = tx; state.cam.y = ty; }
  else {
    state.cam.x += (tx - state.cam.x) * 0.12;
    state.cam.y += (ty - state.cam.y) * 0.12;
  }
}
applyShot();

// ---------- main loop ----------
let last = performance.now();
let stepSoundAt = 0;
let fireworkAt = 0;
const TRAIL_COLORS = ['#ef5350', '#ff9800', '#ffd54f', '#43a047', '#29b6f6', '#8e24aa'];
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.time += dt;
  const frozen = state.paused || state.mapOpen || state.helpOpen;

  if (!frozen) {
    // The island day rolls on (title screen included, very slowly there).
    state.dayT = (state.dayT + dt / (state.mode === 'title' ? 900 : 240)) % 1;
    updateNPCs(dt);
  }
  if (!frozen && state.mode !== 'title') {
    state.elapsed += state.mode === 'play' ? dt : 0;
    let mx = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
    let my = (keys.has('s') || keys.has('arrowdown') ? 1 : 0) - (keys.has('w') || keys.has('arrowup') ? 1 : 0);
    if (touchVec && Math.hypot(touchVec.dx, touchVec.dy) > 18) {
      const len = Math.hypot(touchVec.dx, touchVec.dy);
      mx = touchVec.dx / len; my = touchVec.dy / len;
    }
    const p = state.player;
    p.moving = mx !== 0 || my !== 0;
    if (p.moving) {
      const len = Math.hypot(mx, my);
      const dash = keys.has('shift') ? 1.55 : 1;
      // Main-session polish: cart gallop a touch faster so crossing the
      // whole island to the lighthouse feels like a ride, not a commute.
      const speed = (p.mounted ? 505 : 262) * dash;
      const nx = p.x + (mx / len) * speed * dt;
      const ny = p.y + (my / len) * speed * dt;
      if (walkable(nx, p.y, solidList)) p.x = nx;
      if (walkable(p.x, ny, solidList)) p.y = ny;
      if (mx !== 0) p.dir = mx > 0 ? 1 : -1;
      p.phase += dt * (p.mounted ? 11 : 9) * dash;
      if (state.time > stepSoundAt) { sfx.step(); stepSoundAt = state.time + 0.34; }
      if (p.mounted && Math.random() < 0.85) {
        // Rainbow trail streaming from the cart (brighter once the falls wake).
        const ci = Math.floor(state.time * 9) % TRAIL_COLORS.length;
        state.particles.push({
          kind: 'trail',
          x: p.x - p.dir * 118, y: p.y - 34 + Math.random() * 30,
          vx: -p.dir * (30 + Math.random() * 30), vy: -14 - Math.random() * 18,
          r: (state.rainbowUnlocked ? 11 : 8) + Math.random() * 7,
          rot: 0, color: TRAIL_COLORS[ci], life: state.rainbowUnlocked ? 1.15 : 0.9,
        });
      }
    }
    if (state.mode === 'play') updateQuests();
    updateGems(); // side quest runs in play and while exploring after winning
    // Fireworks over Rainbow Falls once awakened, when you're near enough to see.
    if (state.rainbowUnlocked && state.time > fireworkAt &&
        Math.hypot(p.x - FALLS.x, p.y - FALLS.y) < 980) {
      burst(FALLS.x + (Math.random() - 0.5) * 420, FALLS.y - 360 - Math.random() * 120, 34);
      fireworkAt = state.time + 2.4;
    }
    if (state.lighthouseLit && state.sunset < 1) state.sunset = Math.min(1, state.sunset + dt * 0.35);
  }
  if (state.dialogue && state.time > state.dialogue.until) state.dialogue = null;
  for (const pt of state.particles) {
    pt.x += pt.vx * dt; pt.y += pt.vy * dt;
    pt.vy += (pt.kind === 'trail' ? -24 : 130) * dt; // trail bubbles float up
    pt.rot += dt * 4; pt.life -= dt * 0.85;
  }
  state.particles = state.particles.filter((pt) => pt.life > 0);
  updateCamera(shot ? 1 : 0);

  ctx.setTransform(view.dpr || 1, 0, 0, view.dpr || 1, 0, 0);
  drawWorld(ctx, state, view);
  if (state.mode === 'title') drawTitle(ctx, state, view);
  else drawHUD(ctx, state, view);
  if (state.mode === 'win') drawWin(ctx, state, view);
  if (state.mapOpen) drawMinimap(ctx, state, view, true);
  if (state.helpOpen) drawHelp(ctx, view);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Exposed for quick console checks / automated smoke tests.
window.__candyIsland = { state, questTarget: () => questTarget(state) };
