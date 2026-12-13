'use strict';
/* Lantern Pier — drawing the dusk: sky, water, pier, angler and fish.
   Everything is painted with canvas paths; there are no image files. */

function mixColour(a, b, t) {
  const pa = [parseInt(a.slice(1, 3), 16), parseInt(a.slice(3, 5), 16), parseInt(a.slice(5, 7), 16)];
  const pb = [parseInt(b.slice(1, 3), 16), parseInt(b.slice(3, 5), 16), parseInt(b.slice(5, 7), 16)];
  const c = pa.map((v, i) => Math.round(lerp(v, pb[i], t)));
  return 'rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')';
}

/* 0 at first light of the dusk, 1 at full dark. */
function duskT() {
  return clamp(1 - G.timeLeft / DAY_SECONDS, 0, 1);
}

function drawSky(ctx) {
  const t = duskT();
  const grad = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  grad.addColorStop(0, mixColour('#3a4a8c', '#0d1230', t));
  grad.addColorStop(0.45, mixColour('#8a5a9e', '#2c2456', t));
  grad.addColorStop(0.78, mixColour('#e8765a', '#6e3455', t));
  grad.addColorStop(1, mixColour('#ffb347', '#a04a4a', t));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, WATER_Y);

  /* Stars fade in as the light goes. */
  if (t > 0.25) {
    for (const s of G.stars) {
      const a = (t - 0.25) * (0.55 + 0.45 * Math.sin(G.time * 2 + s.tw));
      ctx.fillStyle = 'rgba(255,250,230,' + clamp(a, 0, 0.9) + ')';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, 6.29);
      ctx.fill();
    }
  }

  /* The sun sinks into the water; a small moon climbs opposite. */
  const sunX = 800;
  const sunY = lerp(150, WATER_Y + 26, t);
  const glow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 260);
  glow.addColorStop(0, 'rgba(255,190,90,' + (0.75 - t * 0.45) + ')');
  glow.addColorStop(1, 'rgba(255,140,70,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 280, sunY - 280, 560, 560);
  ctx.fillStyle = mixColour('#ffd98a', '#ff8a5a', t);
  ctx.beginPath();
  ctx.arc(sunX, sunY, 44, 0, 6.29);
  ctx.fill();

  const moonX = 150;
  const moonY = lerp(210, 86, t);
  ctx.fillStyle = 'rgba(240,242,255,' + (0.35 + t * 0.6) + ')';
  ctx.beginPath();
  ctx.arc(moonX, moonY, 24, Math.PI * 0.32, Math.PI * 1.68);
  ctx.quadraticCurveTo(moonX + 26, moonY, moonX + 17, moonY + 17);
  ctx.closePath();
  ctx.fill();

  /* Clouds, lit from underneath. */
  for (const c of G.clouds) {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.scale(c.scale, c.scale * 0.62);
    ctx.fillStyle = 'rgba(74,56,116,' + (0.42 + t * 0.3) + ')';
    for (const blob of [[0, 0, 46], [40, 8, 34], [-42, 10, 32], [6, -18, 32], [-18, -8, 30]]) {
      ctx.beginPath();
      ctx.arc(blob[0], blob[1], blob[2], 0, 6.29);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,150,110,' + (0.22 - t * 0.12) + ')';
    ctx.beginPath();
    ctx.ellipse(-4, 22, 54, 8, 0, 0, 6.29);
    ctx.fill();
    ctx.restore();
  }

  /* Far headland with a tiny lighthouse. */
  ctx.fillStyle = mixColour('#4a3a6e', '#1c1838', t);
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y);
  ctx.quadraticCurveTo(180, WATER_Y - 88, 420, WATER_Y - 34);
  ctx.quadraticCurveTo(640, WATER_Y - 8, 760, WATER_Y);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(880, WATER_Y);
  ctx.quadraticCurveTo(1040, WATER_Y - 58, W, WATER_Y - 20);
  ctx.lineTo(W, WATER_Y);
  ctx.closePath();
  ctx.fill();
  const lx = 238, ly = WATER_Y - 58;
  ctx.fillStyle = '#e8e0d0';
  ctx.fillRect(lx - 7, ly - 44, 14, 46);
  ctx.fillStyle = '#c1442e';
  ctx.fillRect(lx - 7, ly - 34, 14, 9);
  ctx.fillRect(lx - 7, ly - 16, 14, 9);
  ctx.fillStyle = '#2c2456';
  ctx.fillRect(lx - 9, ly - 52, 18, 9);
  const beam = 0.25 + t * 0.75;
  const sweep = Math.sin(G.time * 0.35) * 0.5;
  ctx.save();
  ctx.translate(lx, ly - 47);
  ctx.rotate(sweep);
  const beamGrad = ctx.createLinearGradient(0, 0, 330, 0);
  beamGrad.addColorStop(0, 'rgba(255,240,190,' + 0.4 * beam + ')');
  beamGrad.addColorStop(1, 'rgba(255,240,190,0)');
  ctx.fillStyle = beamGrad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(330, -26);
  ctx.lineTo(330, 26);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = 'rgba(255,240,190,' + beam + ')';
  ctx.beginPath();
  ctx.arc(lx, ly - 47, 5, 0, 6.29);
  ctx.fill();

  /* Gulls crossing the light. */
  ctx.strokeStyle = 'rgba(30,26,54,0.85)';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  for (const g of G.gulls) {
    const flap = Math.sin(g.phase) * 7;
    ctx.beginPath();
    ctx.moveTo(g.x - 15, g.y + flap);
    ctx.quadraticCurveTo(g.x - 5, g.y - 4, g.x, g.y);
    ctx.quadraticCurveTo(g.x + 5, g.y - 4, g.x + 15, g.y + flap);
    ctx.stroke();
  }
}

