// Moonpetal Garden: mouse and keyboard input.
// Clicks land on a bed, a seed row, a tool button or End Day; keys 1-4 pick a seed,
// W water, P plant, H harvest, X shovel, Space ends the day.
import { CALENDAR, CROPS, END_DAY, GRID, PANEL, SEED_ROW, TOOL_ROW } from './config.js';
import { buySeeds, clearPlot, endDay, harvestPlot, plantSeed, plotAt, waterPlot } from './state.js';
import { sfx } from './audio.js';

const TOOL_KEYS = ['water', 'seed', 'harvest', 'shovel'];

function inRect(x, y, r) { return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h; }

export function seedRowAt(x, y) {
  for (let i = 0; i < CROPS.length; i += 1) {
    const r = { x: PANEL.x, y: SEED_ROW.y + i * (SEED_ROW.h + SEED_ROW.gap), w: PANEL.w, h: SEED_ROW.h };
    if (inRect(x, y, r)) return i;
  }
  return -1;
}
export function toolAt(x, y) {
  for (let i = 0; i < TOOL_KEYS.length; i += 1) {
    const r = { x: PANEL.x, y: TOOL_ROW.y + i * (TOOL_ROW.h + TOOL_ROW.gap), w: PANEL.w, h: TOOL_ROW.h };
    if (inRect(x, y, r)) return TOOL_KEYS[i];
  }
  return null;
}
export function buyButtonAt(x, y) {
  for (let i = 0; i < CROPS.length; i += 1) {
    const r = { x: PANEL.x + PANEL.w - 62, y: SEED_ROW.y + i * (SEED_ROW.h + SEED_ROW.gap) + 8, w: 54, h: 28 };
    if (inRect(x, y, r)) return i;
  }
  return -1;
}

export function attachInput(canvas, state, hooks) {
  function pos(event) {
    const rect = canvas.getBoundingClientRect();
    return { x: (event.clientX - rect.left) * (canvas.width / rect.width), y: (event.clientY - rect.top) * (canvas.height / rect.height) };
  }
  canvas.addEventListener('mousemove', (event) => {
    const p = pos(event);
    hooks.onHover(p.x, p.y);
  });
  canvas.addEventListener('click', (event) => {
    const p = pos(event);
    const buy = buyButtonAt(p.x, p.y);
    if (buy >= 0) { if (buySeeds(state, buy)) sfx.coin(); else sfx.error(); hooks.onChange(); return; }
    const seed = seedRowAt(p.x, p.y);
    if (seed >= 0) { state.selectedSeed = seed; state.tool = 'seed'; state.message = `Planting ${CROPS[seed].name}. Click a bed!`; hooks.onChange(); return; }
    const tool = toolAt(p.x, p.y);
    if (tool) { state.tool = tool; hooks.onChange(); return; }
    if (inRect(p.x, p.y, END_DAY)) { endDay(state); sfx.day(); hooks.onChange(); return; }
    const plot = plotAt(p.x, p.y);
    if (plot >= 0) {
      let ok = false;
      if (state.tool === 'seed') ok = plantSeed(state, plot);
      else if (state.tool === 'water') ok = waterPlot(state, plot);
      else if (state.tool === 'harvest') ok = harvestPlot(state, plot);
      else if (state.tool === 'shovel') ok = clearPlot(state, plot);
      if (ok) { if (state.tool === 'seed') sfx.plant(); else if (state.tool === 'water') sfx.water(); else if (state.tool === 'harvest') sfx.harvest(); }
      else sfx.error();
      hooks.onChange();
    }
  });
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const k = event.key.toLowerCase();
    if (k >= '1' && k <= '4') { state.selectedSeed = Number(k) - 1; state.tool = 'seed'; }
    else if (k === 'w') state.tool = 'water';
    else if (k === 'p') state.tool = 'seed';
    else if (k === 'h') state.tool = 'harvest';
    else if (k === 'x') state.tool = 'shovel';
    else if (k === ' ') { event.preventDefault(); endDay(state); sfx.day(); }
    else return;
    hooks.onChange();
  });
  // Keep the calendar strip honest: it is drawn, not clicked.
  void CALENDAR; void GRID;
}
