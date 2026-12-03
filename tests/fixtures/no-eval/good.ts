export function run(input: string): unknown {
  const result = JSON.parse(input);
  const build = (a: number): number => a + 1;
  return [result, build(1)];
}
