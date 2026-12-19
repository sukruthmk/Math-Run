# Math Run

Tap the single digit you get by repeatedly adding the digits of the number on screen. For example, 78 becomes 15, then 6. The first question is untimed. Each correct answer earns one point and gives you three seconds for the next question. Your best score is saved in the browser.

## Run locally

Using Node.js 22.12 or later, run:

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. To build for static hosting, run `npm run build` and publish the contents of `dist/`. Use `npm run preview` to play the production build locally.

The game uses [Phaser](https://phaser.io/download/) for scenes and timing, with responsive HTML controls. Its menu, play, and game-over scenes are in `js/`.

## Artwork

The title, Pip’s running and seated poses, and both valley backgrounds are separate WebP files in `img/`. See the [art guide](img/ART.md) for the palette, source prompts, and export settings. Both scenes place the trail at 75% of the image height so Pip’s shadow lines up as the screen changes size.

[Original Google Play listing](https://play.google.com/store/apps/details?id=com.sukruthmk.mathrun)
