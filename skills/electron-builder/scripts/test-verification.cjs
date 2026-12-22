const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const root = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'verify-skill-'));
const app = path.join(root, 'app');
function run(script, success = true, ...args) {
  const result = spawnSync(process.execPath, [script, ...args], {
    cwd: fs.existsSync(app) ? app : root, encoding: 'utf8', timeout: 30000
  });
  assert.equal(result.status, success ? 0 : 1, script + result.stdout + result.stderr);
}
try {
  run(path.join(__dirname, 'create-project.cjs'), true, '--destination', app, '--name', 'verify', '--product', 'Verify');
  assert(fs.existsSync(path.join(app, 'docs/acceptance.md')));
  run('test/mutation.cjs');
  run('scripts/audit-hardcode.cjs');
  fs.writeFileSync(path.join(app, 'src/bad.js'), 'return demoChannels');
  run('scripts/audit-hardcode.cjs', false);
  const audit = 'scripts/audit-acceptance.cjs';
  run(audit, false);
  const plan = { unit: 'U', revision: 'rev', independent: true, required: ['fixtures'], requirements: ['R'], mutations: ['M'] };
  const pass = { status: 'PASS', evidence: 'result.log' };
  const checks = Object.fromEntries('PA BE-DEV FE-DEV DB-DEV TESTER APPSEC DESIGNER Pipeline implementation fixtures unit integration e2e mutation hardcode'.split(' ').map(key => [key, pass]));
  const report = { unit: 'U', revision: 'rev', authors: ['dev'], reviewer: 'tester', review: 'INDEPENDENT_REVIEW',
    checks, requirements: { R: pass }, mutations: { M: { ...pass, status: 'KILLED' } } };
  const evidence = path.join(app, 'test/evidence');
  fs.mkdirSync(evidence);
  fs.writeFileSync(path.join(app, 'docs/acceptance.json'), JSON.stringify(plan));
  fs.writeFileSync(path.join(evidence, 'result.log'), 'synthetic validator test');
  function verify(changes, ok = false) {
    fs.writeFileSync(path.join(evidence, 'report.json'), JSON.stringify({ ...report, ...changes }));
    run(audit, ok);
  }
  verify({}, true);
  verify({ reviewer: 'DEV' });
  verify({ review: 'SELF_REVIEW' });
  verify({ revision: 'stale' });
  verify({ requirements: {} });
  verify({ mutations: { M: { ...pass, status: 'SURVIVED' } } });
  verify({ checks: { ...checks, fixtures: { status: 'N/A', reason: 'missing' } } });
  verify({ checks: { ...checks, DESIGNER: { status: 'N/A' } } });
  verify({ requirements: { R: { ...pass, evidence: 'missing' } } });
  console.log('Starter generation, mutation and audits verified.');
} finally { fs.rmSync(root, { recursive: true }); }
