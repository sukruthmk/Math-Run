import Phaser from 'phaser';
import { solve, equation } from './digits.js';
import logo from '../img/math-run.webp';
import { showScreen, screen, action, bestScore, runner, play } from './screen.js';

export default class MainMenu extends Phaser.Scene {
  constructor() {
    super('MainMenu');
  }

  create() {
    const { steps, answer } = solve(78);
    showScreen(`
      <div class="home">
        <div class="hud">
          <span class="badge best">Best <b>${bestScore()}</b></span>
          <button class="help" aria-label="How to play">?</button>
        </div>
        <h1 class="title"><img src="${logo}" alt="Math Run" draggable="false"></h1>
        <div class="demo" role="math" aria-label="78 becomes 15, then 6">
          <b>78</b> <span>➜</span>
          <div>
            <p>${equation(steps[0])} <span>➜</span></p>
            <p><strong>${steps[1].from} <span>➜</span> </strong>${steps[1].digits.join(' + ')} =</p>
          </div>
          <strong>${answer}</strong>
        </div>
        ${runner}
        <div class="launch">
          <button class="primary start">${play} Start run</button>
          <p>Add the digits until one remains.</p>
        </div>
      </div>
      <dialog class="panel" aria-labelledby="guide-title">
        <h2 id="guide-title">How to play</h2>
        <p>Add the digits until one remains.</p>
        <p class="example">78 → 15 → 6</p>
        <p>7 + 8 = 15. Then 1 + 5 = 6. Tap 6 to move Pip.</p>
        <p>Take your time on the first number. After that, you have three seconds per answer.</p>
        <button class="primary close">Got it</button>
      </dialog>`);
    const guide = screen.querySelector('dialog');
    action('.help', () => guide.showModal());
    action('.close', () => guide.close());
    action('.start', () => this.scene.start('Game'));
  }
}
