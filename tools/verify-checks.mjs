// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import path from 'node:path';
const bundle = readFileSync(new URL('../demo/checks-060.js', import.meta.url), 'utf8');
const demo = runInNewContext(bundle + '\nCheckDemo', { TextEncoder, TextDecoder });
const original = readFileSync(path.resolve(process.argv[2] || '../app', 'examples/05-agent-checks.jsonl'), 'utf8');
for (const same of [true, false]) {
  for (const direct of [true, false]) {
    const result = demo.run(same, direct);
    assert.equal(result.mismatch, !same);
    assert.equal(result.hint, !direct);
    assert.equal(result.status, direct || same ? 'error' : 'ok');
    assert.equal(result.lastLinked, direct ? 'c' : same ? 'b' : 'a');
    if (!same && !direct) assert.equal(result.text, original);
  }
}
console.log('All four scenarios passed. Default log matches the release fixture.');
