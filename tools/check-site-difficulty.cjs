'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..', 'js');

function load(files, site) {
  const sandbox = {
    warnings: [],
    console: { warn(message) { sandbox.warnings.push(String(message)); } }
  };
  sandbox.window = sandbox;
  sandbox.NEON = {};
  if (arguments.length > 1) sandbox.NEON_SITE_DIFFICULTY = site;
  vm.createContext(sandbox);
  for (const file of files) {
    vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), sandbox, { filename: 'js/' + file });
  }
  return sandbox;
}

function close(actual, expected, label) {
  assert.ok(Math.abs(actual - expected) < 1e-9, label + ': ' + actual + ' vs ' + expected);
}

function fields(skill) {
  return {
    name: skill.name,
    count: skill.count,
    health: skill.health,
    damage: skill.damage,
    movement: skill.movement,
    waveGap: skill.waveGap,
    frequency: skill.frequency,
    strength: skill.strength,
    ramp: { ...skill.ramp }
  };
}

const plain = load(['util.js', 'difficulty.js']);
const shipped = load(['util.js', 'site-difficulty.js', 'difficulty.js', 'content.js']);
const N = shipped.NEON;
assert.deepEqual(plain.warnings, []);
assert.deepEqual(shipped.warnings, []);
assert.equal(N.SPAWN_TUNING.fullIntensitySector, 10);
for (const id of ['easy', 'medium', 'hard', 'hardcore']) {
  assert.deepEqual(fields(shipped.NEON.SKILLS[id]), fields(plain.NEON.SKILLS[id]), id);
  assert.equal(N.skillUsesBaseline(id), true, id);
}
assert.equal(N.SKILLS.easy.frequency, 0.8);
assert.equal(N.SKILLS.hard.frequency, 1.2);
assert.equal(N.SKILLS.hard.strength, N.SKILLS.hard.damage);
assert.deepEqual(Object.keys(N.SKILLS), ['easy', 'medium', 'hard', 'hardcore']);
assert.equal(N.skillOf('nightmare'), N.SKILLS.medium);

for (const sector of [1, 10, 11, 20]) {
  close(N.difficulty.sectorSteps(sector, 'medium'), sector - 1, 'steps ' + sector);
  close(N.difficulty.sectorIndex(sector, 'medium'), sector, 'index ' + sector);
  const progress = (sector - 1) / 9;
  close(N.difficulty.spawnProgress(sector, 'medium'), Math.min(1, Math.max(0, progress)), 'progress ' + sector);
}
close(N.difficulty.timeFraction(0, 420, 'medium'), 0, 'time 0');
close(N.difficulty.timeFraction(210, 420, 'medium'), 0.5, 'time mid');
close(N.difficulty.timeFraction(420, 420, 'medium'), 1, 'time end');

const mid = 4 / 9;
const elliptical = (1 - Math.sqrt(1 - mid * mid)) * 9;
const asymptote = 3;
const asymptotic = ((1 - Math.exp(-asymptote * mid)) / (1 - Math.exp(-asymptote))) * 9;
const smooth = mid * mid * (3 - 2 * mid) * 9;
const curved = load(['util.js', 'difficulty.js'], {
  ramp: { shape: 'linear', sectorsToFull: 16, rate: 0.5, timeWeight: 0 },
  presets: {
    easy: {
      enemies: 2, health: 0.5, damage: 3, speed: 0.5, waveGap: 2,
      ramp: { shape: 'elliptical', sectorsToFull: 10, rate: 1 }
    },
    hard: { ramp: { shape: 'asymptotic', sectorsToFull: 10, rate: 1 } },
    hardcore: { ramp: { shape: 'smooth', sectorsToFull: 10, rate: 1 } },
    nightmare: { enemies: 8 }
  }
});
const curvedSkills = curved.NEON.SKILLS;
assert.equal(curved.warnings.length, 0);
assert.equal(curvedSkills.nightmare, undefined);
assert.equal(curvedSkills.easy.count, 2);
assert.equal(curvedSkills.easy.health, 0.5);
assert.equal(curvedSkills.easy.damage, 3);
assert.equal(curvedSkills.easy.movement, 0.5);
assert.equal(curvedSkills.easy.waveGap, 2);
assert.equal(curvedSkills.easy.frequency, 0.5);
assert.equal(curved.NEON.skillUsesBaseline('easy'), false);
assert.equal(curved.NEON.skillUsesBaseline('medium'), false);
close(curved.NEON.difficulty.sectorSteps(5, 'easy'), elliptical, 'elliptical');
close(curved.NEON.difficulty.sectorSteps(10, 'easy'), 9, 'elliptical end');
close(curved.NEON.difficulty.sectorSteps(20, 'easy'), 9, 'elliptical plateau');
assert.ok(curved.NEON.difficulty.sectorSteps(5, 'easy') < 4);
close(curved.NEON.difficulty.sectorSteps(5, 'hard'), asymptotic, 'asymptotic');
assert.ok(curved.NEON.difficulty.sectorSteps(5, 'hard') > 4);
close(curved.NEON.difficulty.sectorSteps(10, 'hard'), 9, 'asymptotic end');
close(curved.NEON.difficulty.sectorSteps(5, 'hardcore'), smooth, 'smooth');
close(curved.NEON.difficulty.sectorSteps(10, 'medium'), 4.5, 'half rate');
close(curved.NEON.difficulty.spawnProgress(10, 'medium'), (9 / 15) * 0.5, 'later horizon');
close(curved.NEON.difficulty.timeFraction(420, 420, 'medium'), 0, 'no time growth');
close(curved.NEON.difficulty.timeFraction(420, 420, 'easy'), 0, 'easy inherits zero time weight');
assert.match(curved.NEON.skillSummary('hardcore'), /ONE LIFE/);
assert.match(curved.NEON.skillSummary('easy'), /ENEMIES x2/);
assert.match(curved.NEON.skillSummary('easy'), /RAMP ELLIPTICAL/);

const broken = load(['util.js', 'difficulty.js'], {
  ramp: { shape: 'zigzag', rate: 40, sectorsToFull: 1 },
  presets: { medium: { health: 99, waveGap: 0, enemies: 'many', name: '' } }
});
assert.ok(broken.warnings.length > 0);
assert.match(broken.warnings.join('\n'), /medium health/);
assert.match(broken.warnings.join('\n'), /site shape/);
assert.equal(broken.NEON.skillUsesBaseline('medium'), true);
assert.equal(broken.NEON.skillUsesBaseline('easy'), true);
close(broken.NEON.difficulty.sectorSteps(20, 'medium'), 19, 'invalid config keeps linear growth');
assert.equal(broken.NEON.SKILLS.medium.health, 1);
assert.equal(broken.NEON.SKILLS.medium.waveGap, 1);
assert.equal(broken.NEON.SKILLS.medium.name, 'MEDIUM');

const absent = load(['util.js', 'difficulty.js'], null);
assert.match(absent.warnings.join('\n'), /site difficulty/);
assert.equal(absent.NEON.skillUsesBaseline('medium'), true);
