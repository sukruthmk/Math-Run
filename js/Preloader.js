import Phaser from 'phaser';
import pip from '../img/pip.webp';
import gallop from '../img/pip-run.webp';
import logo from '../img/math-run.webp';
import resting from '../img/pip-rest.webp';
import { showScreen } from './screen.js';

export default class Preloader extends Phaser.Scene {
  constructor() {
    super('Preloader');
  }

  preload() {
    showScreen('<p class="loading" role="status">Loading Math Run…</p>');
    const runner = matchMedia('(prefers-reduced-motion: reduce)').matches ? pip : gallop;
    for (const [key, url] of Object.entries({ runner, logo, resting })) {
      this.load.image(key, url);
    }
  }

  create() {
    this.scene.start('MainMenu');
  }
}
