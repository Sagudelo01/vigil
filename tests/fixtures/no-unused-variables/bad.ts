export function total(values: number[]): number {
  const unusedTax = 0.19;
  let sum = 0;
  for (const value of values) {
    sum += value;
  }
  return sum;
}
