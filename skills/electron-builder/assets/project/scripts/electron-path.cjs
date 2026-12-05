const fs = require('node:fs');
const path = require('node:path');
function electronPath() {
  const root = path.dirname(require.resolve('electron/package.json'));
  const suffix = process.platform === 'win32' ? 'dist/electron.exe' : process.platform === 'darwin' ? 'dist/Electron.app/Contents/MacOS/Electron' : 'dist/electron';
  const binary = path.join(root, suffix);
  return fs.existsSync(binary) ? binary : require('electron');
}
module.exports = { electronPath };
