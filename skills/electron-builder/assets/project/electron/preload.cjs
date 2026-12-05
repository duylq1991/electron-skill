const { contextBridge, ipcRenderer } = require('electron');
const { IPC } = require('../shared/ipc-contracts.cjs');
// Bundled to one file so the sandbox never needs arbitrary require capabilities.
contextBridge.exposeInMainWorld('notes', {
  read: () => ipcRenderer.invoke(IPC.read),
  save: text => ipcRenderer.invoke(IPC.write, text),
  close: text => ipcRenderer.invoke(IPC.close, text),
  onClose: callback => {
    const listener = () => callback(); ipcRenderer.on(IPC.closing, listener);
    return () => ipcRenderer.removeListener(IPC.closing, listener);
  }
});
