// Candy Island — world data, landmarks, quests and bilingual text.
// One big hand-built island (3400x2400 world units) crossed on foot or by
// unicorn cart. English by default; index-zh.html sets window.__LANG='zh'.
// Iteration 2 (2026-12-25): Rainbow Falls + a 5-gem side quest that unlocks
// the full rainbow and fireworks, on top of the six-quest main chain.
// Iteration 3 (2026-12-26): a tenth landmark, the turning Candy Ferris
// Wheel, plus candy hot-air balloons drifting over the island and drifting
// candy petals, so the meadows between districts feel alive.

export const LANG = (typeof window !== 'undefined' && window.__LANG === 'zh') ? 'zh' : 'en';
export const T = (en, zh) => (LANG === 'zh' ? zh : en);

export const WORLD = { w: 3400, h: 2400 };
// Island landmass: a fat ellipse with a sandy rim; outside it is sea.
export const ISLAND = { cx: 1700, cy: 1200, rx: 1620, ry: 1100 };

export const LANDMARKS = [
  { id: 'village',    x: 820,  y: 1420, icon: '⌂', color: '#ff8fab',
    name: T('Marshmallow Village', '棉花糖村') },
  { id: 'forest',     x: 700,  y: 620,  icon: '♣', color: '#43a047',
    name: T('Lollipop Forest', '棒棒糖森林') },
  { id: 'castle',     x: 1700, y: 520,  icon: '♜', color: '#ab47bc',
    name: T('Cupcake Castle', '纸杯蛋糕城堡') },
  { id: 'gate',       x: 1500, y: 1180, icon: '∩', color: '#ef5350',
    name: T('Candy Cane Gate', '拐杖糖大门') },
  { id: 'ferris',     x: 1080, y: 900,  icon: '◎', color: '#ff4081',
    name: T('Candy Ferris Wheel', '糖果摩天轮') },
  { id: 'bridge',     x: 2050, y: 1250, icon: '≋', color: '#8d5a2b',
    name: T('Chocolate Bridge', '巧克力桥') },
  { id: 'beach',      x: 2620, y: 1780, icon: '☀', color: '#ffb300',
    name: T('Jellybean Beach', '软糖豆海滩') },
  { id: 'harbor',     x: 2750, y: 1050, icon: '⚓', color: '#29b6f6',
    name: T('Starlight Harbor', '星光港') },
  { id: 'lighthouse', x: 2880, y: 430,  icon: '✦', color: '#ffd54f',
    name: T('Lighthouse Point', '灯塔角') },
  { id: 'falls',      x: 1180, y: 1820, icon: '◆', color: '#e040fb',
    name: T('Rainbow Falls', '彩虹瀑布') },
];
export const landmark = (id) => LANDMARKS.find((l) => l.id === id);

// The Candy Ferris Wheel (hub centre; the wheel turns all day, cabins stay
// upright) and the candy hot-air balloons that drift over the island.
export const FERRIS = { x: 1080, y: 900, r: 175 };
export const BALLOONS = [
  { x: 1420, y: 1450, s: 1.0, phase: 0.0, colors: ['#ff5fa2', '#ffd54f', '#4fc3f7'] },
  { x: 2050, y: 1010, s: 0.9, phase: 2.2, colors: ['#ba68c8', '#ff8a65', '#81c784'] },
  { x: 3020, y: 620,  s: 0.95, phase: 4.1, colors: ['#4fc3f7', '#ff5fa2', '#ffd54f'] },
  { x: 620,  y: 1980, s: 0.85, phase: 5.3, colors: ['#81c784', '#ffd54f', '#ff5fa2'] },
];

