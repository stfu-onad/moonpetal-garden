// Moonpetal Garden: tuning for crops, seasons, weather and the garden grid.
// Every number the rules use lives here so balancing never touches game logic.
export const VIEW = { width: 1280, height: 800 };
export const GRID = { cols: 4, rows: 3, x: 290, y: 150, plot: 232, gap: 14, plotH: 186 };
export const DAYS_PER_SEASON = 7;
export const SEASONS = [
  { name: 'Spring', color: '#7ec850', sky: '#bfe8a8' },
  { name: 'Summer', color: '#f2b705', sky: '#ffe9a8' },
  { name: 'Autumn', color: '#e07b39', sky: '#ffd9b0' },
  { name: 'Winter', color: '#7fb3d5', sky: '#d6e9f5' },
];
// Crops pay off on different schedules: fast and cheap, or slow and rich, and each
// one has a favourite season that pays half again when it is harvested in it.
export const CROPS = [
  { id: 'sunberry', name: 'Sunberry', seed: 3, sell: 7, days: 2, fav: 0, sprout: '#8fd14f', leaf: '#3f9e3f', fruit: '#ff5a3c', shape: 'berry' },
  { id: 'dewpea', name: 'Dewpea', seed: 4, sell: 11, days: 3, fav: 1, sprout: '#7ed491', leaf: '#2f8f4e', fruit: '#37c978', shape: 'pea' },
  { id: 'starcarrot', name: 'Starcarrot', seed: 6, sell: 17, days: 4, fav: 2, sprout: '#a5d84f', leaf: '#4d8f2f', fruit: '#ff8c1a', shape: 'carrot' },
  { id: 'moonmelon', name: 'Moonmelon', seed: 10, sell: 34, days: 6, fav: 3, sprout: '#9fd8c9', leaf: '#3f7d6b', fruit: '#c9f24b', shape: 'melon' },
];
export const START_COINS = 40;
export const RAIN_CHANCE = 0.25;
export const WATER_DRAIN = 0.35;
export const TOOLS = { seed: 'seed', water: 'water', harvest: 'harvest', shovel: 'shovel' };
// Clickable panel geometry, shared by input and render so a button drawn is a button hit.
export const PANEL = { x: 16, w: 258 };
export const SEED_ROW = { y: 150, h: 80, gap: 6 };
export const TOOL_ROW = { y: 516, h: 42, gap: 6 };
export const END_DAY = { x: 16, y: 716, w: 258, h: 56 };
export const CALENDAR = { x: 290, y: 76, w: 974, h: 44 };
