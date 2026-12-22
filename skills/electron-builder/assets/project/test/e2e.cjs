const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { electronPath } = require('../scripts/electron-path.cjs');
const root = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'notes-ui-'));
try {
  const [input] = require('./seed.cjs')(root);
  const env = { ...process.env };
  delete env.ELECTRON_RUN_AS_NODE;
  delete env.ELECTRON_RENDERER_URL;
  const result = spawnSync(electronPath(), [path.join(__dirname, 'desktop.cjs'), root],
    { env, timeout: 45000, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0 || fs.readFileSync(path.join(root, 'observed'), 'utf8') !== input)
    throw Error('Electron did not restore the saved edit');
} finally { fs.rmSync(root, { recursive: true }); }
