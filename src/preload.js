const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  selectFolder: () => ipcRenderer.invoke('select-folder'),
  getImages: (folderPath) => ipcRenderer.invoke('get-images', folderPath),
  movePhoto: (sourcePath, destinationFolder) => ipcRenderer.invoke('move-photo', sourcePath, destinationFolder),
  createFolder: (folderPath) => ipcRenderer.invoke('create-folder', folderPath),
  convertHeicFiles: (folderPath) => ipcRenderer.invoke('convert-heic-files', folderPath)
});