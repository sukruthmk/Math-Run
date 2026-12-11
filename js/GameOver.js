import Phaser from 'phaser';
import { showScreen, bestScore, action, arrow } from './screen.js';

export default class GameOver extends Phaser.Scene {
  constructor() {
    super('GameOver');
  }

  create({ score }) {
    const previous = bestScore();
    const best = bestScore(score);
    showScreen(`
      <div class="results"><div class="eyebrow">Moonlit trail</div>
      <h1>${score > previous ? 'A new best!' : 'Trail’s end'}</h1>
      <p>${score ? `You and Pip took ${score} ${score === 1 ? 'step' : 'steps'} together.` : 'Pip’s paws are ready for another try.'}</p>
      <div class="totals">
        <div><span class="stat">Score</span><strong>${score}</strong></div>
        <div><span class="stat">Best</span><strong>${best}</strong></div>
      </div>
      <div class="actions">
        <button class="primary">Play again ${arrow}</button>
        <button id="menu">Main menu</button>
      </div></div>`, true);
    action('.primary', () => this.scene.start('Game'));
    action('#menu', () => this.scene.start('MainMenu'));
  }
}
