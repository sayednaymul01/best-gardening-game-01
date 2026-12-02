// Petal Patch — configuration: crops, seasons, prices and pacing.
// Everything in the game reads its numbers from here, so a season can be
// rebalanced by editing this one file.

export const COLS = 6; // soil beds across
export const ROWS = 4; // soil beds down
export const PLOTS = COLS * ROWS;

export const DAY_MS = 24000; // one in-game day, real milliseconds
export const DAYS_PER_SEASON = 8;
export const SEASONS = [
  { id: 'spring', name: 'Spring', sky: '#aee3ff', hill: '#8ed081', grass: '#79c76a', accent: '#ff9ec6' },
  { id: 'summer', name: 'Summer', sky: '#8fd8ff', hill: '#7cc464', grass: '#63b653', accent: '#ffd94d' },
  { id: 'autumn', name: 'Autumn', sky: '#ffc98a', hill: '#d9a05a', grass: '#b5a04e', accent: '#ff8c42' },
  { id: 'winter', name: 'Winter', sky: '#cfd9e8', hill: '#e8eef4', grass: '#dfe9ec', accent: '#9ec9ff' },
];
export const TOTAL_DAYS = DAYS_PER_SEASON * SEASONS.length;

// Growth is measured in points. A watered day gives a full point (times the
// season bonus when the crop is in its favourite season); a dry day gives a
// quarter point. Stage thresholds turn points into the five visible stages:
// 0 seed, 1 sprout, 2 young plant, 3 flowering, 4 ripe.
export const STAGE_NAMES = ['Seed', 'Sprout', 'Young', 'Flowering', 'Ripe'];
export const DRY_GROWTH = 0.25;
export const SEASON_BONUS = 1.5;
export const WITHER_DAYS = 3; // dry days in a row before a crop wilts

export const CROPS = [
  {
    id: 'moonbean', name: 'Moonbean', seedPrice: 3, sellPrice: 8, ripePoints: 3,
    season: 'spring', pod: '#8a6cff', podDark: '#6a4fe0', leaf: '#4fae4f',
    blurb: 'Fast little beans that love spring rain.',
  },
  {
    id: 'starroot', name: 'Starroot', seedPrice: 4, sellPrice: 11, ripePoints: 4,
    season: 'winter', pod: '#ff9f2e', podDark: '#e07f14', leaf: '#3f9e57',
    blurb: 'A star-shaped root that sweetens in the cold.',
  },
  {
    id: 'sunmelon', name: 'Sunmelon', seedPrice: 8, sellPrice: 24, ripePoints: 6,
    season: 'summer', pod: '#ffd23e', podDark: '#e8ae1c', leaf: '#3da33d',
    blurb: 'A heavy golden melon. Slow, but worth the wait.',
  },
  {
    id: 'emberpepper', name: 'Ember Pepper', seedPrice: 6, sellPrice: 17, ripePoints: 5,
    season: 'summer', pod: '#ff5a3c', podDark: '#d63c22', leaf: '#49a047',
    blurb: 'Peppers with a warm kick, ripe at midsummer.',
  },
  {
    id: 'cloudberry', name: 'Cloudberry', seedPrice: 7, sellPrice: 20, ripePoints: 5,
    season: 'autumn', pod: '#bfe3ff', podDark: '#84b6e8', leaf: '#5da24a',
    blurb: 'Pale berries that blush in the autumn chill.',
  },
];

export const START_COINS = 30;
export const START_SEEDS = { moonbean: 4, starroot: 3, sunmelon: 1, emberpepper: 2, cloudberry: 2 };

// Weather for a new day is drawn from the seeded stream: mostly sunny, some
// cloudy, a little rain. Rain waters every bed for free.
export const WEATHERS = [
  { id: 'sunny', name: 'Sunny', icon: '☀', weight: 55 },
  { id: 'cloudy', name: 'Cloudy', icon: '☁', weight: 30 },
  { id: 'rain', name: 'Rain', icon: '🌧', weight: 15 },
];

export const GRADES = [
  { min: 400, title: 'Bloom Master', line: 'The whole valley talks about your garden.' },
  { min: 260, title: 'Petal Keeper', line: 'A garden to be proud of, row after row.' },
  { min: 150, title: 'Sprout Tender', line: 'Green thumbs are clearly growing on you.' },
  { min: 0, title: 'Seedling', line: 'Every master gardener starts with one seed.' },
];
