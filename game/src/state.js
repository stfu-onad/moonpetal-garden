// Moonpetal Garden: the garden's state and the day rules.
// A plot holds one crop, its growth (0..1 across its crop's days), and its water
// (0..1). Water carries between days, drains a little each day, and rain refills
// every plot; a thirsty crop does not grow, so watering is the day-to-day choice.
import { CROPS, DAYS_PER_SEASON, GRID, RAIN_CHANCE, SEASONS, START_COINS, WATER_DRAIN } from './config.js';

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function random() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function newGarden(seed) {
  const plots = [];
  for (let i = 0; i < GRID.cols * GRID.rows; i += 1) plots.push({ crop: -1, growth: 0, water: 0.4, spark: 0 });
  return {
    day: 1, coins: START_COINS, harvested: 0, earned: 0, weather: 'Sunny', rain: false,
    plots, seeds: CROPS.map(() => 3), selectedSeed: 0, tool: 'water', message: 'Welcome to Moonpetal Garden! Plant a seed, water it, harvest it.',
    over: false, rng: mulberry32(seed), log: [],
  };
}

export function seasonOf(day) { return Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON)); }
export function seasonName(day) { return SEASONS[seasonOf(day)].name; }
export function cropOf(plot) { return plot.crop >= 0 ? CROPS[plot.crop] : null; }
export function isReady(plot) { return plot.crop >= 0 && plot.growth >= 1; }
// Growth stage the screenshots show: sprout, growing, nearly grown, ready.
export function stageOf(plot) {
  if (plot.crop < 0) return -1;
  if (plot.growth >= 1) return 3;
  if (plot.growth >= 0.66) return 2;
  if (plot.growth >= 0.33) return 1;
  return 0;
}

export function plantSeed(state, index) {
  const plot = state.plots[index];
  const crop = CROPS[state.selectedSeed];
  if (state.over) return false;
  if (plot.crop >= 0) { state.message = 'That bed is already planted.'; return false; }
  if (state.seeds[state.selectedSeed] <= 0) { state.message = `Out of ${crop.name} seeds — buy more below.`; return false; }
  state.seeds[state.selectedSeed] -= 1;
  plot.crop = state.selectedSeed; plot.growth = 0; plot.water = Math.max(plot.water, 0.5);
  state.message = `Planted ${crop.name}. Water it every day!`;
  return true;
}

export function waterPlot(state, index) {
  const plot = state.plots[index];
  if (state.over) return false;
  if (plot.crop < 0) { state.message = 'Nothing planted here yet — pick a seed first.'; return false; }
  plot.water = 1;
  state.message = 'Watered. Moist soil carries into tomorrow.';
  return true;
}

export function harvestPlot(state, index) {
  const plot = state.plots[index];
  if (state.over) return false;
  if (!isReady(plot)) { state.message = 'Not ripe yet — wait for the fruit to glow.'; return false; }
  const crop = CROPS[plot.crop];
  const fav = seasonOf(state.day) === crop.fav;
  const value = fav ? Math.round(crop.sell * 1.5) : crop.sell;
  state.coins += value; state.earned += value; state.harvested += 1;
  plot.crop = -1; plot.growth = 0; plot.water = 0.4; plot.spark = 1;
  state.message = fav
    ? `Harvested ${crop.name} in its favourite season: +$${value}!`
    : `Harvested ${crop.name}: +$${value}.`;
  return true;
}

export function clearPlot(state, index) {
  const plot = state.plots[index];
  if (state.over || plot.crop < 0) return false;
  plot.crop = -1; plot.growth = 0; plot.water = 0.4;
  state.message = 'Cleared the bed.';
  return true;
}

export function buySeeds(state, cropIndex) {
  const crop = CROPS[cropIndex];
  if (state.over) return false;
  if (state.coins < crop.seed) { state.message = `Need $${crop.seed} for ${crop.name} seeds.`; return false; }
  state.coins -= crop.seed; state.seeds[cropIndex] += 3;
  state.message = `Bought 3 ${crop.name} seeds for $${crop.seed}.`;
  return true;
}

// One day passes: watered crops grow, soil dries a little, rain may soak the beds.
export function endDay(state) {
  if (state.over) return;
  state.rain = state.rng() < RAIN_CHANCE;
  state.weather = state.rain ? 'Rainy' : 'Sunny';
  for (const plot of state.plots) {
    if (plot.crop >= 0 && plot.water > 0) plot.growth = Math.min(1, plot.growth + plot.water / CROPS[plot.crop].days);
    plot.water = state.rain ? 1 : Math.max(0, plot.water - WATER_DRAIN);
    plot.spark = Math.max(0, plot.spark - 0.2);
  }
  state.day += 1;
  if (state.day > DAYS_PER_SEASON * SEASONS.length) {
    state.over = true;
    state.message = `Season over! You earned $${state.earned} from ${state.harvested} harvests.`;
  } else {
    state.message = state.rain
      ? `Day ${state.day} — ${seasonName(state.day)}. Rain watered every bed!`
      : `Day ${state.day} — ${seasonName(state.day)}. Water the thirsty beds.`;
  }
}

export function plotAt(x, y) {
  for (let r = 0; r < GRID.rows; r += 1) {
    for (let c = 0; c < GRID.cols; c += 1) {
      const px = GRID.x + c * (GRID.plot + GRID.gap);
      const py = GRID.y + r * (GRID.plotH + GRID.gap);
      if (x >= px && x < px + GRID.plot && y >= py && y < py + GRID.plotH) return r * GRID.cols + c;
    }
  }
  return -1;
}

export function gradeFor(state) {
  if (state.earned >= 400) return 'S — Master Gardener';
  if (state.earned >= 250) return 'A — Fine Harvest';
  if (state.earned >= 150) return 'B — Growing Strong';
  if (state.earned >= 80) return 'C — First Sprouts';
  return 'D — Keep Digging';
}
