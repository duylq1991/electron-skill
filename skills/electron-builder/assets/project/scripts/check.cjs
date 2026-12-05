const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(file);
    else if (file.endsWith('.cjs')) execFileSync(process.execPath, ['--check', file]);
  }
}
for (const folder of ['electron', 'shared', 'scripts', 'test']) walk(path.join(root, folder));
console.log('Syntax checked. Vite build validates JSX; Electron UI remains a separate check.');
