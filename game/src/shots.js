// Moonpetal Garden: the screenshot scenes behind ?shot=cover|play|harvest.
// Each one plays the real rules forward from a fresh garden for a fixed number
// of days, steered by a simple autopilot (harvest what is ripe, replant empty
// beds on a rotation, buy seeds when coins allow, water everything), so the
// frame is what a real game looks like and the same seed always gives it.
import { CROPS, GRID } from './config.js';
import { buySeeds, endDay, harvestPlot, newGarden, plantSeed, waterPlot } from './state.js';

const ROTATION = [0, 1, 2, 3, 1, 0, 3, 2, 0, 1, 2, 3];

function autopilotDay(state, day) {
  for (let i = 0; i < GRID.cols * GRID.rows; i += 1) {
    const plot = state.plots[i];
    if (plot.crop >= 0 && plot.growth >= 1) harvestPlot(state, i);
  }
  for (let i = 0; i < GRID.cols * GRID.rows; i += 1) {
    const plot = state.plots[i];
    if (plot.crop < 0) {
      state.selectedSeed = ROTATION[(i + day) % ROTATION.length];
      if (state.seeds[state.selectedSeed] <= 0) buySeeds(state, state.selectedSeed);
      plantSeed(state, i);
    }
  }
  for (let i = 0; i < GRID.cols * GRID.rows; i += 1) {
    if (state.plots[i].crop >= 0) waterPlot(state, i);
  }
  endDay(state);
}

// Set `state` to the named scene and return the tool and cursor to show.
export function stageShot(name, state) {
  const days = name === 'harvest' ? 19 : name === 'play' ? 13 : 5;
  for (let d = 1; d <= days; d += 1) autopilotDay(state, d);
  if (name === 'harvest') {
    state.tool = 'harvest';
    // Point the glove at a ripe crop, so the frame shows a harvest moment.
    for (let i = 0; i < state.plots.length; i += 1) {
      if (state.plots[i].crop >= 0 && state.plots[i].growth >= 1) {
        return { tool: 'harvest', hover: plotCentre(i) };
      }
    }
    return { tool: 'harvest', hover: plotCentre(2) };
  }
  if (name === 'play') {
    state.tool = 'water';
    return { tool: 'water', hover: plotCentre(6) };
  }
  state.tool = 'water';
  return { tool: 'water', hover: plotCentre(2) };
}

function plotCentre(i) {
  const c = i % GRID.cols, r = Math.floor(i / GRID.cols);
  return { x: GRID.x + c * (GRID.plot + GRID.gap) + GRID.plot / 2, y: GRID.y + r * (GRID.plotH + GRID.gap) + GRID.plotH / 2 };
}
export { newGarden, CROPS };
