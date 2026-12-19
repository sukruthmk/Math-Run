import resting from '../img/pip-rest.webp';
import '../pip.css';
import '../motion.css';

export const screen = document.querySelector('#screen');

export function showScreen(markup) {
  screen.innerHTML = markup;
}

export function action(selector, callback) {
  screen.querySelector(selector).addEventListener('click', callback);
}

// Positions are percentages of the visible valley, independent of the keypad.
const lights = [[5, 54], [13, 67], [23, 52], [29, 78], [64, 67], [76, 54], [87, 71], [95, 48]];
export const runner = `
  <div class="valley" aria-hidden="true">
    <div class="track"></div>
    <div class="meteor"></div>
    ${lights.map(([x, y], i) => `<i style="left:${x}%;top:${y}%;animation-delay:-${i * 1.7}s"></i>`).join('')}
  </div>
  <div class="runner" aria-hidden="true">
    <span class="pip-cycle"></span>
    <i></i><i></i><i></i>
  </div>`;
export const rest = `<img class="rest" src="${resting}" alt="Pip the fox" draggable="false">`;
export const play = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4Q4 0 8 2L22 10Q25 12 22 14L8 22Q4 24 4 20Z"/></svg>';

let sessionBest = 0;

export function bestScore(score = 0) {
  sessionBest = Math.max(sessionBest, score);
  try {
    const stored = Number(localStorage.getItem('high-score')) || 0;
    sessionBest = Math.max(sessionBest, stored);
    if (sessionBest > stored) localStorage.setItem('high-score', String(sessionBest));
  } catch {
    // Keep the score for this session when browser storage is unavailable.
  }
  return sessionBest;
}
