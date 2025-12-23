const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  selectFolder: () => ipcRenderer.invoke('select-folder'),
  getImages: (folderPath) => ipcRenderer.invoke('get-images', folderPath),
  movePhoto: (sourcePath, destinationFolder) => ipcRenderer.invoke('move-photo', sourcePath, destinationFolder),
  createFolder: (folderPath) => ipcRenderer.invoke('create-folder', folderPath),
  convertHeicFiles: (folderPath) => ipcRenderer.invoke('convert-heic-files', folderPath),
  savePreset: (presetName, presetData) => ipcRenderer.invoke('save-preset', presetName, presetData),
  loadPresets: () => ipcRenderer.invoke('load-presets'),
  deletePreset: (presetName) => ipcRenderer.invoke('delete-preset', presetName)
});