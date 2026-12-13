'use strict';
/* Lantern Pier — world state and the fishing simulation.
   One dusk, one pier, one ledger: walk, cast, wait for the bite,
   fight the fish on the line, and fill the day's log before dark. */

const W = 1280;
const H = 800;
const WATER_Y = 452;          /* the waterline across the scene */
const DECK_Y = 512;           /* top of the pier planks */
const PIER_END_X = 648;       /* where the pier stops and open water begins */
const LOG_X = 972;            /* the ledger panel owns the right edge */
const DAY_SECONDS = 180;      /* one dusk, start to full dark */

/* Deterministic random source so screenshot scenes are stable. */
let seedState = 20261213;
function rand() {
  seedState = (seedState * 1664525 + 1013904223) >>> 0;
  return seedState / 4294967296;
}
function randRange(a, b) { return a + rand() * (b - a); }
function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
function lerp(a, b, t) { return a + (b - a) * t; }

const UPGRADES = [
  {
    id: 'rod', key: '1', name: 'Willow Rod',
    blurb: 'Reels faster, holds the fight.',
    baseCost: 40, maxLevel: 5
  },
  {
    id: 'bait', key: '2', name: 'Glow Bait',
    blurb: 'Quicker bites, rarer fish.',
    baseCost: 35, maxLevel: 5
  },
  {
    id: 'line', key: '3', name: 'Silk Line',
    blurb: 'Tension builds far more slowly.',
    baseCost: 45, maxLevel: 5
  }
];

function upgradeCost(up, level) {
  return Math.round(up.baseCost * Math.pow(1.75, level));
}

const G = {
  mode: 'aim',            /* aim | charging | flying | waiting | bite | reeling | caught | summary */
  shopOpen: false,
  time: 0,                /* seconds since load, drives all animation */
  day: 1,
  timeLeft: DAY_SECONDS,
  coins: 0,
  caughtCount: 0,
  dayValue: 0,
  bestCatch: null,
  log: [],                /* newest first: {name, kg, coins, rarity, colour} */
  levels: { rod: 0, bait: 0, line: 0 },
  player: { x: 470, face: 1, walkPhase: 0, moving: false },
  aimAngle: -0.72,
  power: 0,
  powerDir: 1,
  bobber: { x: 0, y: 0, vx: 0, vy: 0, landed: false, dip: 0 },
  castDepth: 0,
  biteTimer: 0,
  biteWindow: 0,
  nibble: 0,
  pendingCatch: null,
  fight: null,            /* {distance, tension, surge, surgeTimer, leap, fishX, fishY} */
  lastCatch: null,
  message: '',
  messageTimer: 0,
  shadows: [],            /* fish silhouettes cruising under the surface */
  particles: [],
  ripples: [],
  gulls: [],
  clouds: [],
  stars: [],
  fireflies: [],
  shotMode: 0
};

function rodTip() {
  const p = G.player;
  const lean = G.mode === 'reeling' ? -0.35 : 0;
  const ang = G.aimAngle + lean;
  return {
    x: p.x + 34 + Math.cos(ang) * 118,
    y: DECK_Y - 96 + Math.sin(ang) * 118,
    angle: ang
  };
}

function say(text, seconds) {
  G.message = text;
  G.messageTimer = seconds || 2.6;
}

function spawnShadow(x) {
  return {
    x: x !== undefined ? x : randRange(680, 940),
    y: randRange(WATER_Y + 46, H - 70),
    vx: randRange(-26, 26) || 14,
    len: randRange(46, 96),
    phase: randRange(0, 6.28),
    curious: false
  };
}

function initWorld() {
  G.shadows = [];
  for (let i = 0; i < 7; i++) G.shadows.push(spawnShadow());
  G.clouds = [];
  for (let i = 0; i < 6; i++) {
    G.clouds.push({
      x: randRange(-100, W),
      y: randRange(36, 210),
      scale: randRange(0.7, 1.7),
      speed: randRange(3, 9)
    });
  }
  G.stars = [];
  for (let i = 0; i < 130; i++) {
    G.stars.push({
      x: randRange(0, W),
      y: randRange(0, 330),
      r: randRange(0.6, 1.9),
      tw: randRange(0, 6.28)
    });
  }
  G.gulls = [];
  for (let i = 0; i < 4; i++) {
    G.gulls.push({
      x: randRange(0, W),
      y: randRange(90, 240),
      vx: randRange(18, 34),
      phase: randRange(0, 6.28)
    });
  }
  G.fireflies = [];
  for (let i = 0; i < 16; i++) {
    G.fireflies.push({
      x: randRange(30, 640),
      y: randRange(DECK_Y - 130, DECK_Y - 16),
      phase: randRange(0, 6.28)
    });
  }
}

