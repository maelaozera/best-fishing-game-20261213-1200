'use strict';
/* Lantern Pier — the fish of the dusk water.
   Every species here is invented for this game: names, colours and prices. */

const SPECIES = [
  {
    id: 'cinder-minnow',
    name: 'Cinder Minnow',
    rarity: 'Common',
    chance: 30,
    minKg: 0.08, maxKg: 0.35,
    coinsPerKg: 26,
    strength: 0.55,
    bodyLen: 54,
    body: '#8d99ae', belly: '#e8e4d8', fin: '#5d6b82', stripe: '#3d465c',
    pattern: 'stripe'
  },
  {
    id: 'copper-gudgeon',
    name: 'Copper Gudgeon',
    rarity: 'Common',
    chance: 24,
    minKg: 0.2, maxKg: 0.8,
    coinsPerKg: 34,
    strength: 0.7,
    bodyLen: 68,
    body: '#b87333', belly: '#f2d5a7', fin: '#7c4a21', stripe: '#5e3717',
    pattern: 'spots'
  },
  {
    id: 'velvet-darter',
    name: 'Velvet Darter',
    rarity: 'Uncommon',
    chance: 17,
    minKg: 0.35, maxKg: 1.2,
    coinsPerKg: 52,
    strength: 0.9,
    bodyLen: 80,
    body: '#5b4a8a', belly: '#cfc3ec', fin: '#3a2d63', stripe: '#2a1f4d',
    pattern: 'bands'
  },
  {
    id: 'saffron-bream',
    name: 'Saffron Bream',
    rarity: 'Uncommon',
    chance: 13,
    minKg: 0.6, maxKg: 1.9,
    coinsPerKg: 64,
    strength: 1.05,
    bodyLen: 92,
    body: '#e0a526', belly: '#fbe8b8', fin: '#b57a14', stripe: '#8a5a0d',
    pattern: 'stripe'
  },
  {
    id: 'moonmilk-eel',
    name: 'Moonmilk Eel',
    rarity: 'Rare',
    chance: 8,
    minKg: 0.8, maxKg: 2.6,
    coinsPerKg: 96,
    strength: 1.25,
    bodyLen: 118,
    body: '#a8c8bc', belly: '#eef7f0', fin: '#6d968a', stripe: '#4c7266',
    pattern: 'spots'
  },
  {
    id: 'glassfin-pike',
    name: 'Glassfin Pike',
    rarity: 'Rare',
    chance: 5.5,
    minKg: 1.4, maxKg: 4.2,
    coinsPerKg: 128,
    strength: 1.5,
    bodyLen: 128,
    body: '#3e7d8c', belly: '#d7ecec', fin: '#bfe3e8', stripe: '#26525e',
    pattern: 'bands'
  },
  {
    id: 'emberback',
    name: 'Old Emberback',
    rarity: 'Legendary',
    chance: 2.5,
    minKg: 3.5, maxKg: 8.5,
    coinsPerKg: 210,
    strength: 1.9,
    bodyLen: 156,
    body: '#c1442e', belly: '#f6c177', fin: '#7e2a1c', stripe: '#571c12',
    pattern: 'spots'
  }
];

function speciesById(id) {
  for (const sp of SPECIES) {
    if (sp.id === id) return sp;
  }
  return SPECIES[0];
}

/* Weighted pick. Better bait quietly fattens the rare end of the table,
   and a longer cast reaches deeper, richer water. */
function pickSpecies(baitLevel, castDepth, roll) {
  let total = 0;
  const weights = SPECIES.map((sp, i) => {
    const rareBoost = 1 + baitLevel * 0.22 * i + castDepth * 0.35 * i;
    const w = sp.chance * rareBoost;
    total += w;
    return w;
  });
  let r = roll * total;
  for (let i = 0; i < SPECIES.length; i++) {
    r -= weights[i];
    if (r <= 0) return SPECIES[i];
  }
  return SPECIES[SPECIES.length - 1];
}

/* Roll one caught fish: species, weight in kg, and its coin value. */
function rollCatch(baitLevel, castDepth, rand) {
  const sp = pickSpecies(baitLevel, castDepth, rand());
  const t = Math.pow(rand(), 1.35);
  const kg = sp.minKg + (sp.maxKg - sp.minKg) * t;
  const coins = Math.max(2, Math.round(kg * sp.coinsPerKg * (0.9 + rand() * 0.35)));
  return { species: sp, kg: kg, coins: coins };
}

function rarityColour(rarity) {
  if (rarity === 'Legendary') return '#ffb347';
  if (rarity === 'Rare') return '#7fd4e8';
  if (rarity === 'Uncommon') return '#b8a6e8';
  return '#cfd6e4';
}
