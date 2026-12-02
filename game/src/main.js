// Petal Patch — the boot and the wiring: canvas loop, the day timer, the
// HUD (calendar, inventories, orders, log), tool and seed selection, the
// title and year's-end overlays, and the screenshot scenes.

import { CROPS, DAY_MS, DAYS_PER_SEASON, GRADES, TOTAL_DAYS, WEATHERS } from './config.js';
import { makeRng } from './random.js';
import { createState, seasonOf, say } from './state.js';
import { applyTool, buySeed, cropById, fulfillOrder, scoreOf, sellAll, advanceDay } from './garden.js';
import { burst, createView, drawScene, spawnPour } from './render.js';
import { canvasPoint, plotAt, TOOL_KEYS } from './input.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? 7) || 7;
const shotName = params.get('shot');

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const audio = createAudio();
const state = createState(makeRng(seed));
const view = createView();

let started = shotName !== null && shotName !== 'cover';
let shotMode = null;
if (shotName) {
  shotMode = stageShot(state, shotName);
  if (shotMode === 'play' && state.pourPlot != null) {
    state.plots[state.pourPlot].watered = true;
    spawnPour(view, state.pourPlot);
    spawnPour(view, state.pourPlot);
  }
}

const $ = (id) => document.getElementById(id);

// ---- HUD construction (rows are built once, counts refreshed on sync) ----
const seedRows = {};
{
  const wrap = $('seeds');
  for (const crop of CROPS) {
    const row = document.createElement('div');
    row.className = 'seed-row';
    row.innerHTML = `<span class="dot" style="background:${crop.pod}"></span><span class="name">${crop.name}</span><span class="count"></span>`;
    const buy = document.createElement('button');
    buy.textContent = `+2 · ${crop.seedPrice}🪙`;
    buy.title = crop.blurb;
    buy.addEventListener('click', () => { audio.unlock(); const ev = buySeed(state, crop.id); if (ev) audio.play(ev); sync(); });
    row.appendChild(buy);
    wrap.appendChild(row);
    seedRows[crop.id] = row.querySelector('.count');
  }
}
const harvestRows = {};
{
  const wrap = $('harvest-list');
  for (const crop of CROPS) {
    const row = document.createElement('div');
    row.className = 'harvest-row';
    row.innerHTML = `<span class="dot" style="background:${crop.pod}"></span><span class="name">${crop.name}</span><span class="count"></span>`;
    wrap.appendChild(row);
    harvestRows[crop.id] = row.querySelector('.count');
  }
}
const chipEls = {};
{
  const wrap = $('seed-picker');
  for (const crop of CROPS) {
    const chip = document.createElement('button');
    chip.className = 'seed-chip';
    chip.innerHTML = `<span class="dot" style="background:${crop.pod}"></span>${crop.name}<span class="n"></span>`;
    chip.addEventListener('click', () => { state.seedId = crop.id; audio.play('click'); sync(); });
    wrap.appendChild(chip);
    chipEls[crop.id] = chip;
  }
}

function sync() {
  const season = seasonOf(state.day);
  $('cal-season').textContent = state.over ? 'Year’s End' : season.name;
  const w = WEATHERS.find((x) => x.id === state.weather);
  $('cal-weather').textContent = `${w.icon} ${w.name}`;
  $('cal-day').textContent = `Day ${Math.min(state.day, TOTAL_DAYS)} of ${TOTAL_DAYS}`;
  $('cal-days-left').textContent = state.over ? 'the year is done' : `${season.name} day ${season.dayInSeason} of ${DAYS_PER_SEASON}`;
  const pips = $('cal-pips');
  pips.innerHTML = '';
  for (let i = 1; i <= DAYS_PER_SEASON; i++) {
    const pip = document.createElement('div');
    pip.className = 'pip' + (i < season.dayInSeason ? ' done' : i === season.dayInSeason ? ' now' : '');
    pips.appendChild(pip);
  }
  $('coins').textContent = state.coins;
  for (const crop of CROPS) {
    seedRows[crop.id].textContent = `×${state.seeds[crop.id]}`;
    harvestRows[crop.id].textContent = `×${state.harvest[crop.id]}`;
    chipEls[crop.id].classList.toggle('active', state.seedId === crop.id);
    chipEls[crop.id].querySelector('.n').textContent = `×${state.seeds[crop.id]}`;
  }
  document.querySelectorAll('.tool-btn').forEach((b) => b.classList.toggle('active', b.dataset.tool === state.tool));
  $('seed-picker').classList.toggle('show', state.tool === 'plant');
  const orders = $('orders');
  orders.innerHTML = '';
  state.orders.forEach((order, slot) => {
    const crop = cropById(order.cropId);
    const have = state.harvest[order.cropId];
    const row = document.createElement('div');
    row.className = 'order-row' + (have >= order.count ? ' met' : '');
    row.innerHTML = `<span class="name">${order.count} × ${crop.name} <span style="opacity:.65">(${have} in basket)</span></span><span class="reward">${order.reward}🪙</span>`;
    const btn = document.createElement('button');
    btn.textContent = 'Deliver';
    btn.addEventListener('click', () => { audio.unlock(); const ev = fulfillOrder(state, slot); if (ev) audio.play(ev); sync(); });
    row.appendChild(btn);
    orders.appendChild(row);
  });
  $('log').innerHTML = state.log.map((line) => `<div>${line}</div>`).join('');
}

