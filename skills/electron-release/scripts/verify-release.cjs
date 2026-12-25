#!/usr/bin/env node
// Read-only verification for one Windows NSIS version folder; no network calls.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const zlib = require('node:zlib');
const { createRequire } = require('node:module');

function parseArgs(argv) {
  const options = {};
  for (let i = 0; i < argv.length; i += 2) {
    const key = argv[i];
    if (!['--project', '--artifacts', '--tag', '--strategy'].includes(key) || !argv[i + 1] || argv[i + 1].startsWith('--')) {
      throw new Error('Usage: node verify-release.cjs --project SOURCE --artifacts VERSION_FOLDER --tag v1.0.3 [--strategy differential|full-installer]');
    }
    if (options[key.slice(2)]) throw new Error(`Duplicate argument: ${key}`);
    options[key.slice(2)] = argv[i + 1];
  }
  for (const key of ['project', 'artifacts', 'tag']) if (!options[key]) throw new Error(`Missing --${key}`);
  return options;
}
function isInside(parent, candidate) {
  const relative = path.relative(parent, candidate);
  return relative === '' || (!relative.startsWith(`..${path.sep}`) && relative !== '..' && !path.isAbsolute(relative));
}
function dependencies(project) {
  const requireProject = createRequire(path.join(project, 'package.json'));
  let parse;
  try { parse = requireProject('yaml').parse; }
  catch {
    try { const yaml = requireProject('js-yaml'); parse = text => yaml.load(text, { schema: yaml.JSON_SCHEMA }); }
    catch { throw new Error('No YAML parser found in project dependencies. Install the project build dependencies first (yaml or js-yaml).'); }
  }
  let semver;
  try { semver = requireProject('semver'); }
  catch { throw new Error('semver is unavailable in project dependencies. Install project build dependencies first.'); }
  return { parse, semver };
}
async function digest(filename) {
  const hash = crypto.createHash('sha512');
  for await (const chunk of fs.createReadStream(filename)) hash.update(chunk);
  return hash.digest('base64');
}
async function verify(options) {
  const strategy = options.strategy ?? 'differential';
  if (!['differential', 'full-installer'].includes(strategy)) throw Error('Unsupported update strategy.');
  const differential = strategy === 'differential';
  const project = fs.realpathSync(path.resolve(options.project));
  const directory = fs.realpathSync(path.resolve(options.artifacts));
  if (isInside(project, directory)) throw new Error('Final release folder must be outside the source repository.');
  const { parse, semver } = dependencies(project);
  const pkg = JSON.parse(fs.readFileSync(path.join(project, 'package.json'), 'utf8'));
  const version = pkg.version;
  if (!semver.valid(version) || semver.valid(version) !== version) throw new Error('package.json must contain a canonical SemVer version without a v prefix.');
  if (![version, `v${version}`].includes(options.tag)) throw new Error('Tag must match package.json version (optionally prefixed by v).');
  const metadataPath = path.join(directory, 'latest.yml');
  const manifestStat = fs.lstatSync(metadataPath);
  if (!manifestStat.isFile() || manifestStat.size > 1024 * 1024) throw Error('Unsafe or oversized manifest.');
  const raw = fs.readFileSync(metadataPath);
  const metadata = parse(raw.toString('utf8'));
  if (!metadata || typeof metadata !== 'object' || metadata.version !== version) throw new Error('latest.yml version does not match package.json.');
  if (!Array.isArray(metadata.files) || metadata.files.length !== 1) throw new Error('This verifier expects one Windows NSIS installer in metadata.files. Use a target-specific verifier for multi-platform/arch bundles.');
  const entry = metadata.files[0];
  const name = entry?.url;
  if (typeof name !== 'string' || !name.toLowerCase().endsWith('.exe') || /[\\/:%?#]/.test(name) || name === '..' || path.basename(name) !== name) {
    throw new Error('Installer URL must be a local .exe filename, not an external URL or path.');
  }
  if (!differential && [metadata, entry].some(item => item.blockMapSize != null)) {
    throw Error('Manifest declares a blockmap. Check the build and installed updater strategy.');
  }
  const expectedNames = differential ? [name, `${name}.blockmap`, 'latest.yml'] : [name, 'latest.yml'];
  const actualNames = fs.readdirSync(directory);
  if (actualNames.length !== expectedNames.length || expectedNames.some(file => !actualNames.includes(file))) throw new Error(`Expected exactly: ${expectedNames.join(', ')}`);
  for (const file of expectedNames) {
    const filename = path.join(directory, file);
    if (fs.lstatSync(filename).isSymbolicLink() || !isInside(directory, fs.realpathSync(filename))) throw new Error(`Unsafe asset path: ${file}`);
    if (!fs.statSync(filename).isFile() || fs.statSync(filename).size === 0) throw new Error(`Empty or invalid asset: ${file}`);
  }
  if (typeof entry.sha512 !== 'string' || Buffer.from(entry.sha512, 'base64').length !== 64) throw new Error('Missing or malformed installer SHA-512.');
  if (!Number.isSafeInteger(entry.size) || entry.size !== fs.statSync(path.join(directory, name)).size) throw new Error('Installer size does not match metadata.');
  const actualHash = await digest(path.join(directory, name));
  if (actualHash !== entry.sha512) throw new Error('Installer SHA-512 does not match metadata.');
  if (metadata.path !== undefined && metadata.path !== name) throw new Error('Legacy path does not match metadata.files URL.');
  if (metadata.sha512 !== undefined && metadata.sha512 !== actualHash) throw new Error('Legacy SHA-512 differs from installer checksum.');
  const hashes = { [name]: actualHash, 'latest.yml': crypto.createHash('sha512').update(raw).digest('base64') };
  if (differential) {
    const blockmapFile = path.join(directory, name + '.blockmap');
    if (fs.statSync(blockmapFile).size > 32 * 1024 * 1024) throw Error('Oversized blockmap.');
    const compressed = fs.readFileSync(blockmapFile);
    hashes[`${name}.blockmap`] = crypto.createHash('sha512').update(compressed).digest('base64');
    const blockmap = JSON.parse(zlib.gunzipSync(compressed, { maxOutputLength: 32 * 1024 * 1024 }).toString('utf8'));
    if (!blockmap || !Array.isArray(blockmap.files) || blockmap.files.length === 0) throw new Error('Blockmap contains no files.');
    for (const file of blockmap.files) {
      if (!Array.isArray(file.sizes) || !Array.isArray(file.checksums) || !file.sizes.length || file.sizes.length !== file.checksums.length || file.sizes.some(size => !Number.isSafeInteger(size) || size <= 0)) {
        throw new Error('Blockmap sizes/checksums are malformed.');
      }
    }
  }
  return { ok: true, strategy, installer: name, sha512: actualHash, hashes, manifestSha512: hashes['latest.yml'], target: 'win-x64-nsis', version, tag: options.tag, project, directory,
    assets: expectedNames.map(file => ({ name: file, bytes: fs.statSync(path.join(directory, file)).size })),
    checks: ['version and tag', 'exact asset set', 'installer size and SHA-512', ...(differential ? ['readable blockmap'] : [])],
    notVerified: ['code signing', ...(differential ? ['blockmap chunk-to-installer equivalence'] : ['installed client supports full download']), 'installed Electron runtime', 'public release state', 'actual old-to-new update'] };
}
module.exports = { verify, parseArgs, dependencies };
if (require.main === module) {
  Promise.resolve().then(() => verify(parseArgs(process.argv.slice(2))))
    .then(report => console.log(JSON.stringify(report, null, 2)))
    .catch(error => { console.error(JSON.stringify({ ok: false, error: error.message }, null, 2)); process.exitCode = 1; });
}