// Road network: cream paths joining every landmark (the visible route).
export const ROADS = [
  [[820, 1420], [1050, 1320], [1280, 1240], [1500, 1180], [1780, 1210], [2050, 1250],
   [2320, 1220], [2560, 1130], [2750, 1050]],
  [[820, 1420], [760, 1080], [700, 820], [700, 620]],
  [[700, 620], [1050, 540], [1400, 520], [1700, 520]],
  [[1700, 520], [1700, 820], [1580, 1040], [1500, 1180]],
  [[2750, 1050], [2820, 760], [2880, 430]],
  [[2050, 1250], [2280, 1500], [2480, 1660], [2620, 1780]],
  // Southern loop: village -> Rainbow Falls -> south bridge -> beach road,
  // so the falls are part of the route network, not a dead end.
  [[820, 1420], [1020, 1660], [1180, 1820], [1500, 1900], [1720, 1800],
   [1937, 1725], [2160, 1640], [2280, 1500]],
];

// Chocolate River: a wavy north-south band; two waffle bridges cross it
// (the Chocolate Bridge landmark, plus the southern loop bridge).
export const riverX = (y) => 2050 + Math.sin(y / 330) * 130;
export const BRIDGE = { y0: 1160, y1: 1340 };
export const BRIDGE2 = { y0: 1640, y1: 1810 };

export const NPCS = [
  { id: 'mayor', kind: 'bunny', x: 880, y: 1360, color: '#f8bbd0',
    name: T('Mayor Mochi', '麻糬村长') },
  { id: 'baker', kind: 'bear', x: 830, y: 1570, color: '#d7a86e',
    name: T('Baker Bruno', '熊熊面包师') },
  { id: 'sailor', kind: 'cat', x: 2680, y: 1120, color: '#90caf9',
    name: T('Captain Miso', '味噌船长') },
  { id: 'fox', kind: 'fox', x: 760, y: 700, color: '#ffab91',
    name: T('Pip the Fox', '小狐狸皮皮') },
  { id: 'princess', kind: 'cat', x: 1900, y: 730, color: '#ce93d8',
    name: T('Princess Pudding', '布丁公主') },
  { id: 'keeper', kind: 'bear', x: 2800, y: 540, color: '#a5d6a7',
    name: T('Keeper Coco', '可可守塔人') },
];

// Star candies for quest 2, scattered along roads and districts.
export const STAR_SPOTS = [
  [760, 1120], [1020, 620], [1400, 760], [1500, 1080], [1900, 900],
  [2280, 1450], [2500, 1180], [1700, 1700], [2620, 1650], [1200, 1600],
];
export const LAMPS = [[1500, 1100], [2050, 1175], [2750, 960]];

// Side quest: five rainbow gems hidden across the districts. Collecting
// them all wakes Rainbow Falls — full rainbow arch, fireworks, and a
// brighter rainbow trail behind the unicorn cart. Marked ◆ on the map.
export const FALLS = { x: 1180, y: 1820 };
export const GEMS = [
  { x: 600,  y: 500,  color: '#ef5350', name: T('Ruby gem', '红宝石') },
  { x: 1980, y: 560,  color: '#ff9800', name: T('Amber gem', '琥珀宝石') },
  { x: 2320, y: 1080, color: '#ffd54f', name: T('Topaz gem', '黄玉宝石') },
  { x: 2500, y: 1920, color: '#43a047', name: T('Emerald gem', '绿宝石') },
  { x: 560,  y: 1650, color: '#8e24aa', name: T('Amethyst gem', '紫水晶宝石') },
];

export const QUESTS = [
  { title: T('Quest 1 · Say hello', '任务 1 · 打个招呼'),
    goal: T('Talk to Mayor Mochi in Marshmallow Village', '去棉花糖村找麻糬村长说话'),
    target: [880, 1360] },
  { title: T('Quest 2 · Star candies', '任务 2 · 星星糖'),
    goal: T('Collect 8 star candies across the island', '在岛上收集 8 颗星星糖'),
    target: null },
  { title: T('Quest 3 · Special delivery', '任务 3 · 特别快递'),
    goal: T('Deliver the parcel to Captain Miso at Starlight Harbor', '把包裹送到星光港的味噌船长手里'),
    target: [2680, 1120] },
  { title: T('Quest 4 · Light the way', '任务 4 · 点亮路灯'),
    goal: T('Light 3 candy lamps on the road east', '点亮东边路上的 3 盏糖果路灯'),
    target: null },
  { title: T('Quest 5 · A friend in the forest', '任务 5 · 森林里的朋友'),
    goal: T('Find Pip the Fox in Lollipop Forest', '去棒棒糖森林找到小狐狸皮皮'),
    target: [760, 700] },
  { title: T('Final Quest · Light the lighthouse!', '最终任务 · 点亮灯塔！'),
    goal: T('Ride to Lighthouse Point and light the great lamp', '前往灯塔角，点亮大灯塔'),
    target: [2880, 430] },
];

