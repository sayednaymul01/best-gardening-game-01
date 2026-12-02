// Petal Patch — screenshot scenes. Each function poses the game in a
// real, reachable state: a lush garden behind the title, a mid-season
// watering moment, a ripe autumn field with a full basket, and the
// year's-end summary. main.js applies one when the page is opened with
// ?shot=<name>, then takes the picture from the running game.

import { CROPS } from './config.js';
import { cropById } from './garden.js';

function setPlot(state, idx, cropId, frac, opts = {}) {
  const plot = state.plots[idx];
  if (!cropId) {
    plot.crop = null;
    plot.points = 0;
    plot.weed = !!opts.weed;
    plot.watered = false;
    plot.wilted = false;
    plot.dryDays = 0;
    return;
  }
  const crop = cropById(cropId);
  plot.crop = cropId;
  plot.points = Math.min(crop.ripePoints, crop.ripePoints * frac);
  plot.watered = !!opts.watered;
  plot.weed = !!opts.weed;
  plot.wilted = !!opts.wilted;
  plot.dryDays = opts.wilted ? 3 : 0;
}

function fillInventories(state, seeds, harvest, coins, earned) {
  for (const crop of CROPS) {
    state.seeds[crop.id] = seeds[crop.id] ?? 0;
    state.harvest[crop.id] = harvest[crop.id] ?? 0;
  }
  state.coins = coins;
  state.earned = earned;
}

// A mixed, pretty field used behind the title screen.
function lushField(state) {
  setPlot(state, 0, 'moonbean', 1);
  setPlot(state, 1, 'sunmelon', 0.8);
  setPlot(state, 2, 'cloudberry', 0.5);
  setPlot(state, 3, 'emberpepper', 1);
  setPlot(state, 4, 'starroot', 0.3);
  setPlot(state, 5, 'moonbean', 0.55, { watered: true });
  setPlot(state, 7, 'sunmelon', 1);
  setPlot(state, 8, 'emberpepper', 0.75);
  setPlot(state, 9, 'cloudberry', 1);
  setPlot(state, 10, 'starroot', 0.9);
  setPlot(state, 13, 'moonbean', 0.25);
  setPlot(state, 14, 'sunmelon', 0.6, { watered: true });
  setPlot(state, 15, 'emberpepper', 0.35);
  setPlot(state, 19, 'cloudberry', 0.7);
  setPlot(state, 20, 'starroot', 1);
  setPlot(state, 21, 'moonbean', 0.85);
}

export function stageShot(state, name) {
  if (name === 'cover') {
    state.day = 12; // high summer
    state.weather = 'sunny';
    lushField(state);
    fillInventories(state, { moonbean: 3, starroot: 2, sunmelon: 2, emberpepper: 3, cloudberry: 2 }, { moonbean: 2, sunmelon: 1 }, 46, 60);
    state.tool = 'water';
    return 'cover';
  }
  if (name === 'play') {
    state.day = 13; // summer, day 5
    state.weather = 'sunny';
    // Beds at every stage of growth, side by side — the heart of the game.
    setPlot(state, 0, 'sunmelon', 1);
    setPlot(state, 1, 'emberpepper', 0.78);
    setPlot(state, 2, 'moonbean', 0.5);
    setPlot(state, 3, 'cloudberry', 0.22);
    setPlot(state, 4, 'starroot', 0.05);
    setPlot(state, 5, 'sunmelon', 0.62, { watered: true });
    setPlot(state, 6, 'moonbean', 1, { watered: true });
    setPlot(state, 8, 'emberpepper', 0.3, { watered: true });
    setPlot(state, 9, 'cloudberry', 0.9);
    setPlot(state, 11, 'starroot', 0.68);
    setPlot(state, 12, 'moonbean', 0.12);
    setPlot(state, 14, 'sunmelon', 0.45, { watered: true });
    setPlot(state, 15, 'emberpepper', 1);
    setPlot(state, 16, 'cloudberry', 0.55);
    setPlot(state, 18, null, 0, { weed: true });
    setPlot(state, 20, 'starroot', 0.85, { watered: true });
    setPlot(state, 21, 'moonbean', 0.7);
    fillInventories(state, { moonbean: 2, starroot: 3, sunmelon: 1, emberpepper: 2, cloudberry: 4 }, { moonbean: 3, emberpepper: 1, cloudberry: 2 }, 58, 96);
    state.tool = 'water';
    state.pourPlot = 8; // main.js pours on this bed for the picture
    state.log = ['A Sunmelon is ripe and shining!', 'Rain yesterday — the beds drank deep.'];
    return 'play';
  }
  if (name === 'harvest') {
    state.day = 19; // autumn, day 3
    state.weather = 'cloudy';
    setPlot(state, 0, 'cloudberry', 1);
    setPlot(state, 1, 'cloudberry', 1);
    setPlot(state, 2, 'emberpepper', 1);
    setPlot(state, 3, 'starroot', 0.9);
    setPlot(state, 4, 'sunmelon', 1);
    setPlot(state, 5, 'cloudberry', 0.8);
    setPlot(state, 7, 'moonbean', 1);
    setPlot(state, 8, 'starroot', 1);
    setPlot(state, 9, 'emberpepper', 0.6, { watered: true });
    setPlot(state, 10, 'cloudberry', 1);
    setPlot(state, 13, 'sunmelon', 0.75);
    setPlot(state, 14, 'starroot', 0.4);
    setPlot(state, 15, 'cloudberry', 0.3);
    setPlot(state, 19, 'emberpepper', 1);
    setPlot(state, 20, 'moonbean', 0.55);
    setPlot(state, 21, 'starroot', 1);
    fillInventories(state, { moonbean: 1, starroot: 2, sunmelon: 0, emberpepper: 1, cloudberry: 3 }, { moonbean: 4, starroot: 3, sunmelon: 2, emberpepper: 3, cloudberry: 5 }, 132, 210);
    state.harvestedCount = 21;
    state.ordersDone = 3;
    state.tool = 'harvest';
    state.log = ['Order delivered: 3 Cloudberry for 96 coins!', 'A Cloudberry is ripe and shining!'];
    return 'harvest';
  }
  if (name === 'end') {
    state.day = 32; // the last day of winter
    state.weather = 'sunny';
    lushField(state);
    fillInventories(state, { moonbean: 2, starroot: 2, sunmelon: 1, emberpepper: 1, cloudberry: 2 }, { moonbean: 2, starroot: 1, cloudberry: 1 }, 168, 342);
    state.harvestedCount = 34;
    state.ordersDone = 6;
    state.over = true;
    return 'end';
  }
  return null;
}
