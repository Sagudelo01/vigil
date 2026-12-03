export function run(task: () => void, log: (error: unknown) => void): void {
  try {
    task();
  } catch (error) {
    log(error);
  }
}
