// Everything the team still has to decide, and every number worth tuning, is in this file.
(function (root) {
  const CONFIG = {
    // ---- The team's open choices: placeholders, change them here ----
    NAME: { pt: 'Corre, Corvo!', en: 'Corre, Corvo!' },   // or 'Vem aí o corvo!'
    RUNNER: { shirt: '#E4472B', shorts: '#23456B', skin: '#7A4A2E', hair: '#1E1512' }, // a made-up person, nobody real
    DOOR: 'home',                                         // 'home', 'cafe' or 'friend'
    FIRST_LANGUAGE: 'auto',                               // 'auto' follows the browser; or 'pt' / 'en'

    // ---- The beach (units; a person is about 58 tall) ----
    LENGTH: 5600, TOP: 236, BOTTOM: 508, START_X: 170, DOOR_X: 5480, DOOR_Y: 330,
    BINS: [[900, 250], [1900, 250], [2900, 250], [3900, 250], [4850, 250]],
    BOATS: [[1390, 400], [2420, 455], [3370, 370], [4400, 440]],

    // ---- Rubbish ----
    LITTER: 72,          // on the first afternoon, a third of each kind
    LITTER_MAX: 84,
    OVERNIGHT: 0.15,     // rubbish draws rubbish: this share of what is left is added overnight
    BIN_HOLDS: 6,        // the city empties the bins every night
    SACK_HOLDS: 6,

    // ---- You ----
    SPEED: 172, SLOW: [1, 0.68, 0.46], SACK_WEIGHT: 0.02,
    DASH: 2.3, DASH_TIME: 0.26, DASH_WAIT: 1.5, SHAKES: 7,

    // ---- Crows ----
    CROWS_MIN: 3, CROWS_DIRT: 14,       // crows = MIN + DIRT * (rubbish left / LITTER)
    BIN_SCARES: 3,                      // crows sent away by a full bin
    GAP_SLOW: 4.2, GAP_FAST: 0.9,       // seconds between attacks: few crows, many crows
    FIRST_DAY: 1.35,                    // the first afternoon is this much gentler
    STALK: 1.5, STALK_SPEED: 270, DIVE: 0.62, LEAD: 0.92, HIT: 27,

    // ---- The clock: one run is an hour of the afternoon ----
    HOUR: 180                           // real seconds from 16:00 to 17:00
  };
  root.CONFIG = CONFIG;
  if (typeof module !== 'undefined') module.exports = CONFIG;
})(typeof window !== 'undefined' ? window : globalThis);