function resetDay(keepCoins) {
  G.timeLeft = DAY_SECONDS;
  G.caughtCount = 0;
  G.dayValue = 0;
  G.bestCatch = null;
  G.log = [];
  if (!keepCoins) {
    G.coins = 0;
    G.levels = { rod: 0, bait: 0, line: 0 };
    G.day = 1;
  }
  G.mode = 'aim';
  G.shopOpen = false;
  G.fight = null;
  G.lastCatch = null;
  say('Dusk ' + G.day + ' — fill the ledger before dark.', 3.4);
}

function startCharge() {
  if (G.mode !== 'aim' || G.shopOpen) return;
  G.mode = 'charging';
  G.power = 0;
  G.powerDir = 1;
}

function releaseCast() {
  if (G.mode !== 'charging') return;
  const tip = rodTip();
  const speed = 360 + G.power * 6.4;
  G.bobber.x = tip.x;
  G.bobber.y = tip.y;
  G.bobber.vx = Math.cos(G.aimAngle) * speed;
  G.bobber.vy = Math.sin(G.aimAngle) * speed;
  G.bobber.landed = false;
  G.bobber.dip = 0;
  G.mode = 'flying';
  Sound.castWhoosh();
}

function landBobber() {
  const b = G.bobber;
  b.landed = true;
  b.y = WATER_Y + 6;
  splashAt(b.x, WATER_Y + 4, 14, 1);
  Sound.splash(false);
  if (b.x < PIER_END_X + 26) {
    say('Too short — cast past the end of the pier.', 2.4);
    G.mode = 'aim';
    return;
  }
  G.castDepth = clamp((b.x - PIER_END_X) / (LOG_X - PIER_END_X), 0, 1);
  G.mode = 'waiting';
  const bait = G.levels.bait;
  G.biteTimer = randRange(2.6, 6.2) / (1 + bait * 0.22);
  G.nibble = 0;
  /* One shadow turns curious and cruises toward the bobber. */
  let nearest = null;
  let best = 1e9;
  for (const s of G.shadows) {
    const d = Math.abs(s.x - b.x);
    if (d < best) { best = d; nearest = s; }
  }
  if (nearest) nearest.curious = true;
  say('Wait for the tug…', 1.8);
}

function beginBite() {
  G.mode = 'bite';
  G.biteWindow = 0.95;
  G.pendingCatch = rollCatch(G.levels.bait, G.castDepth, rand);
  G.bobber.dip = 14;
  splashAt(G.bobber.x, WATER_Y + 4, 10, 0.8);
  Sound.biteAlarm();
  Sound.splash(false);
}

function hookFish() {
  if (G.mode === 'waiting') {
    say('Too soon — you scared it off.', 2.2);
    scareShadows();
    G.mode = 'aim';
    return;
  }
  if (G.mode !== 'bite') return;
  const c = G.pendingCatch;
  G.fight = {
    distance: 100,
    tension: 18,
    surge: 0,
    surgeTimer: randRange(1.6, 2.8),
    leap: 0,
    leapTimer: randRange(0.8, 1.6),
    fishX: G.bobber.x,
    fishY: WATER_Y + 40,
    startX: G.bobber.x,
    species: c.species,
    kg: c.kg,
    coins: c.coins,
    creakTimer: 0
  };
  G.mode = 'reeling';
  splashAt(G.bobber.x, WATER_Y + 4, 22, 1.4);
  Sound.splash(true);
  say('Hooked! Hold to reel — ease off when it surges.', 3);
}

function scareShadows() {
  for (const s of G.shadows) {
    s.curious = false;
    s.vx = (s.x < G.bobber.x ? -1 : 1) * randRange(60, 110);
  }
}

