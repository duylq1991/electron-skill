#!/usr/bin/env node
// Dry run only. Inputs must come from independently reviewed records.
const assert = require('node:assert/strict');
const path = require('node:path');
const { verifySet, exact, label, load, digest } = require('./verify-release-set.cjs');
const { dependencies } = require('./verify-release.cjs');

async function review(file, confirmation) {
  const p = load(file);
  exact(p, ['action', 'destination', 'expectedRevision', 'current', 'previousDigest', 'channel',
    'editions', 'set', 'receiptDigest', 'sourceCommit']);
  assert(['promote', 'rollback'].includes(p.action), 'Unknown action');
  label(p.destination);
  label(p.expectedRevision);
  const setFile = path.resolve(path.dirname(file), p.set);
  const { receipt, receiptDigest } = await verifySet(setFile);
  assert.equal(receiptDigest, p.receiptDigest, 'Receipt changed');
  assert.equal(receipt.channel, p.channel, 'Wrong release channel');
  assert.equal(receipt.sourceCommit, p.sourceCommit, 'Wrong source commit');
  assert(Array.isArray(p.editions), 'Expected independent edition list');
  const editions = receipt.members.map(row => row.edition);
  assert.deepEqual([...p.editions].sort(), editions, 'Incomplete release set');
  const { semver } = dependencies(path.resolve(path.dirname(setFile), load(setFile).project));
  const version = semver.valid(receipt.tag);
  assert(typeof p.current === 'string' && semver.valid(p.current) === p.current && version, 'Invalid version');
  assert(!semver.prerelease(version) && !semver.prerelease(p.current), 'Stable versions only');
  assert(p.previousDigest === null || (typeof p.previousDigest === 'string' &&
    /^[a-f0-9]{64}$/.test(p.previousDigest)), 'Invalid previous receipt');
  if (p.action === 'rollback') {
    assert.equal(p.previousDigest, receiptDigest, 'Only the recorded previous set can be restored');
    assert(semver.lt(version, p.current), 'Rollback must select the previous version');
  } else {
    assert(semver.gt(version, p.current), 'Promotion requires a newer version');
  }
  const plan = { action: p.action, destination: p.destination, expectedRevision: p.expectedRevision,
    current: p.current, version, previousDigest: p.previousDigest, receiptDigest, receipt };
  const confirm = digest(plan);
  if (confirmation !== undefined) assert.equal(confirmation, confirm, 'Plan changed');
  return { plan, confirm, confirmationMatched: confirmation !== undefined, published: false };
}
module.exports = { review };
if (require.main === module) {
  Promise.resolve().then(() => {
    assert([3, 4].includes(process.argv.length), 'Usage: node verify-release-plan.cjs PLAN.json [REVIEWED_HASH]');
    return review(process.argv[2], process.argv[3]);
  }).then(value => console.log(JSON.stringify(value, null, 2))).catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
