import { expect, test } from '@playwright/test';
import { solve } from '../js/digits.js';

test('all 99 questions give the right digit and show each addition', () => {
  for (let n = 1; n <= 99; n++) {
    const { answer, steps } = solve(n);
    expect(answer).toBe(1 + (n - 1) % 9);
    let value = n;
    for (const { from, digits, total } of steps) {
      expect(from).toBe(value);
      expect(digits.join('')).toBe(String(value));
      value = digits.reduce((a, b) => a + b);
      expect(total).toBe(value);
    }
    expect(value).toBe(answer);
  }
});

// Phaser picks an integer from 1 to 99. Pin that draw only after loading the game.
async function nextNumber(page, number) {
  await page.evaluate(n => { Math.random = () => (n - 0.5) / 99; }, number);
}

async function openMenu(page) {
  await page.goto('/');
  await expect(page.locator('.start')).toBeVisible();
  await nextNumber(page, 78);
}

async function startRun(page) {
  await page.locator('.start').tap();
  await expect(page.locator('.question')).toHaveText('78');
  await expect(page.getByText('Take your time')).toBeVisible();
}

test('touch play survives rotation, gives feedback and saves the best score', async ({ page }) => {
  await openMenu(page);
  await startRun(page);
  await nextNumber(page, 8);
  await page.getByRole('button', { name: '6' }).tap();
  await page.setViewportSize({ width: 844, height: 390 });
  await expect(page.locator('#score')).toHaveText('1');
  await expect(page.locator('.question')).toHaveText('8');
  await expect(page.locator('.timer')).toBeVisible();

  await page.locator('#pause').tap();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('#resume').tap();
  await expect(page.locator('.question')).toHaveText('8');
  await page.getByRole('button', { name: '3' }).tap();
  await expect(page.locator('.wrong')).toHaveText('3 ×');
  await expect(page.locator('.right')).toHaveText('8 ✓');
  await expect(page.locator('.tiles button:disabled')).toHaveCount(9);
  await expect(page.locator('.solution')).toHaveText('8 is already one digit.');
  await expect(page.locator('.results .best b')).toHaveText('1');
  await page.locator('.results .primary').tap();
  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.getByText('Take your time')).toBeVisible();
  await page.locator('#pause').tap();
  await page.locator('#menu').tap();
  await expect(page.locator('.home .best b')).toHaveText('1');
  await page.reload();
  await expect(page.locator('.home .best b')).toHaveText('1');
});

test('a visibility change pauses the countdown until Resume', async ({ page }) => {
  await openMenu(page);
  await startRun(page);
  const remaining = () => page.locator('.timer i').evaluate(bar =>
    parseFloat(bar.style.transform.slice('scaleX('.length)));

  await page.getByRole('button', { name: '6' }).tap();
  await expect.poll(remaining).toBeLessThan(0.8);
  // Playwright keeps tabs visible even after switching. Simulate the visibility
  // events while the game loop keeps ticking, so a leaking timer is observable.
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(page.locator('#resume')).toBeVisible();
  const paused = await remaining();
  expect(paused).toBeGreaterThan(0);
  await page.waitForTimeout(3300);
  await page.evaluate(() => {
    delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(page.locator('#resume')).toBeVisible();
  expect(await remaining()).toBe(paused);
  await page.locator('#resume').tap();
  expect(await remaining()).toBeLessThanOrEqual(paused);
  await expect.poll(remaining).toBeLessThan(paused);
  await expect(page.locator('.last-number')).toHaveText('Time’s up! Last number 78');
  await expect(page.locator('.solution span')).toHaveText(['7 + 8 = 15', '1 + 5 = 6']);
});

test('Pip runs, stops behind Help and accelerates with the trail on a correct answer', async ({ page }) => {
  await openMenu(page);
  const pip = page.locator('.pip-cycle');
  const position = () => pip.evaluate(el => getComputedStyle(el).backgroundPosition);
  const initial = await position();
  await expect.poll(position).not.toBe(initial);
  await page.locator('.help').tap();
  await expect(pip).toHaveCSS('animation-play-state', 'paused');
  await page.locator('.close').tap();
  await expect(pip).toHaveCSS('animation-play-state', 'running');

  await startRun(page);
  const rates = () => page.locator('.trail').evaluate(el =>
    el.getAnimations({ subtree: true })
      .filter(a => ['gallop', 'footfall', 'scroll-path'].includes(a.animationName))
      .map(a => a.playbackRate));
  await expect.poll(rates).toEqual([1, 1, 1]);
  await page.getByRole('button', { name: '6' }).tap();
  await expect.poll(rates).toEqual([1.5, 1.5, 1.5]);
  await expect.poll(rates).toEqual([1, 1, 1]);
  await page.locator('#pause').tap();
  await page.locator('#restart').tap();
  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.getByText('Take your time')).toBeVisible();
});

test('reduced motion shows the still fox and keeps score and progress', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const images = [];
  page.on('request', request => {
    if (request.resourceType() === 'image') images.push(request.url());
  });
  await openMenu(page);
  const example = await page.locator('.demo').innerText();
  expect(example.replace(/\s/g, '')).toBe('78➜7+8=15➜1+5=6');
  expect(images.some(url => url.includes('pip-run'))).toBe(false);
  await startRun(page);
  await expect(page.locator('.pip-cycle')).toHaveCSS('animation-name', 'none');
  await expect(page.locator('.pip-cycle')).toHaveCSS('background-image', /\/pip-(?!run-)[^.]+\.webp/);
  await expect(page.locator('.valley')).toBeHidden();
  const runner = page.locator('.runner');
  const before = await runner.boundingBox();
  await page.getByRole('button', { name: '6' }).tap();
  await expect(page.locator('#score')).toHaveText('1');
  expect((await runner.boundingBox()).x).toBeGreaterThan(before.x);
  expect(await runner.evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);
});
