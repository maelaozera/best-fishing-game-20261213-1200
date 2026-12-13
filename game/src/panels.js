'use strict';
/* Lantern Pier — the ledger, the shop and every panel the player reads.
   The log on the right is the heart of the game: it counts the catch
   and shows what the dusk has been worth so far. */

const SHOP_BUTTON = { x: 24, y: 716, w: 196, h: 52 };
const SHOP_PANEL = { x: 196, y: 128, w: 560, h: 520 };

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panelBox(ctx, x, y, w, h, fill) {
  ctx.fillStyle = 'rgba(10,10,26,0.35)';
  roundRectPath(ctx, x + 5, y + 7, w, h, 14);
  ctx.fill();
  ctx.fillStyle = fill || 'rgba(24,26,54,0.92)';
  roundRectPath(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,205,140,0.55)';
  ctx.lineWidth = 2;
  roundRectPath(ctx, x, y, w, h, 14);
  ctx.stroke();
}

function drawCoin(ctx, x, y, r) {
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 6.29);
  ctx.fill();
  ctx.strokeStyle = '#a97c1c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, r - 2.5, 0, 6.29);
  ctx.stroke();
  ctx.fillStyle = '#8a5f14';
  ctx.font = 'bold ' + Math.round(r * 1.15) + 'px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('c', x, y + 1);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

