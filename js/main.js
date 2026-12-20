import Phaser from 'phaser';
import Preloader from './Preloader.js';
import MainMenu from './MainMenu.js';
import Game from './Game.js';
import GameOver from './GameOver.js';

// The responsive interface is rendered in HTML. Phaser owns scene and round timing.
new Phaser.Game({
  type: Phaser.HEADLESS,
  width: 1,
  height: 1,
  // Reuse the same image URLs in the HTML and CSS after preloading.
  loader: { imageLoadType: 'HTMLImageElement' },
  audio: { noAudio: true },
  callbacks: { postBoot(game) { game.canvas.hidden = true; } },
  scene: [Preloader, MainMenu, Game, GameOver],
});