export const STR = {
  title: T('CANDY ISLAND', '糖果岛大冒险'),
  subtitle: T('A unicorn-cart open world · 10 landmarks', '粉发独角兽的开放世界 · 10 个地标'),
  start: T('Press ENTER or click to explore!', '按回车或点击，开始探索！'),
  how: T('WASD / arrows walk · E ride the unicorn cart · Shift dash · M map · H help',
         'WASD / 方向键走路 · E 骑独角兽小车 · Shift 疾跑 · M 地图 · H 帮助'),
  questDone: T('Quest complete!', '任务完成！'),
  stars: T('Star candies', '星星糖'),
  onFoot: T('On foot', '步行'),
  riding: T('Unicorn cart!', '独角兽小车！'),
  mapTitle: T('MAP OF CANDY ISLAND', '糖果岛地图'),
  mapHint: T('M / Esc to close · ★ = quest · ◆ = rainbow gem', 'M / Esc 关闭 · ★ = 当前任务 · ◆ = 彩虹宝石'),
  gems: T('Rainbow gems', '彩虹宝石'),
  gemQuest: T('◆ Rainbow gems {n}/5 — wake Rainbow Falls!', '◆ 彩虹宝石 {n}/5 — 唤醒彩虹瀑布！'),
  gemFound: T('◆ {name} found! Rainbow gems {n}/5', '◆ 找到{name}！彩虹宝石 {n}/5'),
  rainbowUnlocked: T('🌈 RAINBOW FALLS AWAKENS!', '🌈 彩虹瀑布苏醒啦！'),
  rainbowSub: T('All 5 gems shine — fireworks over the falls!', '5 颗宝石全部发光——瀑布上空放烟花啦！'),
  win: T('THE LIGHTHOUSE SHINES AGAIN!', '灯塔重新亮起来啦！'),
  winSub: T('Every road on Candy Island glows tonight. Thank you, explorer!',
            '今晚糖果岛的每条路都亮晶晶的。谢谢你，小探险家！'),
  again: T('Press R to play again · keep exploring with WASD', '按 R 再玩一次 · 也可以继续用 WASD 探索'),
  paused: T('Paused — P to resume', '已暂停 — 按 P 继续'),
  helpTitle: T('How to play', '玩法说明'),
  help: [
    T('WASD / arrow keys — walk around the whole island', 'WASD / 方向键 — 在整座岛上自由走动'),
    T('E or F — hop on / off the unicorn cart (much faster!)', 'E 或 F — 上下独角兽小车（快很多！）'),
    T('Shift — dash · Space — talk / interact', 'Shift — 疾跑 · 空格 — 对话 / 互动'),
    T('M — island map · P — pause · N — sound on/off', 'M — 岛屿地图 · P — 暂停 · N — 开关声音'),
    T('Follow the pink arrow and the quest tracker (top left).', '跟着粉色箭头和左上角的任务提示走。'),
    T('Finish all 6 quests to light the lighthouse at sunset!', '完成全部 6 个任务，在夕阳下点亮灯塔！'),
    T('Side quest: find 5 ◆ rainbow gems (◆ on the map) to wake Rainbow Falls!', '支线：找齐 5 颗 ◆ 彩虹宝石（地图上有 ◆ 标记），唤醒彩虹瀑布！'),
  ],
  time: T('Time', '用时'),
  questsDone: T('Quests', '任务'),
};
