const path = require('node:path');
require('esbuild').buildSync({
  entryPoints: [path.join(__dirname, '../electron/preload.cjs')], bundle: true, platform: 'node',
  format: 'cjs', external: ['electron'], outfile: path.join(__dirname, '../dist/preload.cjs')
});
