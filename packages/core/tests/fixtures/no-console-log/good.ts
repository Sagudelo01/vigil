export function greet(name: string, logger: { info: (msg: string) => void }): void {
  logger.info(`hello ${name}`);
}
