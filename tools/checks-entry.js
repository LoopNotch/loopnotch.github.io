// SPDX-License-Identifier: MPL-2.0
import { parseBatch } from 'loopnotch-parse';
import { analyze } from 'loopnotch-analyze';
import fixture from 'loopnotch-sample?raw';

// Only the two switches are inputs. Never evaluate shell text or accept files here.
export function run(sameFolder, standalone) {
  const lines = fixture.trimEnd().split('\n').map(line => JSON.parse(line));
  if (sameFolder) lines[3].cwd = lines[2].cwd;
  if (standalone) lines[4].message.content[0].input.command = 'npm test';
  const text = lines.map(row => JSON.stringify(row)).join('\n') + '\n';
  const batch = parseBatch([{ name: '05-agent-checks.jsonl', text, size: new TextEncoder().encode(text).length }], 'en');
  const report = analyze(batch.events, false, { cwdMismatchCalls: batch.cwdMismatchCandidates });
  const test = report.groups.find(group => group.cmd === 'npm test');
  return {
    text,
    mismatch: report.unconfirmedCwdMismatchCount === 1,
    hint: report.projects.some(project => project.compoundCheckHints.length > 0),
    status: test.last.status,
    lastLinked: test.last.callId,
  };
}