function drawHud(ctx) {
  /* Title plate, top left. */
  panelBox(ctx, 20, 18, 392, 104);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('LANTERN PIER', 40, 60);
  ctx.fillStyle = '#cfd6e4';
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillText('One dusk to fill the ledger', 41, 86);
  ctx.fillStyle = '#9fb4d8';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Dusk ' + G.day + '  ·  rod Lv' + G.levels.rod +
    '  ·  bait Lv' + G.levels.bait + '  ·  line Lv' + G.levels.line, 41, 108);

  /* Coins, catch count and the falling sun, top centre. */
  panelBox(ctx, 428, 18, 524, 66);
  drawCoin(ctx, 466, 51, 15);
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(String(G.coins), 490, 62);
  const coinsWidth = ctx.measureText(String(G.coins)).width;
  ctx.fillStyle = '#9fb4d8';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('coins', 490 + coinsWidth + 10, 62);

  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('🐟 ' + G.caughtCount, 640, 62);
  ctx.fillStyle = '#9fb4d8';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('caught', 724, 62);

  /* Dusk timer: a sun sliding along its track into the dark. */
  const tx = 806, tw = 122;
  ctx.strokeStyle = 'rgba(255,205,140,0.6)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(tx, 52);
  ctx.lineTo(tx + tw, 52);
  ctx.stroke();
  const sunT = 1 - G.timeLeft / DAY_SECONDS;
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.arc(tx + tw * sunT, 52, 10, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = '#cfd6e4';
  ctx.font = '14px Georgia, serif';
  ctx.textAlign = 'center';
  const mins = Math.floor(G.timeLeft / 60);
  const secs = Math.floor(G.timeLeft % 60);
  ctx.fillText(mins + ':' + (secs < 10 ? '0' : '') + secs + ' to dark', tx + tw / 2, 76);
  ctx.textAlign = 'left';

  /* Shop button, bottom left. */
  const b = SHOP_BUTTON;
  ctx.fillStyle = G.shopOpen ? '#8a5f14' : 'rgba(24,26,54,0.92)';
  roundRectPath(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,205,140,0.7)';
  ctx.lineWidth = 2;
  roundRectPath(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('⚓ PIER SHOP  [B]', b.x + b.w / 2, b.y + 34);
  ctx.textAlign = 'left';
}

function drawLedger(ctx) {
  const x = LOG_X;
  const w = W - LOG_X - 16;
  panelBox(ctx, x, 18, w, H - 36, 'rgba(28,24,48,0.94)');

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 25px Georgia, serif';
  ctx.fillText("TODAY'S LEDGER", x + w / 2, 58);
  ctx.strokeStyle = 'rgba(255,205,140,0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x + 22, 72);
  ctx.lineTo(x + w - 22, 72);
  ctx.stroke();

  ctx.fillStyle = '#9fb4d8';
  ctx.font = '16px Georgia, serif';
  ctx.fillText(G.caughtCount + (G.caughtCount === 1 ? ' fish' : ' fish') +
    '  ·  worth', x + w / 2, 98);
  drawCoin(ctx, x + w / 2 - 52, 128, 14);
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 38px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(String(G.dayValue), x + w / 2 - 30, 141);
  ctx.textAlign = 'center';

  ctx.strokeStyle = 'rgba(255,205,140,0.35)';
  ctx.beginPath();
  ctx.moveTo(x + 22, 158);
  ctx.lineTo(x + w - 22, 158);
  ctx.stroke();

  if (G.log.length === 0) {
    ctx.fillStyle = '#8d99b8';
    ctx.font = 'italic 17px Georgia, serif';
    ctx.fillText('No catch yet.', x + w / 2, 206);
    ctx.fillText('Cast past the pier end', x + w / 2, 232);
    ctx.fillText('and wait for the tug.', x + w / 2, 256);
  }

  let y = 192;
  const shown = G.log.slice(0, 9);
  for (const entry of shown) {
    ctx.fillStyle = entry.colour;
    ctx.beginPath();
    ctx.arc(x + 30, y - 6, 7, 0, 6.29);
    ctx.fill();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#f0ead8';
    ctx.font = 'bold 17.5px Georgia, serif';
    ctx.fillText(entry.name, x + 46, y);
    ctx.fillStyle = rarityColour(entry.rarity);
    ctx.font = '13.5px Georgia, serif';
    ctx.fillText(entry.rarity + ' · ' + entry.kg.toFixed(2) + ' kg', x + 46, y + 19);
    ctx.fillStyle = '#ffe9b8';
    ctx.font = 'bold 18px Georgia, serif';
    const valueWidth = ctx.measureText(String(entry.coins)).width;
    drawCoin(ctx, x + w - 26 - valueWidth, y - 2, 9);
    ctx.fillStyle = '#ffe9b8';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(String(entry.coins), x + w - 14, y + 4);
    ctx.textAlign = 'center';
    y += 52;
  }
  if (G.log.length > shown.length) {
    ctx.fillStyle = '#8d99b8';
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillText('+ ' + (G.log.length - shown.length) + ' more in the bucket', x + w / 2, y + 6);
  }

  /* While the page is still short, the ledger doubles as a field guide. */
  if (G.log.length <= 5) {
    const gy = Math.max(y + 26, 452);
    ctx.strokeStyle = 'rgba(255,205,140,0.35)';
    ctx.beginPath();
    ctx.moveTo(x + 22, gy - 24);
    ctx.lineTo(x + w - 22, gy - 24);
    ctx.stroke();
    ctx.fillStyle = '#ffd98a';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('IN THE DUSK WATER', x + w / 2, gy);
    let sy = gy + 28;
    for (const sp of SPECIES) {
      ctx.fillStyle = sp.body;
      ctx.beginPath();
      ctx.arc(x + 34, sy - 5, 6, 0, 6.29);
      ctx.fill();
      ctx.textAlign = 'left';
      ctx.fillStyle = '#e8e4d8';
      ctx.font = '15.5px Georgia, serif';
      ctx.fillText(sp.name, x + 50, sy);
      ctx.textAlign = 'right';
      ctx.fillStyle = rarityColour(sp.rarity);
      ctx.font = '13.5px Georgia, serif';
      ctx.fillText(sp.rarity, x + w - 22, sy);
      ctx.textAlign = 'center';
      sy += 26;
    }
  }

  /* Footer of the ledger: best catch and what to chase. */
  const fy = H - 118;
  ctx.strokeStyle = 'rgba(255,205,140,0.35)';
  ctx.beginPath();
  ctx.moveTo(x + 22, fy);
  ctx.lineTo(x + w - 22, fy);
  ctx.stroke();
  ctx.fillStyle = '#9fb4d8';
  ctx.font = '15px Georgia, serif';
  if (G.bestCatch) {
    ctx.fillText('Best: ' + G.bestCatch.name, x + w / 2, fy + 28);
    ctx.fillStyle = '#ffe9b8';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillText(G.bestCatch.kg.toFixed(2) + ' kg · ' + G.bestCatch.coins + ' coins',
      x + w / 2, fy + 52);
  } else {
    ctx.fillText('Old Emberback swims', x + w / 2, fy + 28);
    ctx.fillText('somewhere out there…', x + w / 2, fy + 52);
  }
  ctx.textAlign = 'left';
}

function drawPowerMeter(ctx) {
  if (G.mode !== 'charging') return;
  const x = clamp(G.player.x - 248, 20, LOG_X - 230);
  const y = DECK_Y - 208;
  panelBox(ctx, x, y, 210, 58);
  ctx.fillStyle = '#cfd6e4';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('CAST POWER', x + 14, y + 22);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  roundRectPath(ctx, x + 14, y + 30, 182, 14, 7);
  ctx.fill();
  const grad = ctx.createLinearGradient(x, 0, x + 210, 0);
  grad.addColorStop(0, '#7fd4a8');
  grad.addColorStop(0.65, '#ffd98a');
  grad.addColorStop(1, '#ff8a5a');
  ctx.fillStyle = grad;
  if (G.power > 1) {
    roundRectPath(ctx, x + 14, y + 30, 182 * G.power / 100, 14, 7);
    ctx.fill();
  }
}

function drawBiteMark(ctx) {
  if (G.mode !== 'bite') return;
  const x = G.bobber.x;
  const y = WATER_Y - 74 + Math.sin(G.time * 18) * 5;
  ctx.fillStyle = '#ffcf4d';
  ctx.strokeStyle = '#7e2a1c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, 27, 0, 6.29);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#7e2a1c';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('!', x, y + 15);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.strokeStyle = 'rgba(10,10,26,0.8)';
  ctx.lineWidth = 4;
  ctx.strokeText('STRIKE!', x, y - 42);
  ctx.fillText('STRIKE!', x, y - 42);
  ctx.textAlign = 'left';
}

function drawFightMeters(ctx) {
  if (G.mode !== 'reeling' || !G.fight) return;
  const f = G.fight;
  const x = 300, y = 104, w = 372;

  panelBox(ctx, x, y, w, 118);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('🎣 ' + f.species.name + ' on the line!', x + 18, y + 32);
  ctx.fillStyle = rarityColour(f.species.rarity);
  ctx.font = '15px Georgia, serif';
  ctx.fillText(f.species.rarity + ' · about ' + f.kg.toFixed(1) + ' kg', x + 18, y + 54);

  /* Distance bar: drag the fish marker to the pier. */
  ctx.fillStyle = '#9fb4d8';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('TO THE PIER', x + 18, y + 76);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  roundRectPath(ctx, x + 118, y + 64, w - 140, 13, 6);
  ctx.fill();
  ctx.fillStyle = '#7fd4a8';
  const progress = clamp(1 - f.distance / 100, 0, 1);
  if (progress > 0.01) {
    roundRectPath(ctx, x + 118, y + 64, (w - 140) * progress, 13, 6);
    ctx.fill();
  }

  /* Tension bar with its safe zone. */
  ctx.fillStyle = '#9fb4d8';
  ctx.fillText('TENSION', x + 18, y + 102);
  const bx = x + 118, bw = w - 140;
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  roundRectPath(ctx, bx, y + 90, bw, 13, 6);
  ctx.fill();
  ctx.fillStyle = 'rgba(127,212,168,0.4)';
  ctx.fillRect(bx + bw * 0.18, y + 90, bw * 0.5, 13);
  ctx.fillStyle = f.tension > 78 ? '#ff6a5a' : (f.tension > 55 ? '#ffb347' : '#ffd98a');
  if (f.tension > 1) {
    roundRectPath(ctx, bx, y + 90, bw * clamp(f.tension, 0, 100) / 100, 13, 6);
    ctx.fill();
  }
  ctx.fillStyle = '#ff6a5a';
  ctx.fillRect(bx + bw - 3, y + 87, 3, 19);

  if (f.surge > 0) {
    ctx.fillStyle = '#ff8a7a';
    ctx.font = 'bold 19px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('⚠ IT SURGES — EASE OFF!', x + w / 2, y + 146);
    ctx.textAlign = 'left';
  }
}

function drawHintBar(ctx) {
  const hints = {
    aim: 'A / D walk the pier · aim with the mouse · HOLD click or Space to charge a cast · B shop',
    charging: 'Release to cast — the ring marks the splash',
    flying: '…',
    waiting: 'Watch the bobber. When the ! flashes, click or press Space to strike',
    bite: 'STRIKE NOW — click or Space!',
    reeling: 'HOLD click / Space to reel · release while it surges or the line snaps',
    caught: 'Click or press Space to cast again',
    summary: 'Press R to fish the next dusk'
  };
  const text = G.shopOpen
    ? 'Click an upgrade or press 1 · 2 · 3 — B or Esc to close the shop'
    : hints[G.mode];
  if (!text) return;
  ctx.font = '17px Georgia, serif';
  const w = ctx.measureText(text).width + 44;
  const x = (LOG_X - w) / 2;
  const y = H - 46;
  ctx.fillStyle = 'rgba(16,18,40,0.82)';
  roundRectPath(ctx, x, y, w, 34, 17);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,205,140,0.4)';
  ctx.lineWidth = 1.5;
  roundRectPath(ctx, x, y, w, 34, 17);
  ctx.stroke();
  ctx.fillStyle = '#e8e4d8';
  ctx.textAlign = 'center';
  ctx.fillText(text, x + w / 2, y + 22);
  ctx.textAlign = 'left';
}

