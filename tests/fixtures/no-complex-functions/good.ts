export function classify(n: number): string {
  if (n < 0) return 'negative';
  if (n === 0) return 'zero';
  return n < 10 ? 'small' : 'large';
}