function landCatch() {
  const f = G.fight;
  const entry = {
    name: f.species.name,
    kg: f.kg,
    coins: f.coins,
    rarity: f.species.rarity,
    colour: f.species.body
  };
  G.log.unshift(entry);
  G.caughtCount += 1;
  G.dayValue += f.coins;
  G.coins += f.coins;
  if (!G.bestCatch || f.coins > G.bestCatch.coins) G.bestCatch = entry;
  G.lastCatch = { species: f.species, kg: f.kg, coins: f.coins };
  G.fight = null;
  G.mode = 'caught';
  splashAt(PIER_END_X - 8, WATER_Y + 2, 26, 1.6);
  Sound.splash(true);
  Sound.catchBell(f.species.rarity === 'Legendary');
  Sound.coin();
}

function loseFish(reason) {
  G.fight = null;
  G.pendingCatch = null;
  G.mode = 'aim';
  scareShadows();
  say(reason, 2.8);
}

function splashAt(x, y, count, power) {
  for (let i = 0; i < count; i++) {
    G.particles.push({
      x: x + randRange(-6, 6),
      y: y,
      vx: randRange(-70, 70) * power,
      vy: randRange(-190, -60) * power,
      life: randRange(0.35, 0.8),
      maxLife: 0.8,
      r: randRange(1.4, 3.4),
      colour: 'rgba(220,240,255,'
    });
  }
  G.ripples.push({ x: x, y: y + 4, r: 6, life: 1 });
}

function buyUpgrade(index) {
  const up = UPGRADES[index];
  if (!up) return;
  const level = G.levels[up.id];
  if (level >= up.maxLevel) {
    say(up.name + ' is already the finest on the pier.', 2.2);
    Sound.denied();
    return;
  }
  const cost = upgradeCost(up, level);
  if (G.coins < cost) {
    say('Not enough coins for the ' + up.name + ' yet.', 2.2);
    Sound.denied();
    return;
  }
  G.coins -= cost;
  G.levels[up.id] = level + 1;
  say(up.name + ' upgraded to level ' + (level + 1) + '.', 2.4);
  Sound.buyChime();
  Sound.coin();
}

function updateWorld(dt, input) {
  G.time += dt;
  if (G.messageTimer > 0) G.messageTimer -= dt;

  /* Ambient life always drifts, whatever the mode. */
  for (const c of G.clouds) {
    c.x += c.speed * dt;
    if (c.x > W + 220) c.x = -220;
  }
  for (const g of G.gulls) {
    g.x += g.vx * dt;
    g.phase += dt * 6;
    if (g.x > W + 60) {
      g.x = -60;
      g.y = randRange(80, 240);
      if (rand() < 0.4) Sound.gullCry();
    }
  }
  for (const s of G.shadows) {
    s.phase += dt * 5;
    if (s.curious && (G.mode === 'waiting' || G.mode === 'bite')) {
      const tx = G.bobber.x + Math.sin(G.time * 1.7) * 26;
      const ty = WATER_Y + 44;
      s.x += clamp(tx - s.x, -1, 1) * 62 * dt;
      s.y += clamp(ty - s.y, -1, 1) * 34 * dt;
      s.vx = tx > s.x ? 30 : -30;
    } else {
      s.x += s.vx * dt;
      if (s.x < 660) { s.x = 660; s.vx = Math.abs(s.vx); }
      if (s.x > LOG_X - 24) { s.x = LOG_X - 24; s.vx = -Math.abs(s.vx); }
      if (Math.abs(s.vx) > 34) s.vx *= (1 - 0.6 * dt);
    }
  }
  for (let i = G.particles.length - 1; i >= 0; i--) {
    const p = G.particles[i];
    p.life -= dt;
    p.vy += 620 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.life <= 0) G.particles.splice(i, 1);
  }
  for (let i = G.ripples.length - 1; i >= 0; i--) {
    const r = G.ripples[i];
    r.r += 46 * dt;
    r.life -= dt * 0.75;
    if (r.life <= 0) G.ripples.splice(i, 1);
  }

  if (G.shopOpen || G.mode === 'summary') return;

  /* The dusk burns down while you fish. */
  if (G.mode !== 'caught') {
    G.timeLeft -= dt;
    if (G.timeLeft <= 0) {
      G.timeLeft = 0;
      G.mode = 'summary';
      G.fight = null;
      Sound.catchBell(false);
      return;
    }
  }

  const p = G.player;
  p.moving = false;
  if (G.mode === 'aim' || G.mode === 'charging') {
    if (input.left) { p.x -= 190 * dt; p.face = -1; p.moving = true; }
    if (input.right) { p.x += 190 * dt; p.face = 1; p.moving = true; }
    p.x = clamp(p.x, 90, PIER_END_X - 92);
    if (p.moving) p.walkPhase += dt * 11;
  }

  if (G.mode === 'charging') {
    G.power += G.powerDir * 88 * dt;
    if (G.power >= 100) { G.power = 100; G.powerDir = -1; }
    if (G.power <= 0) { G.power = 0; G.powerDir = 1; }
  }

  if (G.mode === 'flying') {
    const b = G.bobber;
    b.vy += 880 * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.y >= WATER_Y + 6 && b.vy > 0) {
      b.x = clamp(b.x, 120, LOG_X - 30);
      landBobber();
    }
  }

  if (G.mode === 'waiting') {
    G.biteTimer -= dt;
    G.nibble = G.biteTimer < 1.1 ? Math.sin(G.time * 16) * 3.5 : 0;
    if (G.biteTimer <= 0) beginBite();
  }

  if (G.mode === 'bite') {
    G.biteWindow -= dt;
    if (G.biteWindow <= 0) {
      say('It slipped the hook…', 2.4);
      scareShadows();
      G.pendingCatch = null;
      G.mode = 'aim';
    }
  }

  if (G.mode === 'reeling' && G.fight) {
    updateFight(dt, input);
  }
}

