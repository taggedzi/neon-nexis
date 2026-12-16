/* NEON NEXUS — validate site difficulty and map it onto the existing skill ramp.
   Linear rate 1 with sectorsToFull 10 reproduces the previous sector formulas. */
(function () {
  'use strict';

  const N = window.NEON;
  const SHAPES = ['linear', 'elliptical', 'asymptotic', 'smooth'];
  const PRESET_IDS = ['easy', 'medium', 'hard', 'hardcore'];
  const BUILTIN_RAMP = {
    shape: 'linear',
    sectorsToFull: 10,
    rate: 1,
    timeWeight: 1,
    asymptote: 3
  };
  const BUILTIN_PRESETS = {
    easy: { name: 'EASY', enemies: 0.75, health: 0.8, damage: 0.8, speed: 0.9, waveGap: 1.25 },
    medium: { name: 'MEDIUM', enemies: 1, health: 1, damage: 1, speed: 1, waveGap: 1 },
    hard: { name: 'HARD', enemies: 1.25, health: 1.25, damage: 1.25, speed: 1.1, waveGap: 1 / 1.2 },
    hardcore: { name: 'HARDCORE', enemies: 1.25, health: 1.25, damage: 1.25, speed: 1.1, waveGap: 1 / 1.2 }
  };
  const warnings = [];

  function warn(label) {
    warnings.push(label);
  }

  function siteObject() {
    const site = window.NEON_SITE_DIFFICULTY;
    if (site === undefined) return null;
    if (site === null || typeof site !== 'object' || Array.isArray(site)) {
      warn('site difficulty');
      return null;
    }
    return site;
  }

  function finiteOrNull(value) {
    return typeof value === 'number' && Number.isFinite(value) ? value : null;
  }

  function numberIn(value, fallback, min, max, label) {
    if (value == null) return fallback;
    const number = finiteOrNull(value);
    if (number == null || number < min || number > max) {
      warn(label);
      return fallback;
    }
    return number;
  }

  function shapeOf(value, fallback, label) {
    if (value == null) return fallback;
    if (typeof value === 'string' && SHAPES.includes(value)) return value;
    warn(label);
    return fallback;
  }

  function nameOf(value, fallback, label) {
    if (value == null) return fallback;
    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (trimmed.length > 0 && trimmed.length <= 24) return trimmed;
    }
    warn(label);
    return fallback;
  }

  function rampFrom(source, fallback, label) {
    const raw = source && typeof source === 'object' && !Array.isArray(source) ? source : {};
    return Object.freeze({
      shape: shapeOf(raw.shape, fallback.shape, label + ' shape'),
      sectorsToFull: numberIn(raw.sectorsToFull, fallback.sectorsToFull, 2, 200, label + ' sectorsToFull'),
      rate: numberIn(raw.rate, fallback.rate, 0, 8, label + ' rate'),
      timeWeight: numberIn(raw.timeWeight, fallback.timeWeight, 0, 8, label + ' timeWeight'),
      asymptote: numberIn(raw.asymptote, fallback.asymptote, 0.5, 12, label + ' asymptote')
    });
  }

  function presetFrom(id, raw, sharedRamp) {
    const builtin = BUILTIN_PRESETS[id];
    const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : null;
    if (raw != null && !source) warn(id);
    const body = source || {};
    const waveGap = numberIn(body.waveGap, builtin.waveGap, 0.05, 8, id + ' waveGap');
    const damage = numberIn(body.damage, builtin.damage, 0.05, 8, id + ' damage');
    return Object.freeze({
      name: nameOf(body.name, builtin.name, id + ' name'),
      count: numberIn(body.enemies, builtin.enemies, 0.05, 8, id + ' enemies'),
      health: numberIn(body.health, builtin.health, 0.05, 8, id + ' health'),
      damage: damage,
      movement: numberIn(body.speed, builtin.speed, 0.05, 8, id + ' speed'),
      waveGap: waveGap,
      frequency: 1 / waveGap,
      strength: damage,
      ramp: rampFrom(body.ramp, sharedRamp, id)
    });
  }

  const site = siteObject();
  const sharedRamp = rampFrom(site && site.ramp, BUILTIN_RAMP, 'site');
  const sitePresets = site && site.presets && typeof site.presets === 'object' && !Array.isArray(site.presets)
    ? site.presets
    : null;
  if (site && site.presets != null && !sitePresets) warn('presets');

  const skills = {};
  for (const id of PRESET_IDS) {
    skills[id] = presetFrom(id, sitePresets ? sitePresets[id] : null, sharedRamp);
  }
  N.SKILLS = Object.freeze(skills);
  N.skillOf = function skillOf(id) {
    return Object.hasOwn(N.SKILLS, id) ? N.SKILLS[id] : N.SKILLS.medium;
  };
  N.siteDifficultyWarnings = Object.freeze(warnings.slice());

  function sameRamp(ramp) {
    return ramp.shape === BUILTIN_RAMP.shape
      && ramp.sectorsToFull === BUILTIN_RAMP.sectorsToFull
      && ramp.rate === BUILTIN_RAMP.rate
      && ramp.timeWeight === BUILTIN_RAMP.timeWeight
      && ramp.asymptote === BUILTIN_RAMP.asymptote;
  }

  N.skillUsesBaseline = function skillUsesBaseline(id) {
    const skill = N.skillOf(id);
    const builtin = BUILTIN_PRESETS[id] || BUILTIN_PRESETS.medium;
    return skill.count === builtin.enemies
      && skill.health === builtin.health
      && skill.damage === builtin.damage
      && skill.movement === builtin.speed
      && skill.waveGap === builtin.waveGap
      && sameRamp(skill.ramp);
  };

  function formatScale(value) {
    return String(Math.round(value * 1000) / 1000);
  }

  N.skillSummary = function skillSummary(id) {
    const skill = N.skillOf(id);
    const ramp = skill.ramp;
    const life = id === 'hardcore'
      ? 'ONE LIFE. NO RESTORE OR REVIVES. RUN CHECKPOINT LOST ON DEATH. FRESH PILOTS ONLY. '
      : '';
    return life
      + 'ENEMIES x' + formatScale(skill.count)
      + ' // HEALTH x' + formatScale(skill.health)
      + ' // DAMAGE x' + formatScale(skill.damage)
      + ' // SPEED x' + formatScale(skill.movement)
      + ' // WAVE GAP x' + formatScale(skill.waveGap)
      + ' // RAMP ' + ramp.shape.toUpperCase()
      + ' // RATE ' + formatScale(ramp.rate)
      + ' // FULL SECTOR ' + String(ramp.sectorsToFull);
  };

  function rampFor(skillId) {
    const id = skillId == null && N.Game && N.Game.run ? N.Game.run.skill : skillId;
    return N.skillOf(id == null ? 'medium' : id).ramp;
  }

  function unitCurve(shape, amount, asymptote) {
    const u = amount < 0 ? 0 : amount > 1 ? 1 : amount;
    if (shape === 'elliptical') return 1 - Math.sqrt(1 - u * u);
    if (shape === 'asymptotic') {
      return (1 - Math.exp(-asymptote * u)) / (1 - Math.exp(-asymptote));
    }
    if (shape === 'smooth') return u * u * (3 - 2 * u);
    return u;
  }

  function sectorSteps(sector, skillId) {
    const ramp = rampFor(skillId);
    const steps = sector - 1;
    if (ramp.shape === 'linear') return steps * ramp.rate;
    const span = ramp.sectorsToFull - 1;
    return unitCurve(ramp.shape, (steps / span) * ramp.rate, ramp.asymptote) * span;
  }

  function timeFraction(elapsed, duration, skillId) {
    const ramp = rampFor(skillId);
    const fraction = duration > 0 ? elapsed / duration : 0;
    if (ramp.shape === 'linear') return fraction * ramp.rate * ramp.timeWeight;
    return unitCurve(ramp.shape, fraction * ramp.rate, ramp.asymptote) * ramp.timeWeight;
  }

  N.difficulty = Object.freeze({
    shapes: Object.freeze(SHAPES.slice()),
    sectorSteps: sectorSteps,
    timeFraction: timeFraction,
    sectorIndex: function sectorIndex(sector, skillId) {
      return 1 + sectorSteps(sector, skillId);
    },
    spawnProgress: function spawnProgress(sector, skillId) {
      const ramp = rampFor(skillId);
      const span = ramp.sectorsToFull - 1;
      const amount = ((sector - 1) / span) * ramp.rate;
      if (ramp.shape === 'linear') return amount < 0 ? 0 : amount > 1 ? 1 : amount;
      return unitCurve(ramp.shape, amount, ramp.asymptote);
    }
  });

  if (warnings.length) {
    console.warn('NEON site difficulty ignored invalid values: ' + warnings.join(', '));
  }
}());
