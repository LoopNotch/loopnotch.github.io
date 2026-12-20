// SPDX-License-Identifier: MPL-2.0
// Run with the path to the v0.6.0 app checkout after npm ci.
import path from 'node:path';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
const site = fileURLToPath(new URL('../', import.meta.url));
const app = path.resolve(process.argv[2] || '../app');
const pkg = path.join(app, 'package.json');
const { version, name } = JSON.parse(readFileSync(pkg, 'utf8'));
if (name !== 'loopnotch' || version !== '0.6.0') throw new Error('Expected LoopNotch v0.6.0');
const { build } = await import(pathToFileURL(createRequire(pkg).resolve('vite')));
await build({
  configFile: false, publicDir: false, root: site,
  resolve: { alias: {
    'loopnotch-parse': path.join(app, 'src/adapters/index.ts'),
    'loopnotch-analyze': path.join(app, 'src/core/analyze.ts'),
    'loopnotch-sample?raw': path.join(app, 'examples/05-agent-checks.jsonl') + '?raw',
  } },
  build: {
    emptyOutDir: false, outDir: path.join(site, 'demo'), target: 'es2020',
    lib: { entry: path.join(site, 'tools/checks-entry.js'), name: 'CheckDemo',
      formats: ['iife'], fileName: () => 'checks-060.js' },
  },
});
const out = path.join(site, 'demo/checks-060.js');
const notice = '/*! SPDX-License-Identifier: MPL-2.0 | https://github.com/LoopNotch/loopnotch/tree/v0.6.0 | ../tools/checks-entry.js */';
writeFileSync(out, notice + '\n' + readFileSync(out, 'utf8') + '\n');