function drawWater(ctx) {
  const t = duskT();
  const grad = ctx.createLinearGradient(0, WATER_Y, 0, H);
  grad.addColorStop(0, mixColour('#7a4a7e', '#2c2456', t));
  grad.addColorStop(0.18, mixColour('#3d5a8c', '#1a2a52', t));
  grad.addColorStop(1, mixColour('#16294d', '#0a142e', t));
  ctx.fillStyle = grad;
  ctx.fillRect(0, WATER_Y, W, H - WATER_Y);

  /* The sun's glitter path. */
  const sunX = 800;
  for (let i = 0; i < 46; i++) {
    const y = WATER_Y + 8 + i * 7.4;
    const spread = 26 + i * 3.4;
    const wob = Math.sin(G.time * 2.2 + i * 1.7) * 14 +
      (randRangeSeed(i + 90) - 0.5) * spread * 0.9;
    const len = randRangeSeed(i) * spread * 0.55 + 10;
    ctx.fillStyle = 'rgba(255,' + Math.round(170 - t * 60) + ',90,' +
      clamp(0.42 - t * 0.26 - i * 0.005, 0.04, 0.42) + ')';
    ctx.fillRect(sunX + wob - len / 2, y, len, 2.6);
  }

  /* Lantern reflections shimmer under the pier. */
  for (const lx of [120, 330, 590]) {
    for (let i = 0; i < 12; i++) {
      const y = WATER_Y + 66 + i * 17;
      const wob = Math.sin(G.time * 3 + i * 2.1 + lx) * (4 + i * 1.3);
      ctx.fillStyle = 'rgba(255,190,100,' + clamp(0.34 - i * 0.024, 0.03, 0.34) + ')';
      ctx.fillRect(lx + wob - 12 - i * 1.6, y, 24 + i * 3.2, 2.4);
    }
  }

  /* Slow wave strokes. */
  ctx.strokeStyle = 'rgba(190,220,255,0.16)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 7; row++) {
    const y = WATER_Y + 26 + row * 44;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 32) {
      const yy = y + Math.sin(x * 0.02 + G.time * 1.4 + row * 1.9) * 3;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }

  /* Fish shadows cruising below. */
  for (const s of G.shadows) {
    drawShadowFish(ctx, s);
  }

  /* Ripples from splashes and nibbles. */
  for (const r of G.ripples) {
    ctx.strokeStyle = 'rgba(220,240,255,' + clamp(r.life * 0.55, 0, 0.55) + ')';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.r, r.r * 0.32, 0, 0, 6.29);
    ctx.stroke();
  }
}

/* Stable pseudo-random per index, for glitter that does not flicker. */
function randRangeSeed(i) {
  const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
}

