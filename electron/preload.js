const { contextBridge } = require('electron');

// Expose minimal safe API to renderer
contextBridge.exposeInMainWorld('electronAPI', {
  isElectron: true,
  platform: process.platform,
});
