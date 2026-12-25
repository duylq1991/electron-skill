#!/usr/bin/env node
// No changes to the supplied project. Only use dependencies from a trusted checkout.
const fs = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');
const { spawnSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const { gzipSync } = require('node:zlib');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { verify, parseArgs } = require('./verify-release.cjs');
const { verifySet } = require('./verify-release-set.cjs');
const { review } = require('./verify-release-plan.cjs');
const source = createRequire(path.resolve(process.argv[2] || '.', 'package.json'));
const yaml = source('yaml');
const example = name => JSON.parse(fs.readFileSync(path.join(__dirname, '../assets', name + '.example.json'), 'utf8'));
function write(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, data);
}
function fixture(t) {
  const root = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'electron-release-test-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const project = path.join(root, 'client');
  const set = example('set'), plan = example('plan');
  const setFile = path.join(root, 'maps/set.example.json');
  const planFile = path.join(root, 'maps/plan.example.json');
  const save = () => {
    write(setFile, JSON.stringify(set));
    write(planFile, JSON.stringify(plan));
  };
  save();
  for (const dep of ['yaml', 'semver']) {
    write(path.join(project, 'node_modules', dep, 'index.js'),
      'module.exports = require(' + JSON.stringify(source.resolve(dep)) + ');');
  }
  const version = set.tag.slice(1);
  write(path.join(project, 'package.json'), JSON.stringify({ version }));
  const bundles = set.editions.map(({ edition, installer, artifacts, strategy }) => {
    const dir = path.resolve(path.dirname(setFile), artifacts);
    const exe = path.join(dir, installer);
    const bytes = Buffer.from('fixture-' + edition);
    const sha512 = createHash('sha512').update(bytes).digest('base64');
    const meta = { version, channel: set.channel, edition,
      files: [{ url: installer, sha512, size: bytes.length }] };
    const flush = () => write(path.join(dir, 'latest.yml'), yaml.stringify(meta));
    write(exe, bytes);
    flush();
    return { exe, meta, flush, options: { project, artifacts: dir, tag: set.tag, strategy } };
  });
  return { set, plan, setFile, planFile, save, ...bundles[0] };
}

test('differential remains the default and requires a readable blockmap', async t => {
  const { options, exe } = fixture(t);
  delete options.strategy;
  await assert.rejects(verify(options), /Expected exactly/);
  write(exe + '.blockmap', gzipSync(JSON.stringify({ files: [{ sizes: [12], checksums: ['x'] }] })));
  assert.equal((await verify(options)).assets.length, 3);
  write(exe + '.blockmap', gzipSync('{"files":[]}'));
  await assert.rejects(verify(options), /no files/);
});

test('full download requires the exact pair and valid bytes', async t => {
  const { options, exe, meta, flush } = fixture(t);
  assert.equal((await verify(options)).assets.length, 2);
  await assert.rejects(verify({ ...options, strategy: 'auto' }), /Unsupported/);
  await assert.rejects(verify({ ...options, artifacts: options.project }), /outside/);
  meta.files[0].blockMapSize = 100;
  flush();
  await assert.rejects(verify(options), /declares/);
  delete meta.files[0].blockMapSize;
  flush();
  write(exe, Buffer.alloc(meta.files[0].size));
  await assert.rejects(verify(options), /SHA-512/);
  write(exe + '.blockmap', 'stale');
  await assert.rejects(verify(options), /Expected exactly/);
  meta.files[0].url = '../other.exe';
  flush();
  await assert.rejects(verify(options), /local/);
});

test('group identity and order-independent receipt', async t => {
  const { set, setFile, save, meta, flush } = fixture(t);
  const original = await verifySet(setFile);
  set.editions.reverse();
  save();
  assert.deepEqual(await verifySet(setFile), original);
  for (const [key, value] of Object.entries({ channel: 'nightly', edition: 'other', arch: 'arm64' })) {
    const old = meta[key];
    meta[key] = value;
    flush();
    await assert.rejects(verifySet(setFile), /mismatch/);
    meta[key] = old;
  }
  flush();
  set.editions[1].edition = set.editions[0].edition;
  save();
  await assert.rejects(verifySet(setFile), /Duplicate/);
});

test('review binds manifest bytes, complete group and destination revision', async t => {
  const { setFile, planFile, plan, save, meta, flush } = fixture(t);
  plan.receiptDigest = (await verifySet(setFile)).receiptDigest;
  save();
  const { confirm } = await review(planFile);
  assert.equal((await review(planFile, confirm)).published, false);
  plan.expectedRevision = 'changed';
  save();
  await assert.rejects(review(planFile, confirm), /Plan changed/);
  const last = plan.editions.pop();
  save();
  await assert.rejects(review(planFile), /Incomplete/);
  plan.editions.push(last);
  save();
  meta.releaseNotes = 'Changed after review';
  flush();
  await assert.rejects(review(planFile), /Receipt changed/);
});

test('rollback requires a recorded older receipt', async t => {
  const { setFile, planFile, plan, save } = fixture(t);
  plan.receiptDigest = (await verifySet(setFile)).receiptDigest;
  plan.action = 'rollback';
  save();
  await assert.rejects(review(planFile), /recorded previous/);
  plan.previousDigest = plan.receiptDigest;
  save();
  await assert.rejects(review(planFile), /previous version/);
  plan.current = '1.2.2';
  save();
  assert.equal((await review(planFile)).published, false);
});

test('CLI rejects duplicate flags and reports a nonzero exit on stale confirmation', async t => {
  assert.throws(() => parseArgs(['--tag', 'a', '--tag', 'b']), /Duplicate/);
  const { setFile, planFile, plan, save } = fixture(t);
  plan.receiptDigest = (await verifySet(setFile)).receiptDigest;
  save();
  const cli = (...args) => spawnSync(process.execPath,
    [path.join(__dirname, 'verify-release-plan.cjs'), planFile, ...args], { encoding: 'utf8' });
  const result = cli();
  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(result.stdout).published, false);
  assert.equal(cli('stale').status, 1);
});