function drawShadowFish(ctx, s) {
  const dir = s.vx >= 0 ? 1 : -1;
  const wag = Math.sin(s.phase) * 5;
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.scale(dir, 1);
  ctx.fillStyle = s.curious ? 'rgba(16,30,58,0.62)' : 'rgba(16,30,58,0.42)';
  ctx.beginPath();
  ctx.moveTo(-s.len / 2, 0);
  ctx.quadraticCurveTo(-s.len * 0.1, -s.len * 0.22, s.len * 0.34, 0);
  ctx.quadraticCurveTo(-s.len * 0.1, s.len * 0.22, -s.len / 2, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-s.len / 2 + 2, 0);
  ctx.lineTo(-s.len / 2 - s.len * 0.26, -s.len * 0.2 + wag);
  ctx.lineTo(-s.len / 2 - s.len * 0.26, s.len * 0.2 + wag);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawPier(ctx) {
  /* Posts down into the water. */
  ctx.fillStyle = '#3d2b1f';
  for (let x = 36; x < PIER_END_X; x += 92) {
    ctx.fillRect(x, DECK_Y + 8, 16, 210);
    ctx.fillStyle = 'rgba(255,190,120,0.10)';
    ctx.fillRect(x, DECK_Y + 8, 4, 210);
    ctx.fillStyle = '#3d2b1f';
  }
  ctx.fillRect(PIER_END_X - 12, DECK_Y + 8, 18, 230);

  /* Deck planks with warm lantern light pooled on them. */
  const deckGrad = ctx.createLinearGradient(0, DECK_Y, 0, DECK_Y + 26);
  deckGrad.addColorStop(0, '#8a5f3d');
  deckGrad.addColorStop(1, '#5e3f27');
  ctx.fillStyle = deckGrad;
  ctx.fillRect(0, DECK_Y, PIER_END_X, 24);
  ctx.strokeStyle = 'rgba(40,24,14,0.55)';
  ctx.lineWidth = 2;
  for (let x = 8; x < PIER_END_X; x += 46) {
    ctx.beginPath();
    ctx.moveTo(x, DECK_Y + 1);
    ctx.lineTo(x - 5, DECK_Y + 23);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,200,130,0.13)';
  ctx.fillRect(0, DECK_Y, PIER_END_X, 5);

  /* Crates, a barrel and a coiled rope: the working end of the pier. */
  drawCrate(ctx, 56, DECK_Y - 44, 46);
  drawCrate(ctx, 104, DECK_Y - 34, 36);
  drawCrate(ctx, 72, DECK_Y - 82, 38);
  ctx.fillStyle = '#6e4a2f';
  ctx.beginPath();
  ctx.ellipse(196, DECK_Y - 26, 22, 27, 0, 0, 6.29);
  ctx.fill();
  ctx.strokeStyle = '#3d2b1f';
  ctx.lineWidth = 3;
  for (const yy of [DECK_Y - 44, DECK_Y - 26, DECK_Y - 9]) {
    ctx.beginPath();
    ctx.ellipse(196, yy, 22, 6, 0, 0, 6.29);
    ctx.stroke();
  }
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(258, DECK_Y - 5 - i * 3, 26 - i * 5, 7 - i, 0, 0, 6.29);
    ctx.stroke();
  }
  /* A bucket waiting for the catch. */
  ctx.fillStyle = '#7d8a99';
  ctx.beginPath();
  ctx.moveTo(PIER_END_X - 74, DECK_Y - 34);
  ctx.lineTo(PIER_END_X - 38, DECK_Y - 34);
  ctx.lineTo(PIER_END_X - 44, DECK_Y);
  ctx.lineTo(PIER_END_X - 68, DECK_Y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#55606c';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(PIER_END_X - 56, DECK_Y - 34, 17, Math.PI, 0);
  ctx.stroke();

  drawLanternPost(ctx, 120);
  drawLanternPost(ctx, 330);
  drawLanternPost(ctx, 590);

  /* Fireflies over the boards. */
  for (const f of G.fireflies) {
    const a = 0.35 + 0.65 * Math.abs(Math.sin(G.time * 1.6 + f.phase));
    const x = f.x + Math.sin(G.time * 0.7 + f.phase) * 14;
    const y = f.y + Math.cos(G.time * 0.9 + f.phase * 2) * 8;
    ctx.fillStyle = 'rgba(255,230,150,' + a * 0.8 + ')';
    ctx.beginPath();
    ctx.arc(x, y, 2.1, 0, 6.29);
    ctx.fill();
  }
}

function drawCrate(ctx, x, y, size) {
  ctx.fillStyle = '#7a5636';
  ctx.fillRect(x, y, size, size);
  ctx.strokeStyle = '#4c3520';
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 2, y + 2, size - 4, size - 4);
  ctx.beginPath();
  ctx.moveTo(x + 2, y + 2);
  ctx.lineTo(x + size - 2, y + size - 2);
  ctx.moveTo(x + size - 2, y + 2);
  ctx.lineTo(x + 2, y + size - 2);
  ctx.stroke();
}

