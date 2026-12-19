// Keep the answer and the steps we show the player in sync.
export function solve(number) {
  const steps = [];
  let answer = number;
  while (answer >= 10) {
    const digits = String(answer).split('').map(Number);
    const total = digits.reduce((sum, digit) => sum + digit, 0);
    steps.push({ from: answer, digits, total });
    answer = total;
  }
  return { number, steps, answer };
}

export function equation({ digits, total }) {
  return `${digits.join(' + ')} = <strong>${total}</strong>`;
}
