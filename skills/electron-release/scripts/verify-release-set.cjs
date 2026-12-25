#!/usr/bin/env node
// Local evidence only. The approved map must be independent of the supplied artifacts.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { verify, dependencies } = require('./verify-release.cjs');
const assert = require('node:assert/strict');

const digest = value => crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');
function exact(value, fields) {
  assert(value && typeof value === 'object' && !Array.isArray(value), 'Expected object');
  assert.deepEqual(Object.keys(value).sort(), [...fields].sort(), 'Unexpected or missing fields');
}
function label(value) {
  assert(typeof value === 'string' && /^[a-z0-9][a-z0-9._-]{0,79}$/.test(value), 'Expected a public identifier');
  return value;
}
function load(file) {
  const stat = fs.lstatSync(file);
  assert(stat.isFile() && stat.size <= 256 * 1024, 'Expected a small regular JSON file');
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}
async function verifySet(file) {
  const map = load(file);
  exact(map, ['project', 'sourceCommit', 'tag', 'channel', 'target', 'editions']);
  assert(typeof map.sourceCommit === 'string' && /^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(map.sourceCommit), 'Use a full source commit');
  assert.equal(map.target, 'win-x64-nsis');
  label(map.channel);
  assert(Array.isArray(map.editions) && map.editions.length, 'Expected at least one edition');
  const project = path.resolve(path.dirname(file), map.project);
  const { parse } = dependencies(project);
  const names = new Set(), dirs = new Set(), members = [];
  for (const row of map.editions) {
    exact(row, ['edition', 'artifacts', 'installer', 'strategy']);
    label(row.edition);
    assert(!names.has(row.edition), 'Duplicate edition');
    names.add(row.edition);
    assert(['full-installer', 'differential'].includes(row.strategy), 'Specify the strategy');
    const artifacts = path.resolve(path.dirname(file), row.artifacts);
    const result = await verify({ project, artifacts, tag: map.tag, strategy: row.strategy });
    const key = process.platform === 'win32' ? result.directory.toLowerCase() : result.directory;
    assert(!dirs.has(key), 'Reused directory');
    dirs.add(key);
    assert.equal(result.installer, row.installer, 'Wrong installer for edition');
    const bytes = fs.readFileSync(path.join(result.directory, 'latest.yml'));
    assert.equal(crypto.createHash('sha512').update(bytes).digest('base64'), result.manifestSha512, 'Changed manifest');
    const meta = parse(bytes.toString('utf8'));
    assert.equal(meta.edition, row.edition, 'Edition mismatch');
    assert.equal(meta.channel, map.channel, 'Channel mismatch');
    if (meta.target !== undefined) assert.equal(meta.target, map.target, 'Target mismatch');
    if (meta.arch !== undefined) assert.equal(meta.arch, 'x64', 'Architecture mismatch');
    const assets = result.assets.map(({ name, bytes }) => ({
      name, bytes, sha512: result.hashes[name]
    }));
    members.push({ edition: row.edition, strategy: row.strategy, assets });
  }
  members.sort((a, b) => a.edition < b.edition ? -1 : 1);
  const receipt = { format: 1, sourceCommit: map.sourceCommit, tag: map.tag, channel: map.channel, target: map.target, members };
  return { receipt, receiptDigest: digest(receipt) };
}
module.exports = { verifySet, load, exact, label, digest };
if (require.main === module) {
  Promise.resolve().then(() => {
    assert.equal(process.argv.length, 3, 'Usage: node verify-release-set.cjs SET.json');
    return verifySet(process.argv[2]);
  }).then(value => console.log(JSON.stringify(value, null, 2))).catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