function drawLanternPost(ctx, x) {
  const topY = DECK_Y - 168;
  ctx.fillStyle = '#33241a';
  ctx.fillRect(x - 4, topY, 8, 168);
  ctx.fillRect(x - 4, topY, 34, 7);
  const lx = x + 26;
  const ly = topY + 30;
  const flicker = 0.9 + Math.sin(G.time * 11 + x) * 0.06 + Math.sin(G.time * 23 + x * 2) * 0.04;
  const glow = ctx.createRadialGradient(lx, ly, 4, lx, ly, 120 * flicker);
  glow.addColorStop(0, 'rgba(255,205,120,0.55)');
  glow.addColorStop(1, 'rgba(255,180,90,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(lx - 130, ly - 130, 260, 260);
  ctx.strokeStyle = '#241811';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(lx, topY + 7);
  ctx.lineTo(lx, ly - 15);
  ctx.stroke();
  ctx.fillStyle = '#241811';
  ctx.beginPath();
  ctx.moveTo(lx - 13, ly - 14);
  ctx.lineTo(lx + 13, ly - 14);
  ctx.lineTo(lx + 8, ly - 22);
  ctx.lineTo(lx - 8, ly - 22);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,214,140,' + flicker + ')';
  ctx.fillRect(lx - 10, ly - 14, 20, 27);
  ctx.fillStyle = '#fff3d0';
  ctx.beginPath();
  ctx.ellipse(lx, ly, 4.5, 8, 0, 0, 6.29);
  ctx.fill();
  ctx.strokeStyle = '#241811';
  ctx.lineWidth = 2;
  ctx.strokeRect(lx - 10, ly - 14, 20, 27);
  ctx.fillStyle = '#241811';
  ctx.fillRect(lx - 12, ly + 13, 24, 5);
}

