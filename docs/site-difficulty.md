# Site difficulty

Players still choose Easy, Medium, Hard, or Hardcore before a run. The numbers
behind those four choices live in one file:

`js/site-difficulty.js`

Edit that file, then publish the site the way you already publish NEON NEXUS.
The game is static files. Publishing copies this file to the server. There is
no separate compile step, and there is no admin screen inside the game.

Everyone who plays that published copy gets the same numbers. In co-op, the
host's published copy controls the fight. Hardcore is still one life: death
removes that run's checkpoint and does not offer a restore. This file does not
turn that rule off.

## What to edit

Open `js/site-difficulty.js`. Each preset has these numbers:

| Field | What it changes | `1` means |
| --- | --- | --- |
| `enemies` | How many enemies spawn: the opening group, routine waves, surges, and the population cap | The current count |
| `health` | Enemy hit points and shields | The current health |
| `damage` | Contact damage, enemy shots, enemy explosions, and anchor shots | The current damage |
| `speed` | How fast enemies move. Their shots keep the current shot speed | The current move speed |
| `waveGap` | Time between routine waves | The current gap. `2` waits twice as long. `0.5` waits half as long |

Counts round to a whole enemy, and a wave still spawns at least one. The
graphics quality caps stay in place, so a larger `enemies` value cannot raise
the low, medium, or high population ceiling. Required wardens and bosses still
appear on their current schedules.

The `ramp` block is shared by every preset that does not set its own `ramp`.

| Field | What it changes | Shipped value |
| --- | --- | --- |
| `shape` | The path from the start of a run toward full intensity | `linear` |
| `sectorsToFull` | The sector where spawn pressure reaches today's sector-10 pattern | `10` |
| `rate` | How fast that path is traveled. `0.5` is half speed. `2` is twice as fast | `1` |
| `timeWeight` | How much enemies strengthen during one sector. A sector lasts 420 seconds. `0` removes that within-sector growth | `1` |
| `asymptote` | How sharply the `asymptotic` shape flattens. Used only by that shape | `3` |

`shape` is one of:

- `linear` keeps a steady climb. This is the game as it ships. Stats keep
  climbing after `sectorsToFull`. Lower `rate` to make that climb slower.
- `elliptical` stays easier at first, then catches up as it reaches
  `sectorsToFull`. After that sector, this curve stops getting harder.
- `asymptotic` gets harder quickly, then flattens as it approaches
  `sectorsToFull`. After that sector, it also stops getting harder.
- `smooth` is slow at both ends and faster in the middle. It also stops at
  `sectorsToFull`.

A preset can override the shared ramp. The other fields are inherited from the
shared block:

```js
easy: {
  name: 'EASY',
  enemies: 0.75,
  health: 0.8,
  damage: 0.8,
  speed: 0.9,
  waveGap: 1.25,
  ramp: { shape: 'elliptical', sectorsToFull: 16, rate: 0.7 }
}
```

The keys `easy`, `medium`, `hard`, and `hardcore` must stay. Saves and co-op
identify the choice by those keys. `name` is the button label, up to 24
characters.

## If the current game gets hard too quickly

The shipped file does not change today's combat. To slow the climb for every
choice, replace the shared `ramp` with:

```js
ramp: {
  shape: 'elliptical',
  sectorsToFull: 16,
  rate: 0.6,
  timeWeight: 0.6,
  asymptote: 3
}
```

That keeps early sectors milder, reaches today's late spawn pressure around
sector 16, and cuts within-sector growth. Publish that file, play one Easy run
and one Medium run, and adjust one number at a time.

## Allowed values

A value outside these ranges is ignored. The game keeps the shipped value for
that field and writes a warning in the browser console.

| Field | Allowed range |
| --- | --- |
| `enemies`, `health`, `damage`, `speed` | `0.05` through `8` |
| `waveGap` | `0.05` through `8` |
| `sectorsToFull` | `2` through `200` |
| `rate`, `timeWeight` | `0` through `8` |
| `asymptote` | `0.5` through `12` |
| `shape` | `linear`, `elliptical`, `asymptotic`, `smooth` |

The file is JavaScript. Keep the commas and quotes valid. A syntax error in
this file prevents the game from loading.
