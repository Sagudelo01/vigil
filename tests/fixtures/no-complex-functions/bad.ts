export function classify(n: number): string {
  if (n < 0) return 'negative';
  if (n === 0) return 'zero';
  if (n === 1 || n === 2 || n === 3) return 'small';
  if (n > 3 && n < 10) return 'medium';
  if (n >= 10 && n < 100) return 'large';
  if (n >= 100 && n < 1000) return 'huge';
  if (n % 2 === 0 && n % 3 === 0) return 'divisible';
  if (n % 5 === 0 || n % 7 === 0) return 'prime-ish';
  for (let i = 0; i < n; i += 1) {
    if (i === 42) return 'answer';
  }
  return 'unknown';
}
