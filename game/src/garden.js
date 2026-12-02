// Petal Patch — the rules of the garden: what each tool does to a bed, the
// market stall, the order board, and everything that happens overnight
// when a day turns.

import { CROPS, DRY_GROWTH, SEASON_BONUS, WITHER_DAYS, WEATHERS, TOTAL_DAYS } from './config.js';
import { emptyPlot, newOrder, say, seasonOf, stageOf } from './state.js';
import { pickWeighted } from './random.js';

export const cropById = (id) => CROPS.find((c) => c.id === id);

// Returns an event name for the sound layer ('plant', 'water', ...) or null
// when the click did nothing.
export function applyTool(state, idx) {
  const plot = state.plots[idx];
  if (state.over) return null;
  if (state.tool === 'plant') {
    if (plot.crop || plot.weed) return null;
    if (state.seeds[state.seedId] <= 0) {
      say(state, `No ${cropById(state.seedId).name} seeds left — buy more at the stall.`);
      return 'error';
    }
    state.seeds[state.seedId] -= 1;
    plot.crop = state.seedId;
    plot.points = 0;
    plot.dryDays = 0;
    plot.wilted = false;
    say(state, `Planted ${cropById(state.seedId).name}. It dreams of rain.`);
    return 'plant';
  }
  if (state.tool === 'water') {
    if (plot.weed) return null;
    if (plot.watered) return null;
    plot.watered = true;
    plot.dryDays = 0;
    plot.justWatered = 1;
    return 'water';
  }
  if (state.tool === 'harvest') {
    if (!plot.crop || plot.wilted || stageOf(plot) !== 4) return null;
    state.harvest[plot.crop] += 1;
    state.harvestedCount += 1;
    say(state, `Harvested a ${cropById(plot.crop).name}. Into the basket!`);
    state.plots[idx] = emptyPlot();
    return 'harvest';
  }
  if (state.tool === 'clear') {
    if (!plot.crop && !plot.weed) return null;
    state.plots[idx] = emptyPlot();
    return 'clear';
  }
  return null;
}

export function buySeed(state, cropId) {
  const crop = cropById(cropId);
  if (state.coins < crop.seedPrice) {
    say(state, `Not enough coins for ${crop.name} seeds.`);
    return 'error';
  }
  state.coins -= crop.seedPrice;
  state.seeds[cropId] += 2;
  say(state, `Bought 2 ${crop.name} seed packets.`);
  return 'coin';
}

export function sellAll(state) {
  let total = 0;
  for (const crop of CROPS) {
    total += state.harvest[crop.id] * crop.sellPrice;
    state.harvest[crop.id] = 0;
  }
  if (total <= 0) {
    say(state, 'The basket is empty — nothing to sell yet.');
    return 'error';
  }
  state.coins += total;
  state.earned += total;
  say(state, `Sold the basket at the stall for ${total} coins.`);
  return 'coin';
}

export function fulfillOrder(state, slot) {
  const order = state.orders[slot];
  if (!order) return null;
  if (state.harvest[order.cropId] < order.count) {
    say(state, `The order wants ${order.count} ${cropById(order.cropId).name} — the basket has ${state.harvest[order.cropId]}.`);
    return 'error';
  }
  state.harvest[order.cropId] -= order.count;
  state.coins += order.reward;
  state.earned += order.reward;
  state.ordersDone += 1;
  say(state, `Order delivered: ${order.count} ${cropById(order.cropId).name} for ${order.reward} coins!`);
  state.orders[slot] = newOrder(state.rng, state.day);
  return 'order';
}

// Overnight: crops grow (faster when watered and in their favourite
// season), dry beds suffer, weeds creep in, the weather turns, and a new
// calendar day begins. Returns the list of overnight events for the log.
export function advanceDay(state) {
  if (state.over) return;
  const season = seasonOf(state.day);
  if (state.weather === 'rain') {
    for (const plot of state.plots) if (plot.crop && !plot.weed) plot.watered = true;
  }
  for (const plot of state.plots) {
    if (!plot.crop) {
      if (!plot.weed && state.rng.chance(0.05)) plot.weed = true;
      continue;
    }
    if (plot.weed) continue; // a choked bed grows nothing until cleared
    const crop = cropById(plot.crop);
    let gain = plot.watered ? 1 : DRY_GROWTH;
    if (crop.season === season.id) gain *= SEASON_BONUS;
    const before = stageOf(plot);
    plot.points = Math.min(crop.ripePoints, plot.points + gain);
    if (stageOf(plot) === 4 && before !== 4) say(state, `A ${crop.name} is ripe and shining!`);
    if (plot.watered) {
      plot.watered = false;
      plot.dryDays = 0;
    } else {
      plot.dryDays += 1;
      if (plot.dryDays >= WITHER_DAYS && stageOf(plot) < 4) {
        plot.wilted = true;
        plot.crop = plot.crop; // stays visible, brown and sad, until cleared
        say(state, `A ${crop.name} wilted from thirst. Clear the bed to replant.`);
        plot.points = 0;
      }
    }
  }
  state.day += 1;
  if (state.day > TOTAL_DAYS) {
    state.over = true;
    return;
  }
  const w = pickWeighted(state.rng, WEATHERS);
  state.weather = w.id;
  const now = seasonOf(state.day);
  if (now.id !== season.id) say(state, `${now.name} is here. The garden changes its coat.`);
  if (w.id === 'rain') say(state, 'Rain today — every bed drinks for free.');
  for (const order of state.orders) order.fresh = false;
}

export function scoreOf(state) {
  return state.earned + state.ordersDone * 15 + state.harvestedCount * 2;
}
