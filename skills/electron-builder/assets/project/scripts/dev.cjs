const path = require('node:path');
const { spawn, execFileSync } = require('node:child_process');
const { electronPath } = require('./electron-path.cjs');
(async () => {
  const root = path.resolve(__dirname, '..');
  execFileSync(process.execPath, [path.join(__dirname, 'build-preload.cjs')], { cwd: root, stdio: 'inherit' });
  const { createServer } = await import('vite');
  const server = await createServer({ configFile: path.join(root, 'vite.config.mjs') });
  await server.listen();
  server.printUrls();
  if (process.argv.includes('--server-only')) {
    console.log('Server-only mode: no Electron window was launched.');
    for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, async () => { await server.close(); process.exit(0); });
    return;
  }
  const env = { ...process.env, ELECTRON_RENDERER_URL: 'http://127.0.0.1:5173' };
  delete env.ELECTRON_RUN_AS_NODE;
  let child;
  try { child = spawn(electronPath(), [root], { cwd: root, env, stdio: 'inherit', windowsHide: true }); }
  catch (error) { await server.close(); throw error; }
  child.on('error', async error => { console.error(error); await server.close(); process.exitCode = 1; });
  child.on('exit', async code => { await server.close(); process.exitCode = code || 0; });
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill());
})().catch(error => { console.error(error); process.exitCode = 1; });
