const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const assert = require('node:assert/strict');
const root = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'notes-mutant-'));
function run() {
  const result = spawnSync(process.execPath, ['--test', '--test-reporter=tap', 'test/notes.test.cjs'],
    { cwd: root, encoding: 'utf8', timeout: 30000 });
  if (result.error) throw result.error;
  return result;
}
try {
  for (const dir of ['test', 'electron', 'shared'])
    fs.cpSync(path.join(__dirname, '..', dir), path.join(root, dir), { recursive: true });
  const file = path.join(root, 'electron/domains/notes/notes.repository.cjs');
  const source = fs.readFileSync(file, 'utf8');
  assert.equal(run().status, 0);
  const mutant = source.replace('JSON.stringify({ text })', "JSON.stringify({ text: '' })");
  assert.notEqual(mutant, source);
  fs.writeFileSync(file, mutant);
  const result = run();
  assert.equal(result.status, 1);
  assert.match(result.stdout, /ERR_ASSERTION/);
  assert.match(result.stdout, /last accepted edit must persist/);
  fs.writeFileSync(file, source);
  assert.equal(run().status, 0);
  console.log('KILLED: discard saved text');
} finally { fs.rmSync(root, { recursive: true }); }
