#!/usr/bin/env node
// Independent maintenance for this skill only. No shared bundle or remote writes.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const crypto = require('node:crypto');
const cp = require('node:child_process');
const ROOT = path.resolve(__dirname, '..');
const RECEIPTS = ['.skill-install.json', '.electron-skills.json'];
const read = file => fs.readFileSync(file, 'utf8');
const json = file => JSON.parse(read(file));
const write = (file, value) => fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n');
const sha = value => crypto.createHash('sha256').update(value).digest('hex');
const slash = value => value.split(path.sep).join('/');
function files(root) {
  if (!fs.existsSync(root)) return [];
  if (fs.lstatSync(root).isSymbolicLink()) throw Error('Refusing a symlink skill root.');
  return fs.readdirSync(root, { withFileTypes: true }).flatMap(entry => {
    if (['.git', 'node_modules', 'backups', 'dist', '__pycache__'].includes(entry.name) || RECEIPTS.includes(entry.name)) return [];
    const file = path.join(root, entry.name);
    if (entry.isSymbolicLink()) throw Error(`Unexpected symlink: ${file}`);
    return entry.isDirectory() ? files(file) : [file];
  }).sort();
}
const hashes = root => Object.fromEntries(files(root).map(file => [slash(path.relative(root, file)), sha(fs.readFileSync(file))]));
const same = (a, b) => JSON.stringify(Object.entries(a).sort()) === JSON.stringify(Object.entries(b).sort());
function check() {
  const pkg = json(path.join(ROOT, 'package.json'));
  const entry = read(path.join(ROOT, 'SKILL.md'));
  const front = /^---\r?\n([\s\S]*?)\r?\n---/.exec(entry)?.[1];
  if (!front || !front.includes(`name: ${pkg.name}`) || !/^description: .+/m.test(front)) throw Error('Invalid name/description.');
  const version = /^  version: "([^"]+)"\s*$/m.exec(front)?.[1];
  if (!/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(version) || pkg.version !== version) throw Error('Skill and package versions differ.');
  if (!read(path.join(ROOT, 'CHANGELOG.md')).includes(`## ${version} —`)) throw Error('Missing current changelog.');
  if (Buffer.byteLength(entry) > 24000) throw Error('Skill entry exceeds portable body budget.');
  for (const file of files(ROOT)) {
    if (file.endsWith('.cjs')) cp.execFileSync(process.execPath, ['--check', file]);
    if (!file.endsWith('.md')) continue;
    for (const match of read(file).matchAll(/\]\(([^)]+)\)/g)) {
      const link = match[1].split('#')[0];
      if (!link || /^[a-z]+:/i.test(link)) continue;
      const resolved = path.resolve(path.dirname(file), link), rel = path.relative(ROOT, resolved);
      if (rel === '..' || rel.startsWith(`..${path.sep}`) || path.isAbsolute(rel) || !fs.existsSync(resolved)) throw Error(`Broken or external local link: ${file} -> ${link}`);
    }
  }
  cp.execFileSync(process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3'),
    ['-B', path.join(ROOT, 'scripts/test_route.py')], { stdio: 'inherit' });
  cp.execFileSync(process.execPath, [path.join(ROOT, 'scripts/test-verification.cjs')], { stdio: 'inherit' });
  return { ok: true, name: pkg.name, version, files: files(ROOT).length };
}
function targetRoot(options) {
  if (!['codex', 'claude', 'antigravity'].includes(options.target)) throw Error('--target codex|claude|antigravity is required.');
  if (options.root) return path.resolve(options.root);
  const home = os.homedir();
  if (options.target === 'claude') return path.join(home, '.claude', 'skills');
  if (options.target === 'antigravity') return path.join(home, '.gemini', 'config', 'skills');
  if (process.env.CODEX_HOME) return path.join(process.env.CODEX_HOME, 'skills');
  return fs.existsSync(path.join(home, '.codex', 'skills', check().name)) ? path.join(home, '.codex', 'skills') : path.join(home, '.agents', 'skills');
}
function status(options) {
  const info = check(), root = targetRoot(options), destination = path.join(root, info.name);
  if (!fs.existsSync(destination)) return { ...info, destination, state: 'not-installed' };
  const actual = hashes(destination);
  const receiptFile = RECEIPTS.map(file => path.join(destination, file)).find(file => fs.existsSync(file));
  const receipt = receiptFile ? json(receiptFile) : null;
  return { ...info, destination, installed: receipt?.version || 'unknown', state: receipt && same(actual, receipt.files) ? 'managed' : 'conflict' };
}
function install(options) {
  const plan = status(options);
  if (plan.state === 'conflict') throw Error('Unknown or locally modified installed skill. Merge changes into this source first; no overwrite.');
  if (!options.apply) return { ...plan, dryRun: true };
  const root = path.dirname(plan.destination);
  fs.mkdirSync(root, { recursive: true });
  const resolvedRoot = fs.realpathSync(root), target = path.join(resolvedRoot, plan.name);
  if (path.dirname(target) !== resolvedRoot) throw Error('Unexpected target path.');
  const old = files(target);
  const backup = path.join(ROOT, 'backups', `${Date.now()}-${options.target}-${plan.installed || 'none'}`);
  if (fs.existsSync(target)) {
    fs.mkdirSync(backup, { recursive: true });
    for (const file of old.concat(RECEIPTS.map(name => path.join(target, name)).filter(file => fs.existsSync(file)))) {
      const out = path.join(backup, path.relative(target, file));
      fs.mkdirSync(path.dirname(out), { recursive: true }); fs.copyFileSync(file, out);
    }
  }
  const expected = hashes(ROOT);
  for (const relative of Object.keys(expected)) {
    const out = path.join(target, relative);
    fs.mkdirSync(path.dirname(out), { recursive: true }); fs.copyFileSync(path.join(ROOT, relative), out);
    if (sha(fs.readFileSync(out)) !== expected[relative]) throw Error('Copy verification failed; backup retained. Inspect before retrying.');
  }
  for (const file of old) if (!(slash(path.relative(target, file)) in expected)) fs.unlinkSync(file);
  for (const name of RECEIPTS) if (fs.existsSync(path.join(target, name))) fs.unlinkSync(path.join(target, name));
  write(path.join(target, RECEIPTS[0]), { name: plan.name, version: plan.version, source: ROOT, files: expected });
  return { name: plan.name, version: plan.version, destination: target, backup: fs.existsSync(backup) ? backup : null };
}
function bump(kind, options) {
  const info = check();
  if (!['patch', 'minor', 'major'].includes(kind) || !options.note || !/^\d{4}-\d{2}-\d{2}$/.test(options.date || '')) throw Error('bump patch|minor|major --note TEXT --date YYYY-MM-DD');
  const numbers = info.version.split('.').map(Number);
  const index = { major: 0, minor: 1, patch: 2 }[kind]; numbers[index]++;
  for (let i = index + 1; i < 3; i++) numbers[i] = 0;
  const version = numbers.join('.');
  const pkg = json(path.join(ROOT, 'package.json')); pkg.version = version; write(path.join(ROOT, 'package.json'), pkg);
  const entry = path.join(ROOT, 'SKILL.md'); fs.writeFileSync(entry, read(entry).replace(/^  version: "[^"]+"\s*$/m, `  version: "${version}"`));
  const log = path.join(ROOT, 'CHANGELOG.md'); fs.writeFileSync(log, read(log).replace(/^# Changelog\r?\n/, `# Changelog\n\n## ${version} — ${options.date}\n\n${options.note}\n`));
  return check();
}
function parse(argv) {
  const args = [], options = {};
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith('--')) args.push(argv[i]);
    else if (argv[i] === '--apply') options.apply = true;
    else {
      const key = argv[i].slice(2);
      if (!['target', 'root', 'note', 'date'].includes(key) || !argv[i + 1] || argv[i + 1].startsWith('--')) throw Error('Invalid option');
      options[key] = argv[++i];
    }
  }
  return { args, options };
}
module.exports = { check, status, install, bump, hashes };
if (require.main === module) {
  try {
    const { args, options } = parse(process.argv.slice(2));
    const result = args[0] === 'check' ? check() : args[0] === 'status' ? status(options) : args[0] === 'install' ? install(options) : args[0] === 'bump' ? bump(args[1], options) : (() => { throw Error('Commands: check, status, install, bump'); })();
    console.log(JSON.stringify(result, null, 2));
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