// ---- overlays ----
function showEnd() {
  const score = scoreOf(state);
  const grade = GRADES.find((g) => score >= g.min);
  $('end-title').textContent = grade.title;
  $('end-line').textContent = grade.line;
  $('end-stats').innerHTML =
    `<div class="stat"><b>${score}</b><span>SCORE</span></div>` +
    `<div class="stat"><b>${state.earned}🪙</b><span>EARNED</span></div>` +
    `<div class="stat"><b>${state.harvestedCount}</b><span>HARVESTED</span></div>` +
    `<div class="stat"><b>${state.ordersDone}</b><span>ORDERS</span></div>`;
  $('end-overlay').classList.remove('hidden');
}
if (shotMode === 'end') showEnd();
if (started) $('title-overlay').classList.add('hidden');

$('start-btn').addEventListener('click', () => {
  audio.unlock();
  started = true;
  $('title-overlay').classList.add('hidden');
});
$('again-btn').addEventListener('click', () => location.reload());
$('sell-btn').addEventListener('click', () => { audio.unlock(); const ev = sellAll(state); if (ev) audio.play(ev); sync(); });
$('nextday-btn').addEventListener('click', () => { audio.unlock(); endDay(); });
$('mute-btn').addEventListener('click', (e) => {
  audio.unlock();
  e.target.textContent = audio.toggleMute() ? '🔇 Sound off' : '🔊 Sound on';
});
document.querySelectorAll('.tool-btn').forEach((b) =>
  b.addEventListener('click', () => { state.tool = b.dataset.tool; audio.play('click'); sync(); }),
);

// ---- canvas interaction ----
canvas.addEventListener('mousemove', (e) => {
  const p = canvasPoint(canvas, e);
  state.selected = plotAt(p.x, p.y);
});
canvas.addEventListener('mouseleave', () => { state.selected = -1; });
canvas.addEventListener('click', (e) => {
  audio.unlock();
  if (!started || state.over) return;
  const p = canvasPoint(canvas, e);
  const idx = plotAt(p.x, p.y);
  if (idx < 0) return;
  const cropBefore = state.plots[idx].crop;
  const ev = applyTool(state, idx);
  if (!ev) return;
  audio.play(ev);
  if (ev === 'water') spawnPour(view, idx);
  if (ev === 'harvest' && cropBefore) burst(view, idx, cropById(cropBefore).pod);
  if (ev === 'plant') burst(view, idx, '#bfe3a0');
  sync();
});
window.addEventListener('keydown', (e) => {
  if (TOOL_KEYS[e.key]) { state.tool = TOOL_KEYS[e.key]; sync(); }
  else if (e.key === 'n' || e.key === 'N') endDay();
  else if (e.key === 'm' || e.key === 'M') $('mute-btn').click();
});

function endDay() {
  if (!started || state.over) return;
  dayClock = 0;
  advanceDay(state);
  audio.play('day');
  if (state.over) showEnd();
  sync();
}

// ---- the loop: draw always, grow the day clock while playing ----
let last = performance.now();
let dayClock = 0;
function frame(now) {
  const dt = Math.min(100, now - last);
  last = now;
  if (started && !state.over && !shotMode) {
    dayClock += dt;
    $('dayfill').style.width = `${Math.min(100, (dayClock / DAY_MS) * 100)}%`;
    if (dayClock >= DAY_MS) endDay();
  }
  drawScene(ctx, state, view, now);
  requestAnimationFrame(frame);
}
sync();
requestAnimationFrame(frame);
