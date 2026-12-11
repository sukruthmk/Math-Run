import Phaser from 'phaser';
import trail from '../img/moonlit-run.jpg';
import { showScreen } from './screen.js';

export default class Preloader extends Phaser.Scene {
  constructor() {
    super('Preloader');
  }

  preload() {
    showScreen('<p class="desc" role="status">Loading Math Run…</p>');
    this.load.image('moonlit-run', trail);
  }

  create() {
    this.scene.start('MainMenu');
  }
}
