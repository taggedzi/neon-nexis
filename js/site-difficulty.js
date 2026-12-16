/* NEON NEXUS — site difficulty numbers.
   Edit this file, then publish the site. There is no separate compile step.
   Instructions and the effect of each value: docs/site-difficulty.md
   The four keys below are fixed. Saves and co-op identify a run by those keys.
   Medium, with the ramp below, matches the combat the game ships with. */
window.NEON_SITE_DIFFICULTY = {
  ramp: {
    shape: 'linear',
    sectorsToFull: 10,
    rate: 1,
    timeWeight: 1,
    asymptote: 3
  },
  presets: {
    easy: { name: 'EASY', enemies: 0.75, health: 0.8, damage: 0.8, speed: 0.9, waveGap: 1.25 },
    medium: { name: 'MEDIUM', enemies: 1, health: 1, damage: 1, speed: 1, waveGap: 1 },
    hard: { name: 'HARD', enemies: 1.25, health: 1.25, damage: 1.25, speed: 1.1, waveGap: 1 / 1.2 },
    hardcore: { name: 'HARDCORE', enemies: 1.25, health: 1.25, damage: 1.25, speed: 1.1, waveGap: 1 / 1.2 }
  }
};
