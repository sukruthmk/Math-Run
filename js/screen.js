export const screen = document.querySelector('#screen');

export function showScreen(markup, playing = false) {
  screen.innerHTML = markup;
  screen.classList.toggle('round', playing);

}

export function action(selector, callback) {
  screen.querySelector(selector).addEventListener('click', callback);
}

export const arrow = '<span class="arrow" aria-hidden="true">→</span>';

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
