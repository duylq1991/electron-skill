const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('node:path');
const { IPC } = require('../shared/ipc-contracts.cjs');
const { dataDirectory } = require('./core/data-path.cjs');
const { createNotesRepository } = require('./domains/notes/notes.repository.cjs');
const { createNotesService } = require('./domains/notes/notes.service.cjs');
const pkg = require('../package.json');
app.setName(pkg.productName);
let window, quitting = false, loaded = false;
const locked = app.requestSingleInstanceLock();
if (!locked) app.quit();
else {
  app.on('second-instance', () => { if (window && !window.isDestroyed()) { window.restore(); window.focus(); } });
  app.whenReady().then(async () => {
    const notes = createNotesService(createNotesRepository(dataDirectory(app, pkg.name)));
    window = new BrowserWindow({ width: 900, height: 700, webPreferences: {
      preload: path.join(__dirname, '../dist/preload.cjs'), contextIsolation: true, nodeIntegration: false, sandbox: true
    } });
    window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    window.webContents.on('will-navigate', event => event.preventDefault());
    const trusted = event => {
      if (event.sender !== window.webContents || event.senderFrame !== window.webContents.mainFrame) throw new Error('Invalid IPC sender');
    };
    const handle = (channel, method) => ipcMain.handle(channel, async (event, ...args) => {
      try {
        trusted(event);
        const data = await method(...args);
        if (!app.isPackaged) console.log(`IPC ${channel}: completed`);
        return { ok: true, data };
      }
      catch (error) {
        console.error(`IPC ${channel}:`, error);
        return { ok: false, code: error.code === 'VALIDATION_ERROR' ? error.code : 'INTERNAL_ERROR',
          message: error.code === 'VALIDATION_ERROR' ? error.message : 'Không thể thực hiện. Hãy thử lại.' };
      }
    });
    handle(IPC.read, () => notes.read());
    handle(IPC.write, text => notes.save(text));
    handle(IPC.close, async text => { if (text !== null) await notes.save(text); quitting = true; app.quit(); return null; });
    window.on('close', event => {
      if (quitting || !loaded) return;
      event.preventDefault(); window.webContents.send(IPC.closing);
    });
    const devURL = process.env.ELECTRON_RENDERER_URL;
    if (devURL && !app.isPackaged) {
      const url = new URL(devURL);
      if (url.protocol !== 'http:' || url.hostname !== '127.0.0.1') throw new Error('Development URL must be loopback.');
      await window.loadURL(devURL);
    } else await window.loadFile(path.join(__dirname, '../dist/renderer/index.html'));
    loaded = true;
    console.log('Electron main: renderer loaded; desktop interaction still requires verification.');
  }).catch(error => { console.error(error); app.exit(1); });
  app.on('before-quit', () => { quitting = true; });
  app.on('window-all-closed', () => app.quit());
}
