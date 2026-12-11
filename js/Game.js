import Phaser from 'phaser';
import { showScreen, screen, action, arrow } from './screen.js';

const roundDuration = 3000;

export default class Game extends Phaser.Scene {
  constructor() {
    super('Game');
  }

  create() {
    this.score = 0;
    this.remaining = null;
    this.overlay = false;
    this.finished = false;
    showScreen(`
      <div class="board">
        <div class="hud"><span class="stat">Score <b id="score">0</b></span><button id="pause">Pause</button></div>
        <div class="track" aria-hidden="true"><b class="paw">🐾</b></div>
        <div class="controls"><div class="timer"><i></i></div>
        <div class="eyebrow">Add to one digit</div>
        <h1 class="question" aria-live="polite"></h1>
        <div class="tiles" role="group" aria-label="Choose a digit"></div></div>
      </div>
      <div class="pause-panel" hidden>
        <h1>Trail break</h1><p>Pip is ready when you are.</p>
        <div class="actions">
          <button id="resume" class="primary">Resume run ${arrow}</button>
          <button id="restart">Restart</button><button id="menu">Main menu</button>
        </div>
      </div>`, true);
    this.question = screen.querySelector('.question');
    this.bar = screen.querySelector('.timer i');
    this.scoreText = screen.querySelector('#score');
    this.tiles = [];
    const grid = screen.querySelector('.tiles');
    for (let digit = 1; digit <= 9; digit++) {
      const tile = document.createElement('button');
      tile.textContent = digit;
      tile.addEventListener('click', () => this.choose(digit));
      grid.append(tile);
      this.tiles[digit] = tile;
    }
    action('#pause', () => this.pauseRound(true));
    action('#resume', () => this.pauseRound(false));
    action('#restart', () => this.scene.restart());
    action('#menu', () => this.scene.start('MainMenu'));
    this.nextQuestion();
  }

  nextQuestion() {
    const value = Phaser.Math.Between(1, 99);
    this.answer = 1 + ((value - 1) % 9);
    this.question.textContent = value;
  }

  choose(digit) {
    if (this.finished || this.overlay) return;
    if (digit === this.answer) {
      this.scoreText.textContent = ++this.score;
      const paw = screen.querySelector('.paw');
      paw.style.left = `${100 * (1 - 1 / (1 + this.score / 8))}%`;
      this.tiles[digit].animate(
        [{ backgroundColor: '#9be7bd', color: '#18253a' }, { backgroundColor: '#393050', color: '#fff4df' }],
        { duration: 260 }
      );
      this.nextQuestion();
      this.remaining = roundDuration;
      this.bar.style.transform = 'scaleX(1)';
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        this.scoreText.animate([{ opacity: 0.35 }, { opacity: 1 }], 240);
      }
      return;
    }
    this.finished = true;
    for (const tile of this.tiles.slice(1)) tile.disabled = true;
    this.tiles[digit].classList.add('wrong');
    this.tiles[digit].textContent = digit + ' ×';
    this.tiles[this.answer].classList.add('right');
    this.tiles[this.answer].textContent = this.answer + ' ✓';
    this.time.delayedCall(1500, () => this.endRound());
  }

  pauseRound(paused) {
    if (this.finished) return;
    this.overlay = paused;
    screen.querySelector('.board').hidden = paused;
    screen.querySelector('.pause-panel').hidden = !paused;
    screen.querySelector(paused ? '#resume' : '#pause').focus();
  }

  update(_time, delta) {
    if (this.remaining === null || this.overlay || this.finished) return;
    this.remaining = Math.max(0, this.remaining - delta);
    this.bar.style.transform = `scaleX(${this.remaining / roundDuration})`;
    if (this.remaining === 0) this.endRound();
  }

  endRound() {
    this.finished = true;
    this.scene.start('GameOver', { score: this.score });
  }
}
