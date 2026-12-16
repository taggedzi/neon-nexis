const { test, expect } = require('@playwright/test');

function fulfill(config) {
  return route => route.fulfill({
    status: 200,
    contentType: 'text/javascript',
    body: 'window.NEON_SITE_DIFFICULTY = ' + JSON.stringify(config) + ';\n'
  });
}

test('081 site difficulty changes ramp, health, damage and wave gap', async ({ page, browser }) => {
  console.log('Site difficulty: ' + browser.browserType().name() + ' ' + browser.version());
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/js/site-difficulty.js', fulfill({
    ramp: { shape: 'linear', sectorsToFull: 10, rate: 1, timeWeight: 1, asymptote: 3 },
    presets: {
      easy: {
        name: 'EASY', enemies: 1, health: 1, damage: 1, speed: 1, waveGap: 1,
        ramp: { shape: 'elliptical' }
      },
      medium: { name: 'MEDIUM', enemies: 1, health: 1, damage: 1, speed: 1, waveGap: 1 },
      hard: {
        name: 'HARD', enemies: 1, health: 1, damage: 1, speed: 1, waveGap: 1,
        ramp: { shape: 'asymptotic' }
      },
      hardcore: { name: 'HARDCORE', enemies: 1, health: 0.5, damage: 2, speed: 1, waveGap: 2 }
    }
  }));
  await page.goto('/');
  await page.locator('#btn-boot').click();
  await page.locator('#btn-new-run').click();
  await page.locator('#ship-skills [data-skill="easy"]').click();
  await expect(page.locator('#ship-skill-note')).toContainText('RAMP ELLIPTICAL');
  await page.locator('#ship-skills [data-skill="hardcore"]').click();
  await expect(page.locator('#ship-skill-note')).toContainText('ONE LIFE');
  await expect(page.locator('#ship-skill-note')).toContainText('HEALTH x0.5');
  await page.locator('#btn-ship-launch').click();
  const result = await page.evaluate(() => {
    const N = window.NEON;
    const G = N.Game;
    G.pauseGame();
    const original = Math.random;
    Math.random = () => 0.5;
    function measure(skill, sector) {
      G.run.skill = skill;
      G.run.level = sector;
      G.level.elapsed = 0;
      G.enemies = [];
      const enemy = G.spawnEnemy(N.ENEMY_BY_ID.dart, G.player.x + 500, G.player.y);
      const bullet = G.spawnEnemyBullet({ damage: 10, speed: 200, life: 1 });
      return {
        hp: enemy.hp,
        speed: enemy.speed,
        contact: enemy.contact,
        bullet: bullet.damage,
        projectileSpeed: bullet.speed,
        interval: G.routineSpawnInterval(0, sector)
      };
    }
    const measured = {
      easy5: measure('easy', 5),
      medium5: measure('medium', 5),
      hard5: measure('hard', 5),
      easy10: measure('easy', 10),
      medium10: measure('medium', 10),
      hard10: measure('hard', 10),
      hardcore1: measure('hardcore', 1),
      medium1: measure('medium', 1)
    };
    Math.random = original;
    return measured;
  });
  const mid = 4 / 9;
  const ellipticalHp = 17 * (1 + (1 - Math.sqrt(1 - mid * mid)) * 9 * 0.18);
  const asymptoticHp = 17 * (1 + ((1 - Math.exp(-3 * mid)) / (1 - Math.exp(-3))) * 9 * 0.18);
  expect(result.easy5.hp).toBeCloseTo(ellipticalHp);
  expect(result.easy5.hp).toBeLessThan(result.medium5.hp);
  expect(result.hard5.hp).toBeCloseTo(asymptoticHp);
  expect(result.hard5.hp).toBeGreaterThan(result.medium5.hp);
  expect(result.easy10.hp).toBeCloseTo(result.medium10.hp);
  expect(result.hard10.hp).toBeCloseTo(result.medium10.hp);
  expect(result.medium10.hp).toBeCloseTo(17 * (1 + 9 * 0.18));
  expect(result.hardcore1.hp).toBeCloseTo(result.medium1.hp * 0.5);
  expect(result.hardcore1.contact).toBeCloseTo(result.medium1.contact * 2);
  expect(result.hardcore1.bullet).toBeCloseTo(20);
  expect(result.medium1.bullet).toBeCloseTo(10);
  expect(result.hardcore1.interval).toBeCloseTo(result.medium1.interval * 2);
  expect(result.medium1.interval).toBeCloseTo(5);
  expect(result.hardcore1.speed).toBeCloseTo(result.medium1.speed);
  expect(result.hardcore1.projectileSpeed).toBe(200);
  expect(errors).toEqual([]);
});

test('081 invalid site difficulty keeps the shipped baseline', async ({ page }) => {
  const errors = [];
  const warnings = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'warning') warnings.push(message.text());
  });
  await page.route('**/js/site-difficulty.js', fulfill({
    ramp: { shape: 'zigzag', rate: 40 },
    presets: { medium: { health: 99, waveGap: 0 } }
  }));
  await page.goto('/');
  await page.locator('#btn-boot').click();
  await page.locator('#btn-new-run').click();
  await expect(page.locator('#ship-skill-note')).toContainText('ORIGINAL COMBAT SETTINGS.');
  await page.locator('#btn-ship-launch').click();
  const hp = await page.evaluate(() => {
    const G = window.NEON.Game;
    G.pauseGame();
    G.run.skill = 'medium';
    G.run.level = 10;
    G.level.elapsed = 0;
    return G.spawnEnemy(window.NEON.ENEMY_BY_ID.dart, G.player.x + 500, G.player.y).hp;
  });
  expect(hp).toBeCloseTo(17 * (1 + 9 * 0.18));
  expect(warnings.join('\n')).toContain('medium health');
  expect(errors).toEqual([]);
});
