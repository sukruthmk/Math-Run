import Phaser from 'phaser';
import { showScreen, screen, action, bestScore } from './screen.js';

export default class MainMenu extends Phaser.Scene {
  constructor() {
    super('MainMenu');
  }

  create() {
    showScreen(`
      <div class="home">
        <div class="hud"><span class="badge"><i aria-hidden="true">★</i> Best <b>${bestScore()}</b></span>
          <button class="help" aria-label="How to play">?</button></div>
        <h1 class="title">Math <span>Run</span></h1>
        <div class="launch"><p>Run the moonlit trail with Pip.</p>
          <button class="primary start"><span aria-hidden="true">▶</span> Start run</button></div>
      </div>
      <dialog aria-labelledby="guide-title"><h2 id="guide-title">How to play</h2>
        <p>Add the digits until one remains.</p><p class="example">78 → 15 → 6</p>
        <p>7 + 8 makes 15. Then 1 + 5 makes 6. Tap 6 to move Pip forward.</p>
        <p>Take your time on the first number. After that, each answer gives you three seconds.</p>
        <button class="primary close">Got it</button>
      </dialog>`);
    const guide = screen.querySelector('dialog');
    action('.help', () => guide.showModal());
    action('.close', () => guide.close());
    action('.start', () => this.scene.start('Game'));
  }
}
