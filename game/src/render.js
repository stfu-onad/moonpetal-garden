// Moonpetal Garden: everything the player sees, drawn on one canvas.
// The beds are the hero: big plots, plants recognisable at every stage, and the
// season calendar, seed and harvest inventory and the watering can all on screen.
import { CALENDAR, CROPS, DAYS_PER_SEASON, END_DAY, GRID, PANEL, SEASONS, SEED_ROW, TOOL_ROW, VIEW } from './config.js';
import { cropOf, gradeFor, seasonOf, stageOf } from './state.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function text(ctx, s, x, y, size, color, align = 'left', weight = '600') {
  ctx.fillStyle = color; ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y);
}
function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}
function leaf(ctx, x, y, s, color, flip) {
  ctx.fillStyle = color; ctx.beginPath();
  ctx.ellipse(x, y, s, s * 0.45, (flip ? -1 : 1) * 0.6, 0, Math.PI * 2); ctx.fill();
}

// One plant at growth stage 0..3, drawn from its crop's own palette and shape.
export function drawPlant(ctx, crop, stage, cx, baseY, s) {
  const h = [26, 52, 78, 92][stage] * s;
  ctx.strokeStyle = crop.leaf; ctx.lineWidth = 5 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx, baseY); ctx.quadraticCurveTo(cx + 6 * s, baseY - h * 0.6, cx, baseY - h); ctx.stroke();
  const leafN = stage + 1;
  for (let i = 0; i < leafN; i += 1) {
    const ly = baseY - h * (0.35 + 0.16 * i);
    leaf(ctx, cx - 16 * s, ly, 13 * s, crop.leaf, true);
    leaf(ctx, cx + 16 * s, ly - 6 * s, 13 * s, crop.leaf, false);
  }
  if (stage === 0) { ellipse(ctx, cx, baseY - h - 6 * s, 5 * s, 5 * s, crop.sprout); return; }
  if (stage === 1) { ellipse(ctx, cx - 8 * s, baseY - h, 5 * s, 5 * s, crop.sprout); ellipse(ctx, cx + 9 * s, baseY - h - 8 * s, 5 * s, 5 * s, crop.sprout); return; }
  const fruits = stage === 2 ? 2 : 4;
  for (let i = 0; i < fruits; i += 1) {
    const fx = cx + (i % 2 === 0 ? -18 : 18) * s + (i > 1 ? (i % 2 === 0 ? 8 : -8) * s : 0);
    const fy = baseY - h + 14 * s + Math.floor(i / 2) * 20 * s;
    if (crop.shape === 'carrot') {
      ctx.fillStyle = crop.fruit; ctx.beginPath();
      ctx.moveTo(fx - 9 * s, fy - 12 * s); ctx.lineTo(fx + 9 * s, fy - 12 * s); ctx.lineTo(fx, fy + 16 * s); ctx.closePath(); ctx.fill();
    } else if (crop.shape === 'melon') {
      ellipse(ctx, fx, fy, 17 * s, 14 * s, crop.fruit);
      ctx.strokeStyle = '#8fae2e'; ctx.lineWidth = 2 * s;
      ctx.beginPath(); ctx.ellipse(fx, fy, 11 * s, 8 * s, 0, 0, Math.PI * 2); ctx.stroke();
    } else {
      ellipse(ctx, fx, fy, (crop.shape === 'pea' ? 7 : 9) * s, (crop.shape === 'pea' ? 11 : 9) * s, crop.fruit);
      ctx.fillStyle = 'rgba(255,255,255,0.55)'; ellipse(ctx, fx - 3 * s, fy - 3 * s, 2.5 * s, 2.5 * s, 'rgba(255,255,255,0.55)');
    }
  }
  if (stage === 3) {
    ctx.strokeStyle = 'rgba(255,215,0,0.9)'; ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.arc(cx, baseY - h * 0.55, 52 * s, 0, Math.PI * 2); ctx.stroke();
  }
}

