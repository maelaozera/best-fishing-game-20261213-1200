'use strict';
/* Lantern Pier — input, the frame loop, and the staged scenes used
   for the entry screenshots (?shot=1 … ?shot=4). */

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const input = {
  left: false,
  right: false,
  holding: false,
  mouseX: 820,
  mouseY: 300
};

function fitCanvas() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = Math.floor(W * scale) + 'px';
  canvas.style.height = Math.floor(H * scale) + 'px';
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * W / rect.width,
    y: (event.clientY - rect.top) * H / rect.height
  };
}

function inside(point, rect) {
  return point.x >= rect.x && point.x <= rect.x + rect.w &&
    point.y >= rect.y && point.y <= rect.y + rect.h;
}

function pressAction() {
  Sound.ensure();
  if (G.shopOpen) return;
  if (G.mode === 'aim') startCharge();
  else if (G.mode === 'waiting' || G.mode === 'bite') hookFish();
  else if (G.mode === 'caught') {
    G.mode = 'aim';
    G.lastCatch = null;
  } else if (G.mode === 'summary') {
    G.day += 1;
    resetDay(true);
  }
}

function releaseAction() {
  if (G.mode === 'charging') releaseCast();
}

canvas.addEventListener('mousemove', (event) => {
  const p = canvasPoint(event);
  input.mouseX = p.x;
  input.mouseY = p.y;
  const tip = rodTip();
  const ang = Math.atan2(p.y - tip.y, p.x - tip.x);
  G.aimAngle = clamp(ang, -1.25, -0.18);
});

canvas.addEventListener('mousedown', (event) => {
  const p = canvasPoint(event);
  Sound.ensure();
  if (inside(p, SHOP_BUTTON)) {
    G.shopOpen = !G.shopOpen;
    return;
  }
  if (G.shopOpen) {
    for (let i = 0; i < UPGRADES.length; i++) {
      if (inside(p, shopRowRect(i))) {
        buyUpgrade(i);
        return;
      }
    }
    return;
  }
  input.holding = true;
  pressAction();
});

window.addEventListener('mouseup', () => {
  if (input.holding) releaseAction();
  input.holding = false;
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'a' || key === 'arrowleft') input.left = true;
  if (key === 'd' || key === 'arrowright') input.right = true;
  if (key === 'b') {
    Sound.ensure();
    G.shopOpen = !G.shopOpen;
  }
  if (key === 'escape') G.shopOpen = false;
  if (key === 'm') {
    const muted = Sound.toggleMute();
    say(muted ? 'Sound off.' : 'Sound on.', 1.6);
  }
  if (G.shopOpen && (key === '1' || key === '2' || key === '3')) {
    buyUpgrade(Number(key) - 1);
  }
  if (key === 'r' && G.mode === 'summary') {
    G.day += 1;
    resetDay(true);
  }
  if (key === ' ' && !event.repeat) {
    event.preventDefault();
    input.holding = true;
    pressAction();
  }
  if (key === 'arrowleft' || key === 'arrowright') event.preventDefault();
});

window.addEventListener('keyup', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'a' || key === 'arrowleft') input.left = false;
  if (key === 'd' || key === 'arrowright') input.right = false;
  if (key === ' ') {
    releaseAction();
    input.holding = false;
  }
});

/* ---- Staged scenes for screenshots -------------------------------------
   Each ?shot=N builds a real moment of the game through the same state
   the player reaches: a charged cast, a fish fighting on the line,
   a counted catch, and the shop beside a full ledger. */

function seedLedger(entries) {
  G.log = [];
  G.caughtCount = 0;
  G.dayValue = 0;
  G.bestCatch = null;
  for (const e of entries) {
    const sp = speciesById(e[0]);
    const entry = {
      name: sp.name, kg: e[1], coins: e[2],
      rarity: sp.rarity, colour: sp.body
    };
    G.log.push(entry);
    G.caughtCount += 1;
    G.dayValue += e[2];
    if (!G.bestCatch || e[2] > G.bestCatch.coins) G.bestCatch = entry;
  }
  /* Entries were listed oldest-first; the ledger shows newest first. */
  G.log.reverse();
}

