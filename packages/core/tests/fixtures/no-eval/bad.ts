export function run(input: string): unknown {
  const result = eval(input);
  const build = new Function('a', 'return a + 1');
  return [result, build(1)];
}
