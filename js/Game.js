import Phaser from 'phaser';
import { solve } from './digits.js';
import { showScreen, screen, action, runner, rest, play } from './screen.js';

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
    this.boost = null;
    showScreen(`
      <div class="board">
        <div class="hud">
          <span class="badge">Score <b id="score">0</b></span>
          <button id="pause" aria-label="Pause">
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="6" height="18" rx="2"/><rect x="14" y="3" width="6" height="18" rx="2"/></svg>
          </button>
        </div>
        <div class="trail">${runner}</div>
        <div class="controls panel">
          <div class="eyebrow">Add to one digit</div>
          <h1 class="question" aria-live="polite"></h1>
          <div class="clock">
            <span>Take your time</span>
            <div class="timer" hidden><i></i></div>
          </div>
          <div class="tiles" role="group" aria-label="Choose a digit"></div>
        </div>
      </div>
      <div class="pause-panel interlude" hidden>
        ${rest}
        <div class="panel">
          <h1>Trail break</h1><p>Pip is ready when you are.</p>
          <div class="actions">
            <button id="resume" class="primary">${play} Resume run</button>
            <button id="restart">Restart</button><button id="menu">Main menu</button>
          </div>
        </div>
      </div>`);
    this.trail = screen.querySelector('.trail');
    this.runner = this.trail.querySelector('.runner');
    this.reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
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
    const pauseIfHidden = () => {
      if (document.hidden && this.remaining !== null && !this.overlay) this.pauseRound(true);
    };
    document.addEventListener('visibilitychange', pauseIfHidden);
    this.events.once('shutdown', () => document.removeEventListener('visibilitychange', pauseIfHidden));
    this.nextQuestion();
  }

  nextQuestion() {
    this.problem = solve(Phaser.Math.Between(1, 99));
    this.question.textContent = this.problem.number;
  }

  choose(digit) {
    if (this.finished || this.overlay) return;
    if (digit === this.problem.answer) {
      this.scoreText.textContent = ++this.score;
      if (this.score === 1) {
        screen.querySelector('.clock span').hidden = true;
        screen.querySelector('.timer').hidden = false;
      }
      this.stride();
      this.tiles[digit].animate([{ backgroundColor: '#0b8768', borderColor: '#89ffcb' }, {}], 220);
      this.nextQuestion();
      this.remaining = roundDuration;
      this.bar.style.transform = 'scaleX(1)';
      return;
    }
    this.finished = true;
    this.trail.classList.add('stopped');
    for (const tile of this.tiles.slice(1)) tile.disabled = true;
    this.tiles[digit].classList.add('wrong');
    this.tiles[digit].textContent = digit + ' ×';
    this.tiles[this.problem.answer].classList.add('right');
    this.tiles[this.problem.answer].textContent = this.problem.answer + ' ✓';
    this.time.delayedCall(1500, () => this.endRound());
  }

  stride() {
    // Leave room for the whole sprite at either end of an endless run.
    this.runner.style.left = `${66 * this.score / (this.score + 4)}%`;
    if (this.reducedMotion.matches) return;
    this.scoreText.animate([{ transform: 'scale(1.35)' }, {}], 220);
    this.runner.animate([
      { transform: 'translateX(0)' },
      { transform: 'translateX(12%)', offset: .35 },
      { transform: 'translateX(0)' }
    ], { duration: 680, easing: 'ease-out' });
    // Speed up the existing stride and ground together without resetting the feet.
    const motion = this.trail.getAnimations({ subtree: true })
      .filter(animation => ['gallop', 'footfall', 'scroll-path'].includes(animation.animationName));
    this.boost?.remove();
    for (const animation of motion) animation.updatePlaybackRate(1.5);
    this.boost = this.time.delayedCall(440, () => {
      for (const animation of motion) animation.updatePlaybackRate(1);
    });
    this.runner.querySelectorAll('i').forEach((spark, i) => {
      spark.animate([
        { opacity: 1, transform: 'translateX(0)' },
        { opacity: 0, transform: 'translateX(-32px) scale(.3)' }
      ], { duration: 350, delay: i * 45 });
    });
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
    this.scene.start('GameOver', {
      score: this.score, problem: this.problem, timedOut: this.remaining === 0
    });
  }
}
