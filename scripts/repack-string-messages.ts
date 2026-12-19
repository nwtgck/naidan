import { fileURLToPath } from 'node:url';

import { repackIndependentMessages } from '../build/boundary-strings/repack-messages.js';

try {
  const root = fileURLToPath(new URL('..', import.meta.url));
  const moved = repackIndependentMessages({ root });
  process.stdout.write(`Repacked ${moved} independent message keys.\n`);
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
}
