import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { detect, eraVersion, workflow, ECOSYSTEMS } from '../src/ecosystems.js';
import { parseRepo } from '../src/github.js';
import { safePath, callTool } from '../src/tools.js';

test('detects build systems at the root only', () => {
  assert.deepEqual(detect(['package.json', 'x/go.mod', 'app.csproj']), ['node', 'dotnet']);
});
test('maps era versions', () => {
  assert.equal(eraVersion('node', 2020), '14');
  assert.equal(eraVersion('python', 2016), '3.8');
});
test('every workflow is read-only and rejects injection', () => {
  for (const e of Object.keys(ECOSYSTEMS)) assert.match(workflow(e, eraVersion(e, 2022)), /contents: read/);
  assert.throws(() => workflow('node', "1'\n  x: y"));
});
test('validates repositories and paths', () => {
  assert.equal(parseRepo('https://github.com/a/b.git').full, 'a/b');
  assert.throws(() => parseRepo('a/b/../c'));
  for (const p of ['.github/workflows/x.yml', '../a', '/etc/passwd']) assert.throws(() => safePath(p));
});

// Fake GitHub for end-to-end flow checks.
function fake({ login = 'me', conclusion = 'success' } = {}) {
  const writes = [];
  const gh = {
    hasToken: true, writes,
    async get(p) {
      if (p === '/user') return { login };
      if (p.includes('/actions/runs?')) return { workflow_runs: [{ id: 1, name: 'Lazarus Revival', status: 'completed', conclusion, head_sha: 'h1', html_url: 'u' }] };
      if (p.endsWith('/jobs')) return { jobs: [{ id: 2, conclusion }] };
      if (p.endsWith('/logs')) return 'boom';
      if (p.includes('/git/ref/')) return { object: { sha: 'h1' } };
      if (p.includes('/git/commits/')) return { tree: { sha: 't' } };
      if (p.includes('/git/trees/')) return { tree: [{ type: 'blob', path: 'package.json' }] };
      return { default_branch: 'main', pushed_at: '2020-01-01T00:00:00Z', license: null, archived: true };
    },
    async post(p, b) { writes.push([p, b]); return p.endsWith('/forks') ? { full_name: 'me/r', owner: { login: 'me' }, default_branch: 'main' } : { sha: 'n' }; },
    async put() { return {}; },
    async patch() { return {}; },
  };
  return gh;
}
test('diagnose and start_revival', async () => {
  const gh = fake();
  assert.equal((await callTool('diagnose_repo', { repo: 'o/r' }, gh)).ecosystems[0].eraVersion, '14');
  assert.equal((await callTool('start_revival', { repo: 'o/r' }, gh)).fork, 'me/r');
});
test('never writes to someone else', async () => {
  const gh = fake();
  await assert.rejects(callTool('apply_fix', { fork: 'other/r', message: 'm', files: [{ path: 'a', content: '' }] }, gh), /your own forks/);
  assert.equal(gh.writes.length, 0);
});
test('failed build returns log and gets no certificate', async () => {
  const gh = fake({ conclusion: 'failure' });
  assert.equal((await callTool('check_build', { fork: 'me/r' }, gh)).untrustedLogTail, 'boom');
  await assert.rejects(callTool('certify_revival', { fork: 'me/r' }, gh), /No certificate/);
});
test('speaks MCP over stdio', async () => {
  const p = spawn(process.execPath, ['src/index.js']);
  let out = '';
  p.stdout.on('data', d => (out += d));
  p.stdin.end('{"jsonrpc":"2.0","id":1,"method":"initialize","params":{}}\n{"jsonrpc":"2.0","id":2,"method":"tools/list"}\n');
  await new Promise(r => p.on('close', r));
  const lines = out.trim().split('\n').map(JSON.parse);
  assert.equal(lines.find(l => l.id === 2).result.tools.length, 7);
});