function drawWateringCan(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#5b8dd9'; roundRect(ctx, -26, -14, 52, 30, 8); ctx.fill();
  ctx.fillStyle = '#4a7bc2'; ctx.beginPath(); ctx.moveTo(26, -8); ctx.lineTo(52, 4); ctx.lineTo(52, 10); ctx.lineTo(26, 2); ctx.closePath(); ctx.fill();
  ellipse(ctx, 56, 8, 7, 5, '#7fb3e8');
  ctx.strokeStyle = '#3f6db0'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(-30, 2, 12, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
  ctx.fillStyle = '#8fc3f5';
  for (let i = 0; i < 3; i += 1) ellipse(ctx, 58 + i * 7, 22 + (i % 2) * 6, 2.5, 4, '#8fc3f5');
  ctx.restore();
}

function drawCalendar(ctx, state) {
  const season = SEASONS[seasonOf(state.day)];
  text(ctx, 'Season calendar', CALENDAR.x, CALENDAR.y - 12, 15, '#2c4a22', 'left', '700');
  const cell = CALENDAR.w / (DAYS_PER_SEASON * SEASONS.length);
  for (let d = 1; d <= DAYS_PER_SEASON * SEASONS.length; d += 1) {
    const s = SEASONS[seasonOf(d)];
    const x = CALENDAR.x + (d - 1) * cell;
    ctx.fillStyle = d === state.day ? '#ffd94d' : s.color;
    ctx.globalAlpha = d === state.day ? 1 : 0.55;
    roundRect(ctx, x + 1, CALENDAR.y, cell - 2, CALENDAR.h - 14, 5); ctx.fill();
    ctx.globalAlpha = 1;
    text(ctx, String(d), x + cell / 2, CALENDAR.y + (CALENDAR.h - 14) / 2, 12, '#20301a', 'center', '700');
  }
  for (let i = 0; i < SEASONS.length; i += 1) {
    text(ctx, SEASONS[i].name, CALENDAR.x + i * DAYS_PER_SEASON * cell + (DAYS_PER_SEASON * cell) / 2, CALENDAR.y + CALENDAR.h - 4, 11, '#2c4a22', 'center', '700');
  }
  text(ctx, `${season.name} · Day ${state.day} of 28 · ${state.weather}`, CALENDAR.x + CALENDAR.w, CALENDAR.y - 12, 15, '#2c4a22', 'right', '700');
}

function drawPanel(ctx, state, hover) {
  ctx.fillStyle = 'rgba(255,252,240,0.92)'; roundRect(ctx, 8, 8, PANEL.w + 8, VIEW.height - 16, 16); ctx.fill();
  ctx.strokeStyle = '#c9b98a'; ctx.lineWidth = 2; roundRect(ctx, 8, 8, PANEL.w + 8, VIEW.height - 16, 16); ctx.stroke();
  text(ctx, '🌱 Moonpetal Garden', 20, 36, 21, '#2c4a22', 'left', '800');
  text(ctx, `Coins $${state.coins}  ·  Earned $${state.earned}`, 20, 64, 15, '#7a5a12', 'left', '700');
  text(ctx, `Harvested ${state.harvested} crops`, 20, 86, 13, '#5a6b4a', 'left', '600');
  text(ctx, 'Seeds — click to plant', 20, 128, 14, '#2c4a22', 'left', '700');
  for (let i = 0; i < CROPS.length; i += 1) {
    const crop = CROPS[i];
    const y = SEED_ROW.y + i * (SEED_ROW.h + SEED_ROW.gap);
    const sel = state.tool === 'seed' && state.selectedSeed === i;
    ctx.fillStyle = sel ? '#ffe9a8' : '#f4efe0';
    roundRect(ctx, PANEL.x, y, PANEL.w, SEED_ROW.h, 10); ctx.fill();
    ctx.strokeStyle = sel ? '#e0a800' : '#d8cba6'; ctx.lineWidth = sel ? 3 : 1.5;
    roundRect(ctx, PANEL.x, y, PANEL.w, SEED_ROW.h, 10); ctx.stroke();
    drawPlant(ctx, crop, 3, PANEL.x + 34, y + SEED_ROW.h - 12, 0.42);
    text(ctx, `${i + 1}. ${crop.name}`, PANEL.x + 66, y + 20, 15, '#20301a', 'left', '700');
    text(ctx, `${crop.days}d · sells $${crop.sell} · fav ${SEASONS[crop.fav].name}`, PANEL.x + 66, y + 42, 12, '#5a6b4a');
    text(ctx, `x${state.seeds[i]} seeds`, PANEL.x + 66, y + 62, 12, '#7a5a12', 'left', '700');
    ctx.fillStyle = '#2f7d32'; roundRect(ctx, PANEL.x + PANEL.w - 62, y + 8, 54, 28, 7); ctx.fill();
    text(ctx, `Buy $${crop.seed}`, PANEL.x + PANEL.w - 35, y + 22, 11, '#ffffff', 'center', '700');
  }
  text(ctx, 'Tools', 20, TOOL_ROW.y - 12, 14, '#2c4a22', 'left', '700');
  const tools = [
    ['water', '💧 Watering can (W)'], ['seed', '🌱 Plant seed (P)'],
    ['harvest', '🧺 Harvest (H)'], ['shovel', '🪓 Clear bed (X)'],
  ];
  for (let i = 0; i < tools.length; i += 1) {
    const [id, label] = tools[i];
    const y = TOOL_ROW.y + i * (TOOL_ROW.h + TOOL_ROW.gap);
    const sel = state.tool === id;
    ctx.fillStyle = sel ? '#cfe8ff' : '#eef3f7';
    roundRect(ctx, PANEL.x, y, PANEL.w, TOOL_ROW.h, 9); ctx.fill();
    ctx.strokeStyle = sel ? '#2f6fb2' : '#b9c9d6'; ctx.lineWidth = sel ? 3 : 1.5;
    roundRect(ctx, PANEL.x, y, PANEL.w, TOOL_ROW.h, 9); ctx.stroke();
    text(ctx, label, PANEL.x + 14, y + TOOL_ROW.h / 2 + 1, 14, '#20301a', 'left', sel ? '800' : '600');
  }
  const over = state.over;
  ctx.fillStyle = over ? '#9aa5ad' : '#2f7d32';
  roundRect(ctx, END_DAY.x, END_DAY.y, END_DAY.w, END_DAY.h, 12); ctx.fill();
  text(ctx, over ? 'Season over — see grade!' : '☀ End Day  (Space)', END_DAY.x + END_DAY.w / 2, END_DAY.y + END_DAY.h / 2 + 1, 17, '#ffffff', 'center', '800');
  void hover;
}

function drawBeds(ctx, state) {
  for (let r = 0; r < GRID.rows; r += 1) {
    for (let c = 0; c < GRID.cols; c += 1) {
      const i = r * GRID.cols + c;
      const plot = state.plots[i];
      const x = GRID.x + c * (GRID.plot + GRID.gap);
      const y = GRID.y + r * (GRID.plotH + GRID.gap);
      const moist = plot.water > 0.45;
      ctx.fillStyle = moist ? '#5b3a22' : '#8a5a33';
      roundRect(ctx, x, y, GRID.plot, GRID.plotH, 12); ctx.fill();
      ctx.strokeStyle = '#4a2f18'; ctx.lineWidth = 3; roundRect(ctx, x, y, GRID.plot, GRID.plotH, 12); ctx.stroke();
      ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 4;
      for (let f = 1; f <= 3; f += 1) {
        ctx.beginPath(); ctx.moveTo(x + 14, y + (GRID.plotH / 4) * f); ctx.lineTo(x + GRID.plot - 14, y + (GRID.plotH / 4) * f); ctx.stroke();
      }
      // Water bar under each bed.
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; roundRect(ctx, x + 12, y + GRID.plotH - 20, GRID.plot - 24, 9, 4); ctx.fill();
      ctx.fillStyle = plot.water > 0.45 ? '#3f9be0' : '#e0a83f';
      roundRect(ctx, x + 12, y + GRID.plotH - 20, (GRID.plot - 24) * plot.water, 9, 4); ctx.fill();
      text(ctx, plot.water > 0.45 ? '💧 moist' : '🏜️ dry — water me', x + GRID.plot - 12, y + GRID.plotH - 34, 11, '#fff2d8', 'right', '700');
      const crop = cropOf(plot);
      if (crop) {
        drawPlant(ctx, crop, stageOf(plot), x + GRID.plot / 2, y + GRID.plotH - 26, 1);
        if (stageOf(plot) === 3) text(ctx, 'READY!', x + GRID.plot / 2, y + 22, 15, '#ffd94d', 'center', '800');
        else text(ctx, crop.name, x + 12, y + 20, 12, '#fff2d8', 'left', '700');
        if (plot.spark > 0) {
          ctx.fillStyle = `rgba(255,215,0,${plot.spark})`;
          for (let s = 0; s < 5; s += 1) ellipse(ctx, x + 30 + s * 44, y + 30 + (s % 2) * 18, 3, 3, `rgba(255,215,0,${plot.spark})`);
        }
      } else {
        text(ctx, 'empty bed', x + GRID.plot / 2, y + GRID.plotH / 2 - 8, 14, 'rgba(255,242,216,0.75)', 'center', '700');
        text(ctx, 'click with a seed', x + GRID.plot / 2, y + GRID.plotH / 2 + 14, 12, 'rgba(255,242,216,0.6)', 'center', '600');
      }
    }
  }
}

export function render(ctx, state, hover) {
  const season = SEASONS[seasonOf(state.day)];
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  sky.addColorStop(0, season.sky); sky.addColorStop(0.5, '#eaf6d8'); sky.addColorStop(1, '#cfe8a8');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#8fbf6a'; ctx.fillRect(GRID.x - 16, GRID.y - 16, GRID.plot * 4 + GRID.gap * 3 + 32, GRID.plotH * 3 + GRID.gap * 2 + 32);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ellipse(ctx, 620, 34, 60, 16, 'rgba(255,255,255,0.7)');
  ellipse(ctx, 668, 40, 44, 12, 'rgba(255,255,255,0.7)');
  drawCalendar(ctx, state);
  drawBeds(ctx, state);
  drawPanel(ctx, state, hover);
  // Message line.
  text(ctx, state.message, GRID.x, VIEW.height - 24, 15, '#20301a', 'left', '600');
  text(ctx, 'Keys: 1-4 seeds · W water · H harvest · Space end day', GRID.x + 640, VIEW.height - 24, 13, '#5a6b4a', 'left', '600');
  // The watering can in hand follows the mouse.
  if (state.tool === 'water' && hover && !state.over) drawWateringCan(ctx, hover.x, hover.y - 10, 1);
  if (state.over) {
    ctx.fillStyle = 'rgba(20,40,20,0.55)'; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = '#fffbe8'; roundRect(ctx, 340, 250, 600, 300, 20); ctx.fill();
    ctx.strokeStyle = '#c9b98a'; ctx.lineWidth = 3; roundRect(ctx, 340, 250, 600, 300, 20); ctx.stroke();
    text(ctx, '🌻 Season Complete! 🌻', 640, 310, 34, '#2c4a22', 'center', '800');
    text(ctx, `You earned $${state.earned} from ${state.harvested} harvests.`, 640, 370, 20, '#20301a', 'center', '600');
    text(ctx, `Grade: ${gradeFor(state)}`, 640, 420, 26, '#7a5a12', 'center', '800');
    text(ctx, 'Refresh to plant a new season.', 640, 480, 15, '#5a6b4a', 'center', '600');
  }
}