function drawMessage(ctx) {
  if (G.messageTimer <= 0 || !G.message) return;
  ctx.font = 'bold 23px Georgia, serif';
  const w = ctx.measureText(G.message).width + 52;
  const x = (LOG_X - w) / 2;
  const y = G.mode === 'reeling' ? 244 : 150;
  const alpha = clamp(G.messageTimer, 0, 1);
  ctx.globalAlpha = alpha;
  panelBox(ctx, x, y, w, 46, 'rgba(40,30,60,0.94)');
  ctx.fillStyle = '#ffe9b8';
  ctx.textAlign = 'center';
  ctx.fillText(G.message, x + w / 2, y + 31);
  ctx.textAlign = 'left';
  ctx.globalAlpha = 1;
}

function drawCatchCard(ctx) {
  if (G.mode !== 'caught' || !G.lastCatch) return;
  const c = G.lastCatch;
  const sp = c.species;
  const w = 520, h = 330;
  const x = (LOG_X - w) / 2;
  const y = 196;

  ctx.fillStyle = 'rgba(8,8,22,0.45)';
  ctx.fillRect(0, 0, LOG_X, H);
  panelBox(ctx, x, y, w, h, 'rgba(30,28,58,0.97)');
  ctx.strokeStyle = rarityColour(sp.rarity);
  ctx.lineWidth = 3;
  roundRectPath(ctx, x, y, w, h, 14);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#9fb4d8';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('— CAUGHT · No. ' + G.caughtCount + ' TODAY —', x + w / 2, y + 42);

  /* The fish itself, swimming across its card. */
  const swimY = y + 128 + Math.sin(G.time * 2.6) * 6;
  const glow = ctx.createRadialGradient(x + w / 2, swimY, 8, x + w / 2, swimY, 190);
  glow.addColorStop(0, 'rgba(127,212,232,0.30)');
  glow.addColorStop(1, 'rgba(127,212,232,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x + 30, y + 52, w - 60, 160);
  drawFish(ctx, x + w / 2, swimY, sp, 1.55, Math.sin(G.time * 2.2) * 0.05, false);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText(sp.name, x + w / 2, y + 232);
  ctx.fillStyle = rarityColour(sp.rarity);
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText(sp.rarity.toUpperCase(), x + w / 2, y + 260);

  ctx.fillStyle = '#e8e4d8';
  ctx.font = '23px Georgia, serif';
  ctx.fillText(c.kg.toFixed(2) + ' kg', x + w / 2 - 96, y + 300);
  drawCoin(ctx, x + w / 2 + 34, y + 292, 13);
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 27px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('+ ' + c.coins + ' coins', x + w / 2 + 54, y + 301);
  ctx.textAlign = 'left';
}

function shopRowRect(index) {
  return {
    x: SHOP_PANEL.x + 28,
    y: SHOP_PANEL.y + 128 + index * 112,
    w: SHOP_PANEL.w - 56,
    h: 96
  };
}

function drawShop(ctx) {
  if (!G.shopOpen) return;
  const p = SHOP_PANEL;
  ctx.fillStyle = 'rgba(8,8,22,0.5)';
  ctx.fillRect(0, 0, LOG_X, H);
  panelBox(ctx, p.x, p.y, p.w, p.h, 'rgba(34,28,52,0.98)');

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 36px Georgia, serif';
  ctx.fillText('⚓ THE PIER SHOP', p.x + p.w / 2, p.y + 56);
  ctx.fillStyle = '#cfd6e4';
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillText('Spend the day’s catch on finer tackle', p.x + p.w / 2, p.y + 84);
  drawCoin(ctx, p.x + p.w / 2 - 58, p.y + 108, 12);
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(G.coins + ' coins in your purse', p.x + p.w / 2 - 40, p.y + 117);
  ctx.textAlign = 'center';

  UPGRADES.forEach((up, i) => {
    const r = shopRowRect(i);
    const level = G.levels[up.id];
    const maxed = level >= up.maxLevel;
    const cost = maxed ? 0 : upgradeCost(up, level);
    const afford = !maxed && G.coins >= cost;

    ctx.fillStyle = afford ? 'rgba(70,58,110,0.95)' : 'rgba(44,42,74,0.95)';
    roundRectPath(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fill();
    ctx.strokeStyle = afford ? 'rgba(255,205,140,0.8)' : 'rgba(160,170,200,0.35)';
    ctx.lineWidth = 2;
    roundRectPath(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 25px Georgia, serif';
    ctx.fillText(up.name, r.x + 22, r.y + 38);
    ctx.fillStyle = '#b8c4de';
    ctx.font = '16.5px Georgia, serif';
    ctx.fillText(up.blurb, r.x + 22, r.y + 64);

    /* Level pips. */
    for (let pip = 0; pip < up.maxLevel; pip++) {
      ctx.fillStyle = pip < level ? '#ffd98a' : 'rgba(255,255,255,0.18)';
      ctx.beginPath();
      ctx.arc(r.x + 30 + pip * 24, r.y + 82, 7, 0, 6.29);
      ctx.fill();
    }
    ctx.fillStyle = '#9fb4d8';
    ctx.font = '15px Georgia, serif';
    ctx.fillText('level ' + level + ' / ' + up.maxLevel, r.x + 158, r.y + 87);

    ctx.textAlign = 'right';
    if (maxed) {
      ctx.fillStyle = '#7fd4a8';
      ctx.font = 'bold 21px Georgia, serif';
      ctx.fillText('FINEST', r.x + r.w - 22, r.y + 52);
    } else {
      ctx.font = 'bold 27px Georgia, serif';
      const costWidth = ctx.measureText(String(cost)).width;
      drawCoin(ctx, r.x + r.w - 40 - costWidth, r.y + 44, 12);
      ctx.fillStyle = afford ? '#ffe9b8' : '#8d99b8';
      ctx.font = 'bold 27px Georgia, serif';
      ctx.textAlign = 'right';
      ctx.fillText(String(cost), r.x + r.w - 22, r.y + 53);
      ctx.fillStyle = '#9fb4d8';
      ctx.font = '15px Georgia, serif';
      ctx.fillText('press ' + up.key + ' or click', r.x + r.w - 22, r.y + 78);
    }
    ctx.textAlign = 'left';
  });

  ctx.textAlign = 'center';
  ctx.fillStyle = '#9fb4d8';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('The ledger keeps the day’s worth — spending never erases it.', p.x + p.w / 2, p.y + p.h - 24);
  ctx.textAlign = 'left';
}

function drawSummary(ctx) {
  if (G.mode !== 'summary') return;
  const w = 560, h = 430;
  const x = (LOG_X - w) / 2;
  const y = 150;
  ctx.fillStyle = 'rgba(6,6,20,0.55)';
  ctx.fillRect(0, 0, LOG_X, H);
  panelBox(ctx, x, y, w, h, 'rgba(28,26,56,0.98)');

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 38px Georgia, serif';
  ctx.fillText('🌙 DUSK ' + G.day + ' IS DONE', x + w / 2, y + 64);
  ctx.fillStyle = '#cfd6e4';
  ctx.font = 'italic 18px Georgia, serif';
  ctx.fillText('The lanterns take over from the sun.', x + w / 2, y + 94);

  ctx.fillStyle = '#9fb4d8';
  ctx.font = '19px Georgia, serif';
  ctx.fillText('Fish in the bucket', x + w / 2, y + 148);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText(String(G.caughtCount), x + w / 2, y + 196);

  ctx.fillStyle = '#9fb4d8';
  ctx.font = '19px Georgia, serif';
  ctx.fillText('What the day was worth', x + w / 2, y + 242);
  drawCoin(ctx, x + w / 2 - 76, y + 282, 17);
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(String(G.dayValue) + ' coins', x + w / 2 - 50, y + 299);
  ctx.textAlign = 'center';

  if (G.bestCatch) {
    ctx.fillStyle = '#cfd6e4';
    ctx.font = '19px Georgia, serif';
    ctx.fillText('Finest catch: ' + G.bestCatch.name + ' · ' +
      G.bestCatch.kg.toFixed(2) + ' kg · ' + G.bestCatch.coins + ' coins', x + w / 2, y + 344);
  }
  const verdict = G.dayValue >= 600 ? 'A legendary ledger. The pier tells stories of you.'
    : G.dayValue >= 350 ? 'A fine dusk’s work — the bucket barely closed.'
    : G.dayValue >= 160 ? 'A respectable page in the ledger.'
    : 'The fish keep their secrets tonight. Tomorrow, then.';
  ctx.fillStyle = '#b8a6e8';
  ctx.font = 'italic 18px Georgia, serif';
  ctx.fillText(verdict, x + w / 2, y + 380);
  ctx.textAlign = 'left';
}

function drawPanels(ctx) {
  drawHud(ctx);
  drawLedger(ctx);
  drawPowerMeter(ctx);
  drawBiteMark(ctx);
  drawFightMeters(ctx);
  drawMessage(ctx);
  drawCatchCard(ctx);
  drawShop(ctx);
  drawSummary(ctx);
  drawHintBar(ctx);
}