function applyShot(n) {
  G.shotMode = n;
  G.time = 14.35;
  G.message = '';
  G.messageTimer = 0;
  if (n === 1) {
    seedLedger([
      ['cinder-minnow', 0.24, 7],
      ['copper-gudgeon', 0.61, 23],
      ['saffron-bream', 1.18, 81]
    ]);
    G.coins = 111;
    G.timeLeft = 132;
    G.player.x = 486;
    G.aimAngle = -0.78;
    G.mode = 'charging';
    G.power = 68;
    say('Hold… aim for the deep glitter.', 30);
  } else if (n === 2) {
    seedLedger([
      ['cinder-minnow', 0.24, 7],
      ['velvet-darter', 0.83, 47],
      ['saffron-bream', 1.18, 81],
      ['moonmilk-eel', 1.64, 168]
    ]);
    G.coins = 303;
    G.levels = { rod: 1, bait: 1, line: 0 };
    G.timeLeft = 96;
    G.player.x = 512;
    G.aimAngle = -0.55;
    const sp = speciesById('glassfin-pike');
    G.mode = 'reeling';
    G.fight = {
      distance: 46,
      tension: 58,
      surge: 0,
      surgeTimer: 2.4,
      leap: 0.52,
      leapTimer: 1.4,
      fishX: 806,
      fishY: WATER_Y - 62,
      startX: 918,
      species: sp,
      kg: 2.7,
      coins: 372,
      creakTimer: 0.4
    };
    splashAt(806, WATER_Y + 4, 18, 1.3);
    say('Hold to reel — ease off when it surges.', 30);
  } else if (n === 3) {
    seedLedger([
      ['copper-gudgeon', 0.61, 23],
      ['saffron-bream', 1.18, 81],
      ['moonmilk-eel', 1.64, 168],
      ['glassfin-pike', 2.41, 318],
      ['emberback', 5.26, 1104]
    ]);
    G.coins = 1694;
    G.levels = { rod: 2, bait: 2, line: 1 };
    G.timeLeft = 58;
    G.player.x = 512;
    G.aimAngle = -0.5;
    G.mode = 'caught';
    G.lastCatch = {
      species: speciesById('emberback'),
      kg: 5.26,
      coins: 1104
    };
  } else if (n === 4) {
    seedLedger([
      ['cinder-minnow', 0.24, 7],
      ['copper-gudgeon', 0.61, 23],
      ['velvet-darter', 0.83, 47],
      ['saffron-bream', 1.18, 81],
      ['moonmilk-eel', 1.64, 168],
      ['glassfin-pike', 2.41, 318]
    ]);
    G.coins = 644;
    G.levels = { rod: 2, bait: 1, line: 1 };
    G.timeLeft = 74;
    G.player.x = 470;
    G.aimAngle = -0.62;
    G.mode = 'aim';
    G.shopOpen = true;
  }
}

initWorld();
resetDay(false);
const shotParam = new URLSearchParams(window.location.search).get('shot');
if (shotParam) {
  applyShot(clamp(parseInt(shotParam, 10) || 1, 1, 4));
}

let lastStamp = performance.now();
function frame(stamp) {
  const dt = clamp((stamp - lastStamp) / 1000, 0, 0.05);
  lastStamp = stamp;
  /* Screenshot scenes hold their moment: the world still breathes
     (water, lanterns, gulls) but the staged state does not run away. */
  if (G.shotMode) {
    G.time += dt;
    for (const c of G.clouds) c.x += c.speed * dt;
    for (const g of G.gulls) { g.x += g.vx * dt; g.phase += dt * 6; }
    for (let i = G.particles.length - 1; i >= 0; i--) {
      const p = G.particles[i];
      p.life -= dt;
      p.vy += 620 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.life <= 0) G.particles.splice(i, 1);
    }
    for (let i = G.ripples.length - 1; i >= 0; i--) {
      G.ripples[i].r += 46 * dt;
      G.ripples[i].life -= dt * 0.75;
      if (G.ripples[i].life <= 0) G.ripples.splice(i, 1);
    }
    if (G.mode === 'reeling' && G.fight) {
      const f = G.fight;
      f.fishY = WATER_Y - 62 + Math.sin(G.time * 2.4) * 7;
      if (rand() < dt * 2.2) splashAt(f.fishX + randRange(-30, 30), WATER_Y + 4, 5, 0.9);
    }
  } else {
    updateWorld(dt, input);
  }
  drawScene(ctx);
  drawPanels(ctx);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
