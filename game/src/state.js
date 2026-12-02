// Petal Patch — game state: the field, the inventories, the calendar and
// the order board. Pure data plus small constructors; garden.js holds the
// rules that change it.

import { COLS, ROWS, PLOTS, CROPS, START_COINS, START_SEEDS, SEASONS, DAYS_PER_SEASON } from './config.js';

export function emptyPlot() {
  return {
    crop: null, // crop id while something grows here
    points: 0, // growth points toward ripe
    watered: false, // soil is wet for the coming growth step
    dryDays: 0, // consecutive days without water
    wilted: false, // gave up: clear it and start again
    weed: false, // a weed is choking this bed
    justWatered: 0, // timestamp-ish counter for the pour animation
  };
}

export function newOrder(rng, day) {
  // An order asks for a few ripe crops of one kind and pays above the
  // market price. Later in the year the asks (and the pay) grow a little.
  const crop = rng.pick(CROPS);
  const count = rng.int(2, 3) + (day > 16 ? 1 : 0);
  const reward = Math.round(count * crop.sellPrice * 1.6);
  return { cropId: crop.id, count, reward, fresh: true };
}

export function createState(rng) {
  const plots = [];
  for (let i = 0; i < PLOTS; i++) plots.push(emptyPlot());
  const seeds = {};
  const harvest = {};
  for (const crop of CROPS) {
    seeds[crop.id] = START_SEEDS[crop.id] ?? 0;
    harvest[crop.id] = 0;
  }
  return {
    rng,
    plots,
    seeds, // seed inventory: crop id -> packets in the tin
    harvest, // harvest inventory: crop id -> produce in the basket
    coins: START_COINS,
    earned: 0, // lifetime coins earned (the year's score base)
    harvestedCount: 0,
    ordersDone: 0,
    day: 1, // 1..TOTAL_DAYS
    weather: 'sunny',
    tool: 'plant', // plant | water | harvest | clear
    seedId: 'moonbean', // selected seed for the plant tool
    over: false,
    orders: [newOrder(rng, 1), newOrder(rng, 1)],
    log: ['Spring arrives. The beds are ready when you are.'],
    selected: -1, // plot index under the pointer, for the highlight
  };
}

export function seasonOf(day) {
  const idx = Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
  return { ...SEASONS[idx], index: idx, dayInSeason: ((day - 1) % DAYS_PER_SEASON) + 1 };
}

export function plotIndex(col, row) {
  return row * COLS + col;
}

export function stageOf(plot) {
  if (!plot.crop) return -1;
  const crop = CROPS.find((c) => c.id === plot.crop);
  const frac = plot.points / crop.ripePoints;
  if (frac >= 1) return 4;
  if (frac >= 0.72) return 3;
  if (frac >= 0.45) return 2;
  if (frac >= 0.2) return 1;
  return 0;
}

export function say(state, line) {
  state.log.unshift(line);
  state.log = state.log.slice(0, 4);
}
