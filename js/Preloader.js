import Phaser from 'phaser';
import pip from '../img/pip.webp';
import gallop from '../img/pip-run.webp';
import logo from '../img/math-run.webp';
import resting from '../img/pip-rest.webp';
import valley from '../img/valley.webp';
import { showScreen } from './screen.js';

export default class Preloader extends Phaser.Scene {
  constructor() {
    super('Preloader');
  }

  preload() {
    showScreen('<p class="loading" role="status">Loading Math Run…</p>');
    const runner = matchMedia('(prefers-reduced-motion: reduce)').matches ? pip : gallop;
    // The portrait menu uses the tall valley, but the trail always needs the wide one.
    for (const [key, url] of Object.entries({ runner, logo, resting, valley })) {
      this.load.image(key, url);
    }
  }

  create() {
    this.scene.start('MainMenu');
  }
}
