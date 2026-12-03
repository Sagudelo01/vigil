export function total(values: number[]): number {
  const tax = 0.19;
  let sum = 0;
  for (const value of values) {
    sum += value;
  }
  return sum * (1 + tax);
}
