// Moonpetal Garden: boot, frame loop and wiring.
// ?shot=cover|play|harvest stages a deterministic scene for screenshots;
// otherwise a fresh garden starts on day 1, Spring.
import { VIEW } from './config.js';
import { newGarden } from './state.js';
import { attachInput } from './input.js';
import { render } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || 7);
const state = newGarden(seed);
let hover = { x: 640, y: 400 };
const shot = params.get('shot');
if (shot) {
  const staged = stageShot(shot, state);
  state.tool = staged.tool;
  hover = staged.hover;
}
window.__garden = state;

attachInput(canvas, state, {
  onHover(x, y) { hover = { x, y }; },
  onChange() { draw(); },
});
const status = document.getElementById('status');
function draw() {
  render(ctx, state, hover);
  status.textContent = state.message;
}
draw();
