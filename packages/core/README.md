# @sagudelo01/vigil

Static analysis for JavaScript and TypeScript focused on security and bug
patterns. This package is the analyzer and the `vigil` command-line tool.

## Usage

Run it without installing:

```bash
npx @sagudelo01/vigil analyze src
```

Or install it as a dev dependency:

```bash
npm install -D @sagudelo01/vigil
```

```bash
vigil analyze src --format sarif > vigil.sarif
```

The command exits with code `1` when a finding reaches the fail threshold
(`error` by default), `2` on a usage or configuration error, and `0`
otherwise. Use `--format` for `terminal`, `json`, or `sarif`, `--config` for a
configuration file, and `--fail-on` to set the lowest severity that fails.

## Library

```ts
import { analyzeContent, rules } from '@sagudelo01/vigil';

const result = analyzeContent([{ path: 'a.ts', content: 'const x = eval(a);' }]);
```

See the full documentation at https://github.com/Sagudelo01/vigil.

## License

MIT
