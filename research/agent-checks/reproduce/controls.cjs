/* Standalone controls for LoopNotch v0.5.0. Checks strings only. No shell is started.
 * Use Node.js with a trusted copy of dist/loopnotch-engine.cjs from the release.
 * Run node controls.cjs beside the extracted dist directory. */
'use strict';
const assert = require('node:assert/strict');
const {isVerificationCommand: check} = require('./dist/loopnotch-engine.cjs');
const bases = ['npm test','pytest -q','cargo test','go test ./...','npx vitest run',
  'npm run build','npm run typecheck','pnpm lint','npm run lint','dotnet test',
  'tsc --noEmit','python -m pytest','./gradlew test'];
const sets = {
  standalone: bases,
  afterCd: bases.map(s => 'cd src && ' + s),
  pipeline: bases.map(s => s + ' | tail -n 10'),
  beforeEcho: bases.map(s => s + ' && echo done'),
  negative: ['git status', 'false', 'true']
};
for (const [label, examples] of Object.entries(sets)) {
  const count = examples.filter(s => check(s)).length;
  console.log(label, count, '/', examples.length);
  assert.equal(count, label === 'standalone' ? examples.length : 0);
}
