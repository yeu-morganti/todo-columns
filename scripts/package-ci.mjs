import { mkdirSync, readdirSync, rmSync } from 'fs';
import { resolve } from 'path';
import { spawnSync } from 'child_process';

const distDir = resolve('dist');
mkdirSync(distDir, { recursive: true });
for (const entry of readdirSync(distDir)) {
  if (entry.endsWith('.vsix')) {
    rmSync(resolve(distDir, entry));
  }
}

const polyfillPath = resolve('scripts/polyfill-file.cjs');
const existingNodeOptions = process.env.NODE_OPTIONS
  ? `${process.env.NODE_OPTIONS} `
  : '';

const result = spawnSync(
  'npx',
  [
    'vsce',
    'package',
    '--pre-release',
    '--no-dependencies',
    '--out',
    `${distDir}/foam-columns.vsix`,
  ],
  {
    stdio: 'inherit',
    shell: process.platform === 'win32',
    env: {
      ...process.env,
      NODE_OPTIONS: `${existingNodeOptions}--require ${polyfillPath}`.trim(),
    },
  },
);

if (result.error) {
  throw result.error;
}

if (typeof result.status === 'number' && result.status !== 0) {
  process.exit(result.status);
}