function drawAngler(ctx) {
  const p = G.player;
  const bob = p.moving ? Math.abs(Math.sin(p.walkPhase)) * 3 : Math.sin(G.time * 1.8) * 1.2;
  const x = p.x;
  const feetY = DECK_Y - bob;
  const lean = G.mode === 'reeling' ? -7 : (G.mode === 'charging' ? 4 : 0);

  ctx.save();
  ctx.translate(x, feetY);

  /* Soft shadow on the boards. */
  ctx.fillStyle = 'rgba(20,12,20,0.35)';
  ctx.beginPath();
  ctx.ellipse(4, 3 + bob, 30, 6, 0, 0, 6.29);
  ctx.fill();

  /* Legs and boots. */
  const step = p.moving ? Math.sin(p.walkPhase) * 11 : 0;
  ctx.strokeStyle = '#33415e';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-3, -52);
  ctx.lineTo(-6 + step, -6);
  ctx.moveTo(7, -52);
  ctx.lineTo(10 - step, -6);
  ctx.stroke();
  ctx.fillStyle = '#241a12';
  ctx.fillRect(-14 + step, -9, 19, 8);
  ctx.fillRect(3 - step, -9, 19, 8);

  /* Mustard coat. */
  ctx.fillStyle = '#d99a2b';
  ctx.beginPath();
  ctx.moveTo(-15 + lean, -108);
  ctx.quadraticCurveTo(16 + lean, -114, 18 + lean, -104);
  ctx.lineTo(21, -44);
  ctx.quadraticCurveTo(0, -36, -19, -44);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(120,70,10,0.35)';
  ctx.fillRect(-19, -52, 40, 7);
  ctx.fillStyle = '#8a5f14';
  for (const by of [-96, -82, -68]) {
    ctx.beginPath();
    ctx.arc(9 + lean, by, 2.4, 0, 6.29);
    ctx.fill();
  }

  /* Head, beanie and a red scarf streaming in the breeze. */
  const scarfWave = Math.sin(G.time * 4.2) * 5;
  ctx.fillStyle = '#c1442e';
  ctx.beginPath();
  ctx.moveTo(-6 + lean, -106);
  ctx.quadraticCurveTo(-34, -100 + scarfWave, -46, -84 + scarfWave * 1.6);
  ctx.quadraticCurveTo(-30, -82 + scarfWave, -8 + lean, -94);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8b08a';
  ctx.beginPath();
  ctx.arc(3 + lean, -122, 14, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = '#2c3e63';
  ctx.beginPath();
  ctx.arc(2 + lean, -128, 14.5, Math.PI * 0.95, Math.PI * 2.02);
  ctx.fill();
  ctx.fillRect(-12 + lean, -131, 29, 7);
  ctx.fillStyle = '#e8e0d0';
  ctx.beginPath();
  ctx.arc(2 + lean, -143, 5, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.arc(11 + lean, -121, 1.9, 0, 6.29);
  ctx.fill();
  ctx.strokeStyle = '#a96a44';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(9 + lean, -114, 4.5, 0.2, 1.7);
  ctx.stroke();

  /* Arms to the rod handle. */
  const handX = 34 + lean;
  const handY = -96;
  ctx.strokeStyle = '#c98a24';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(8 + lean, -100);
  ctx.quadraticCurveTo(24 + lean, -84, handX, handY);
  ctx.stroke();
  ctx.strokeStyle = '#b57a1c';
  ctx.beginPath();
  ctx.moveTo(4 + lean, -94);
  ctx.quadraticCurveTo(18 + lean, -76, handX - 9, handY + 9);
  ctx.stroke();
  ctx.fillStyle = '#e8b08a';
  ctx.beginPath();
  ctx.arc(handX, handY, 5.5, 0, 6.29);
  ctx.arc(handX - 9, handY + 9, 5, 0, 6.29);
  ctx.fill();

  ctx.restore();
  drawRod(ctx);
}

function drawRod(ctx) {
  const tip = rodTip();
  const p = G.player;
  const handX = p.x + 34;
  const handY = DECK_Y - 96;
  /* The rod bends harder the more tension is on the line. */
  let bend = 6;
  if (G.mode === 'charging') bend = 10 + G.power * 0.16;
  if (G.mode === 'reeling' && G.fight) bend = 12 + G.fight.tension * 0.42;
  if (G.mode === 'bite') bend = 26;
  const midX = (handX + tip.x) / 2;
  const midY = (handY + tip.y) / 2 + bend;
  ctx.strokeStyle = '#6e4a2f';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(handX - 16, handY + 13);
  ctx.quadraticCurveTo(midX, midY, tip.x, tip.y + bend * 0.35);
  ctx.stroke();
  ctx.strokeStyle = '#a97c50';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(handX - 16, handY + 12);
  ctx.quadraticCurveTo(midX, midY - 2, tip.x, tip.y + bend * 0.35 - 1);
  ctx.stroke();
  /* Reel drum. */
  ctx.fillStyle = '#55606c';
  ctx.beginPath();
  ctx.arc(handX - 4, handY + 14, 8, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = '#cfd6e4';
  ctx.beginPath();
  ctx.arc(handX - 4, handY + 14, 3.4, 0, 6.29);
  ctx.fill();
  return { x: tip.x, y: tip.y + bend * 0.35 };
}

function lineEndPoint() {
  if (G.mode === 'flying' || G.mode === 'waiting' || G.mode === 'bite') {
    return { x: G.bobber.x, y: G.bobber.y };
  }
  if (G.mode === 'reeling' && G.fight) {
    return { x: G.fight.fishX - 8, y: G.fight.fishY - 6 };
  }
  return null;
}

function drawLineAndBobber(ctx) {
  const tip = rodTip();
  const end = lineEndPoint();
  if (G.mode === 'aim' || G.mode === 'charging') {
    /* A short lure dangling from the tip while you aim. */
    const sway = Math.sin(G.time * 2.4) * 5;
    ctx.strokeStyle = 'rgba(240,245,255,0.75)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(tip.x + 4, tip.y + 26, tip.x + sway, tip.y + 46);
    ctx.stroke();
    drawBobber(ctx, tip.x + sway, tip.y + 50);
    if (G.mode === 'charging') drawTrajectory(ctx, tip);
    return;
  }
  if (!end) return;
  const sag = G.mode === 'reeling'
    ? clamp(46 - G.fight.tension * 0.45, 2, 46)
    : 34;
  ctx.strokeStyle = G.mode === 'reeling' && G.fight.tension > 78
    ? 'rgba(255,120,110,0.95)'
    : 'rgba(240,245,255,0.85)';
  ctx.lineWidth = G.mode === 'reeling' ? 2.2 : 1.7;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + end.x) / 2, (tip.y + end.y) / 2 + sag, end.x, end.y);
  ctx.stroke();

  if (G.mode === 'waiting' || G.mode === 'bite') {
    const bobY = WATER_Y + 4 + Math.sin(G.time * 2.6) * 2.4 + G.nibble +
      (G.mode === 'bite' ? G.bobber.dip : 0);
    drawBobber(ctx, G.bobber.x, bobY);
    if (rand() < 0.02) {
      G.ripples.push({ x: G.bobber.x, y: WATER_Y + 8, r: 4, life: 0.7 });
    }
  }
  if (G.mode === 'flying') {
    drawBobber(ctx, G.bobber.x, G.bobber.y);
  }
}

