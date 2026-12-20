import { expect, test } from '@playwright/test';

const devices = [
  [280, 653], [320, 480], [320, 568], [360, 640], [375, 667], [375, 812], [390, 844],
  [393, 852], [412, 915], [430, 932], [540, 720], [768, 1024], [820, 1180], [900, 1440],
].flatMap(([w, h]) => [{ width: w, height: h }, { width: h, height: w }]);
// Browser bars and split screens can leave less space than a full device viewport.
const sizes = [...devices, { width: 320, height: 427 }, { width: 320, height: 320 }, { width: 640, height: 250 }];

function layoutProblems() {
  const errors = [];
  const active = document.querySelector('dialog[open]') || document.querySelector('#screen');
  const panels = active.querySelectorAll('.interlude, .panel, .solution, .totals, .actions');
  for (const el of [document.documentElement, active, ...panels]) {
    if (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1) {
      errors.push(`Overflow in ${el.className || el.tagName}`);
    }
  }
  for (const button of active.querySelectorAll('button')) {
    if (!button.getClientRects().length) continue;
    const { x, y, width, height, right, bottom } = button.getBoundingClientRect();
    const name = button.id || button.innerText;
    if (width < 44 || height < 44) errors.push(`Small target: ${name}`);
    if (x < 0 || y < 0 || right > innerWidth || bottom > innerHeight) errors.push(`Clipped: ${name}`);
    if (!button.contains(document.elementFromPoint(x + width / 2, y + height / 2))) {
      errors.push(`Covered: ${name}`);
    }
  }
  return errors;
}

test('menu, help, game, pause and results fit in both orientations', async ({ page, browserName }) => {
  test.setTimeout(120_000);
  const cdp = browserName === 'chromium' && await page.context().newCDPSession(page);
  const viewports = [...sizes];
  if (cdp) {
    viewports.push(
      { width: 375, height: 632, insets: { top: 59, bottom: 34 } },
      { width: 844, height: 300, insets: { left: 59, right: 59, bottom: 21 } },
    );
  }

  async function check(selector) {
    await expect(page.locator(selector)).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    for (const { width, height, insets } of viewports) {
      if (insets) await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets });
      await page.setViewportSize({ width, height });
      const label = `${selector} at ${width} × ${height}`;
      expect(await page.evaluate(layoutProblems), label).toEqual([]);
    }
    if (cdp) await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: {} });
  }

  await page.addInitScript(() => localStorage.setItem('high-score', '999'));
  await page.goto('/');
  await check('.start');
  await page.locator('.help').tap();
  await check('dialog');
  await page.locator('.close').tap();
  await page.locator('.start').tap();
  await check('.question');
  await page.locator('#pause').tap();
  await check('#resume');
  await page.locator('#resume').tap();
  const n = Number(await page.locator('.question').textContent());
  const wrong = 1 + n % 9;
  await page.getByRole('button', { name: String(wrong) }).tap();
  await check('.results');
});