function updateFight(dt, input) {
  const f = G.fight;
  const strength = f.species.strength;

  /* One timer drives the rhythm: calm, then a surge, then calm again. */
  if (f.surge > 0) {
    f.surge -= dt;
    if (f.surge <= 0) {
      f.surge = 0;
      f.surgeTimer = randRange(1.9, 3.2) / strength;
    }
  } else {
    f.surgeTimer -= dt;
    if (f.surgeTimer <= 0) {
      f.surge = randRange(0.8, 1.25);
      splashAt(f.fishX, WATER_Y + 4, 12, 1.1);
    }
  }
  const surging = f.surge > 0;

  const reelPower = 15 + G.levels.rod * 2.4;
  const tensionRate = (surging ? 34 : 12.5) * strength / (1 + G.levels.line * 0.34);

  if (input.holding) {
    f.distance -= reelPower * (surging ? 0.32 : 1) * dt;
    f.tension += tensionRate * dt;
    Sound.reelClick();
  } else {
    f.tension -= 38 * dt;
    f.distance += (surging ? 4.6 * strength : 1.1) * dt;
  }
  f.tension = clamp(f.tension, 0, 112);
  f.distance = clamp(f.distance, 0, 118);

  if (f.tension > 78) {
    f.creakTimer -= dt;
    if (f.creakTimer <= 0) {
      Sound.strainCreak();
      f.creakTimer = 0.4;
    }
  }
  if (f.tension >= 100) {
    Sound.lineSnap();
    loseFish('The line snapped! Ease off during a surge.');
    return;
  }
  if (f.distance >= 116) {
    loseFish('It tore free and vanished into the dark.');
    return;
  }
  if (f.distance <= 0) {
    landCatch();
    return;
  }

  /* The fish is dragged toward the pier, leaping as it comes. */
  const t = 1 - f.distance / 100;
  f.fishX = lerp(f.startX, PIER_END_X + 6, Math.pow(t, 0.9));
  f.leapTimer -= dt;
  if (f.leapTimer <= 0 && f.leap <= 0) {
    f.leap = 1;
    splashAt(f.fishX, WATER_Y + 4, 16, 1.3);
    Sound.splash(true);
  }
  if (f.leap > 0) {
    f.leap -= dt * 1.15;
    const arc = Math.sin(clamp(1 - f.leap, 0, 1) * Math.PI);
    f.fishY = WATER_Y + 34 - arc * 118;
    if (f.leap <= 0) {
      f.leapTimer = randRange(0.9, 2.0);
      splashAt(f.fishX, WATER_Y + 4, 14, 1.2);
      Sound.splash(false);
    }
  } else {
    f.fishY = WATER_Y + 34 + Math.sin(G.time * 7) * 7;
    if (rand() < dt * 6) {
      G.ripples.push({ x: f.fishX, y: WATER_Y + 8, r: 5, life: 0.8 });
    }
  }
}