function drawBobber(ctx, x, y) {
  ctx.fillStyle = '#e8e4d8';
  ctx.beginPath();
  ctx.arc(x, y, 7, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = '#c1442e';
  ctx.beginPath();
  ctx.arc(x, y, 7, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#2c2456';
  ctx.fillRect(x - 1.2, y - 13, 2.4, 7);
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.arc(x, y - 14, 3, 0, 6.29);
  ctx.fill();
}

function drawTrajectory(ctx, tip) {
  const speed = 360 + G.power * 6.4;
  let x = tip.x;
  let y = tip.y;
  let vx = Math.cos(G.aimAngle) * speed;
  let vy = Math.sin(G.aimAngle) * speed;
  for (let i = 0; i < 42; i++) {
    const dt = 0.055;
    vy += 880 * dt;
    x += vx * dt;
    y += vy * dt;
    if (y > WATER_Y + 4) break;
    if (i % 2 === 0) {
      ctx.fillStyle = 'rgba(255,240,200,0.95)';
      ctx.strokeStyle = 'rgba(90,50,60,0.55)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(x, y, 4.4 - i * 0.05, 0, 6.29);
      ctx.fill();
      ctx.stroke();
    }
  }
  /* Landing ring where the bobber will splash. */
  ctx.strokeStyle = 'rgba(255,240,200,0.8)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(clamp(x, 0, LOG_X - 20), WATER_Y + 8, 20, 6, 0, 0, 6.29);
  ctx.stroke();
}

/* A fish in full colour: body, belly, fins, pattern and a bright eye.
   angle rotates it; flip mirrors it to face left. */
function drawFish(ctx, x, y, species, scale, angle, flip) {
  const len = species.bodyLen * scale;
  const wag = Math.sin(G.time * 13 + x * 0.05) * len * 0.07;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle || 0);
  ctx.scale(flip ? -1 : 1, 1);

  /* Tail. */
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.38, 0);
  ctx.quadraticCurveTo(-len * 0.62, -len * 0.26 + wag, -len * 0.66, -len * 0.3 + wag);
  ctx.quadraticCurveTo(-len * 0.54, 0, -len * 0.66, len * 0.3 + wag);
  ctx.quadraticCurveTo(-len * 0.62, len * 0.26 + wag, -len * 0.38, 0);
  ctx.fill();
  /* Dorsal fin. */
  ctx.beginPath();
  ctx.moveTo(-len * 0.18, -len * 0.16);
  ctx.quadraticCurveTo(len * 0.02, -len * 0.38, len * 0.2, -len * 0.15);
  ctx.quadraticCurveTo(0, -len * 0.1, -len * 0.18, -len * 0.16);
  ctx.fill();

  /* Body. */
  const bodyGrad = ctx.createLinearGradient(0, -len * 0.24, 0, len * 0.24);
  bodyGrad.addColorStop(0, species.body);
  bodyGrad.addColorStop(0.62, species.body);
  bodyGrad.addColorStop(1, species.belly);
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-len * 0.44, 0);
  ctx.quadraticCurveTo(-len * 0.1, -len * 0.27, len * 0.3, -len * 0.14);
  ctx.quadraticCurveTo(len * 0.52, -len * 0.04, len * 0.52, 0);
  ctx.quadraticCurveTo(len * 0.52, len * 0.05, len * 0.3, len * 0.15);
  ctx.quadraticCurveTo(-len * 0.1, len * 0.27, -len * 0.44, 0);
  ctx.fill();

  /* Pattern clipped to the body. */
  ctx.save();
  ctx.clip();
  ctx.fillStyle = species.stripe;
  if (species.pattern === 'stripe') {
    ctx.globalAlpha = 0.75;
    ctx.fillRect(-len * 0.44, -len * 0.045, len * 0.96, len * 0.09);
    ctx.globalAlpha = 1;
  } else if (species.pattern === 'bands') {
    ctx.globalAlpha = 0.55;
    for (const bx of [-0.26, -0.05, 0.16]) {
      ctx.save();
      ctx.translate(len * bx, 0);
      ctx.rotate(0.22);
      ctx.fillRect(-len * 0.045, -len * 0.3, len * 0.09, len * 0.6);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  } else {
    ctx.globalAlpha = 0.6;
    const spots = [[-0.3, -0.08], [-0.14, 0.06], [0.02, -0.1], [0.14, 0.05], [-0.05, -0.02], [0.26, -0.05]];
    for (const s of spots) {
      ctx.beginPath();
      ctx.arc(len * s[0], len * s[1], len * 0.034, 0, 6.29);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  /* Wet sheen along the back. */
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.beginPath();
  ctx.ellipse(len * 0.05, -len * 0.14, len * 0.3, len * 0.055, -0.08, 0, 6.29);
  ctx.fill();
  ctx.restore();

  /* Pectoral fin, gill and eye. */
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(len * 0.12, len * 0.06);
  ctx.quadraticCurveTo(len * 0.02, len * 0.3, -len * 0.08, len * 0.26);
  ctx.quadraticCurveTo(len * 0.02, len * 0.1, len * 0.12, len * 0.06);
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,20,40,0.35)';
  ctx.lineWidth = Math.max(1.6, len * 0.018);
  ctx.beginPath();
  ctx.arc(len * 0.3, 0, len * 0.14, -1.1, 1.1);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(len * 0.38, -len * 0.055, len * 0.052, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = '#14142b';
  ctx.beginPath();
  ctx.arc(len * 0.4, -len * 0.055, len * 0.028, 0, 6.29);
  ctx.fill();
  /* Mouth, hooked open while fighting. */
  ctx.strokeStyle = 'rgba(20,20,40,0.6)';
  ctx.lineWidth = Math.max(1.6, len * 0.02);
  ctx.beginPath();
  ctx.arc(len * 0.47, len * 0.03, len * 0.045, 0.4, 2.4);
  ctx.stroke();

  ctx.restore();
}

function drawFightFish(ctx) {
  if (G.mode !== 'reeling' || !G.fight) return;
  const f = G.fight;
  const leaping = f.leap > 0;
  const angle = leaping
    ? lerp(-0.85, 0.95, clamp(1 - f.leap, 0, 1))
    : Math.sin(G.time * 9) * 0.16;
  if (!leaping) {
    /* Half-submerged: a bright back breaking the surface. */
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, WATER_Y + 16);
    ctx.clip();
    drawFish(ctx, f.fishX, f.fishY, f.species, 1, angle, true);
    ctx.restore();
    ctx.fillStyle = 'rgba(190,225,255,0.5)';
    ctx.beginPath();
    ctx.ellipse(f.fishX, WATER_Y + 12, f.species.bodyLen * 0.42, 7, 0, 0, 6.29);
    ctx.fill();
  } else {
    drawFish(ctx, f.fishX, f.fishY, f.species, 1, angle, true);
  }
}

function drawParticles(ctx) {
  for (const p of G.particles) {
    ctx.fillStyle = p.colour + clamp(p.life / p.maxLife, 0, 1) * 0.9 + ')';
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, 6.29);
    ctx.fill();
  }
}

function drawScene(ctx) {
  drawSky(ctx);
  drawWater(ctx);
  drawPier(ctx);
  drawAngler(ctx);
  drawLineAndBobber(ctx);
  drawFightFish(ctx);
  drawParticles(ctx);
}
