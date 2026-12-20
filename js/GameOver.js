import Phaser from 'phaser';
import { equation } from './digits.js';
import { showScreen, bestScore, action, rest, play } from './screen.js';

export default class GameOver extends Phaser.Scene {
  constructor() {
    super('GameOver');
  }

  create({ score, problem, timedOut }) {
    const previous = bestScore();
    const best = bestScore(score);
    const newBest = score > previous;
    const title = newBest ? 'A new best!' : timedOut ? 'Time’s up!' : 'Trail’s end';
    const { number, steps } = problem;
    const solution = steps.length
      ? steps.map(step => `<span>${equation(step)}</span>`).join(' ')
      : `<span><strong>${number}</strong> is already one digit.</span>`;
    showScreen(`
      <div class="results interlude">
        ${rest}
        <div class="panel">
          <h1>${title}</h1>
          <p class="last-number">${newBest && timedOut ? 'Time’s up! ' : ''}Last number <b>${number}</b></p>
          <p class="solution">${solution}</p>
          <div class="totals">
            <span class="badge">Score <b>${score}</b></span>
            <span class="badge best">Best <b>${best}</b></span>
          </div>
          <div class="actions">
            <button class="primary">${play} Play again</button>
            <button id="menu">Main menu</button>
          </div>
        </div>
      </div>`);
    action('.primary', () => this.scene.start('Game'));
    action('#menu', () => this.scene.start('MainMenu'));
  }
}
