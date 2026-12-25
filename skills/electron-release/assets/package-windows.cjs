const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const root = path.resolve(__dirname, '..'); // intended location after copying: app/scripts/
const pkg = require(path.join(root, 'package.json'));
const config = require(path.join(root, 'electron-release.json'));
if (JSON.stringify(config).includes('YOUR_')) throw new Error('Resolve release-map example fields before packaging.');
const strategy = config.updateStrategy ?? 'differential';
if (!['differential', 'full-installer'].includes(strategy)) throw Error('Unsupported update strategy.');
if (strategy === 'full-installer' && config.fullDownloadVerified !== true) {
  throw Error('Verify full download on the installed client before choosing this strategy.');
}
const destinationRoot = path.resolve(root, config.artifactsRoot);
const relative = path.relative(root, destinationRoot);
if (relative === '' || (!relative.startsWith(`..${path.sep}`) && relative !== '..' && !path.isAbsolute(relative))) throw new Error('Artifact output must be outside source.');
const destination = path.join(destinationRoot, pkg.version);
if (fs.existsSync(destination)) throw new Error('Version folder already exists. Inspect it or create a new version; no overwrite.');
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'electron-release-'));
try {
  const build = spawnSync(process.execPath, [require.resolve('electron-builder/cli.js'), '--win', 'nsis', '--x64', '--publish', 'never', `--config.directories.output=${work}`], { cwd: root, stdio: 'inherit' });
  if (build.status !== 0) throw build.error || Error('Windows build failed');
  let parse;
  try { parse = require('yaml').parse; } catch { parse = require('js-yaml').load; }
  const metadata = parse(fs.readFileSync(path.join(work, 'latest.yml'), 'utf8'));
  if (!Array.isArray(metadata.files) || metadata.files.length !== 1) throw new Error('Expected one NSIS installer.');
  const name = metadata.files[0].url;
  if (typeof name !== 'string' || /[\\/:%?#]/.test(name) || !name.endsWith('.exe')) throw new Error('Unexpected installer filename.');
  const stage = path.join(work, 'verified-assets'); fs.mkdirSync(stage);
  const names = strategy === 'differential' ? [name, `${name}.blockmap`, 'latest.yml'] : [name, 'latest.yml'];
  for (const filename of names) fs.copyFileSync(path.join(work, filename), path.join(stage, filename));
  const verifier = spawnSync(process.execPath, [path.join(__dirname, 'verify-release.cjs'), '--strategy', strategy, '--project', root, '--artifacts', stage, '--tag', `${config.tagPrefix ?? 'v'}${pkg.version}`], { stdio: 'inherit' });
  if (verifier.status !== 0) throw verifier.error || Error('Release verification failed');
  fs.mkdirSync(destinationRoot, { recursive: true });
  fs.mkdirSync(destination);
  for (const filename of names) fs.copyFileSync(path.join(stage, filename), path.join(destination, filename), fs.constants.COPYFILE_EXCL);
  console.log(`Verified local release: ${destination}. Upload manually; nothing was published.`);
} finally {
  fs.rmSync(work, { recursive: true, force: true, maxRetries: 3 });
}
