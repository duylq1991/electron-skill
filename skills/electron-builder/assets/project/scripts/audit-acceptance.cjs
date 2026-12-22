const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const [planFile = 'docs/acceptance.json', reportFile = 'test/evidence/report.json'] = process.argv.slice(2);
const plan = read(planFile);
const report = read(reportFile);
const filled = value => typeof value === 'string' && value.trim().length > 0;
const ids = list => Array.isArray(list) && list.every(filled) && new Set(list).size === list.length;
for (const key of ['unit', 'revision']) assert(filled(plan[key]) && plan[key] === report[key], key);
assert(ids(plan.requirements) && plan.requirements.length, 'requirements');
assert(ids(plan.mutations) && ids(plan.required), 'mandatory checks and mutations');
assert(ids(report.authors) && report.authors.length && filled(report.reviewer), 'identities');
assert(['SELF_REVIEW', 'INDEPENDENT_REVIEW'].includes(report.review));
assert.equal(typeof plan.independent, 'boolean');
if (plan.independent) assert.equal(report.review, 'INDEPENDENT_REVIEW');
if (report.review === 'INDEPENDENT_REVIEW')
  assert(!report.authors.some(a => a.trim().toLowerCase() === report.reviewer.trim().toLowerCase()), 'same reviewer');
const roles = ['PA','BE-DEV','FE-DEV','DB-DEV','TESTER','APPSEC','DESIGNER','Pipeline'];
const layers = ['implementation','fixtures','unit','integration','e2e','mutation','hardcode'];
const required = new Set(['PA','TESTER','Pipeline','implementation','hardcode', ...plan.required]);
if (plan.mutations.length) required.add('mutation');
const expected = new Set([...roles, ...layers, ...required]);
function verify(rows, keys, verdict, optional = false) {
  assert.deepEqual(Object.keys(rows).sort(), [...keys].sort());
  for (const [key, row] of Object.entries(rows)) {
    if (optional && !required.has(key) && row.status === 'N/A') {
      assert(filled(row.reason), key);
      continue;
    }
    assert.equal(row.status, verdict, key);
    assert(filled(row.evidence), key);
    const file = fs.realpathSync(path.resolve(path.dirname(reportFile), row.evidence));
    assert(file !== fs.realpathSync(reportFile) && file !== fs.realpathSync(planFile), key);
    const rel = path.relative(fs.realpathSync(path.dirname(reportFile)), file);
    assert(!path.isAbsolute(rel) && !rel.startsWith('..') && fs.statSync(file).isFile() && fs.statSync(file).size, key);
  }
}
verify(report.requirements, plan.requirements, 'PASS');
verify(report.mutations, plan.mutations, 'KILLED');
if (!plan.mutations.length) assert.equal(report.checks.mutation.status, 'N/A', 'declare critical mutation IDs or explain N/A');
verify(report.checks, expected, 'PASS', true);
console.log('Evidence structure verified. PA must inspect content before acceptance.');
