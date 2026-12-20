# Math Run

Help Pip the fox run along a mountain trail. Add the digits of the number on screen until one digit remains, then tap that digit. For **78**, add 7 + 8 to get 15, then 1 + 5 to get **6**. If the number is already a single digit, tap it.

![Pip on the trail beside the question 49, countdown and keypad in landscape](art/preview/landscape.png)

## Playing in a browser

- Take your time on the first question. Each correct answer moves Pip forward, earns one point and gives you three seconds for the next number.
- Tap **Pause** for a break. Switching tabs during a timed question pauses the countdown. **Resume run** continues with the same number and time remaining.
- A wrong answer or an expired timer ends the run. The results show how to solve the last number. Your best score stays in the browser when local storage is available.

On phones, the keypad sits below the trail in portrait and beside it in landscape or very short windows. You can rotate during a run. The system's reduced motion setting replaces the gallop with a still pose and shows both example additions together.

## Run locally

Use Node.js 22.12 or later.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. To build for static hosting, run `npm run build` and publish the contents of `dist/`. Use `npm run preview` to play the production build locally.

This project builds a mobile-friendly web game. [Phaser](https://phaser.io/download/) manages scenes and timing in [js/](js/), and HTML and CSS render the controls and artwork.

## Browser tests

After `npm ci`, install the test browser once and run the production-build checks.

```sh
npx playwright install chromium --no-shell
npm test
```

For WebKit and Firefox as well, run `npx playwright install webkit firefox` and `npm run test:all`. The tests check the answers for 1–99, touch input, layout, rotation, scoring, pause, timeout and motion preferences.

Playwright simulates the visibility change. To check real app switching on a phone, answer the first question, switch apps halfway through the countdown and wait more than three seconds. Return to Math Run and tap **Resume run**. The same number should appear with about half the bar remaining.

## Artwork

Pip runs through 16 poses on a [sprite sheet](img/pip-run.webp). Correct answers briefly speed up the gallop, shadow and moving trail together. See the [art guide](img/ART.md) for the illustrations, palette and export settings, or [Pip’s gallop](art/pip/README.md) to edit and rebuild the sheet.

[Original Google Play listing](https://play.google.com/store/apps/details?id=com.sukruthmk.mathrun)
