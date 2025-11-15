const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs').promises;

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    titleBarStyle: 'hiddenInset',
    show: false
  });

  mainWindow.loadFile('src/index.html');
  
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // Development tools
  if (process.argv.includes('--dev')) {
    mainWindow.webContents.openDevTools();
  }
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// IPC handlers
ipcMain.handle('select-folder', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory'],
    message: 'Select folder containing photos to sort'
  });
  
  if (!result.canceled && result.filePaths.length > 0) {
    return result.filePaths[0];
  }
  return null;
});

ipcMain.handle('get-images', async (event, folderPath) => {
  try {
    const files = await fs.readdir(folderPath);
    const mediaExtensions = [
      // Image formats
      '.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp', '.tiff', '.tif',
      '.heic', '.heif', '.raw', '.cr2', '.nef', '.arw', '.dng', '.orf', 
      '.rw2', '.pef', '.srw', '.raf', '.3fr', '.fff', '.dcr', '.kdc',
      '.srf', '.mrw', '.nrw', '.x3f', '.erf', '.mef', '.mos', '.crw',
      '.psd', '.xcf', '.svg', '.ico', '.icns',
      // Video formats
      '.mp4', '.mov', '.avi', '.mkv', '.flv', '.wmv', '.m4v', '.3gp',
      '.webm', '.ogv', '.mts', '.m2ts', '.ts', '.vob', '.asf', '.rm',
      '.rmvb', '.divx', '.xvid', '.f4v', '.swf', '.mpg', '.mpeg',
      '.m1v', '.m2v', '.mpe', '.mpv', '.mp2', '.m4p', '.m4b'
    ];
    
    const mediaFiles = files.filter(file => {
      const ext = path.extname(file).toLowerCase();
      return mediaExtensions.includes(ext);
    }).map(file => {
      const extension = path.extname(file).toLowerCase();
      return {
        name: file,
        path: path.join(folderPath, file),
        type: getMediaType(extension),
        isUnsupported: ['.heic', '.heif', '.raw', '.cr2', '.nef', '.arw', '.dng', '.orf', '.rw2', '.pef', '.srw', '.raf', '.3fr', '.fff', '.dcr', '.kdc', '.srf', '.mrw', '.nrw', '.x3f', '.erf', '.mef', '.mos', '.crw', '.psd', '.xcf'].includes(extension)
      };
    });
    
    return mediaFiles;
  } catch (error) {
    console.error('Error reading media files:', error);
    return [];
  }
});

// Helper function to determine media type
function getMediaType(extension) {
  const videoExtensions = [
    '.mp4', '.mov', '.avi', '.mkv', '.flv', '.wmv', '.m4v', '.3gp',
    '.webm', '.ogv', '.mts', '.m2ts', '.ts', '.vob', '.asf', '.rm',
    '.rmvb', '.divx', '.xvid', '.f4v', '.swf', '.mpg', '.mpeg',
    '.m1v', '.m2v', '.mpe', '.mpv', '.mp2', '.m4p', '.m4b'
  ];
  
  return videoExtensions.includes(extension.toLowerCase()) ? 'video' : 'image';
}

ipcMain.handle('move-photo', async (event, sourcePath, destinationFolder) => {
  try {
    // Create destination folder if it doesn't exist
    await fs.mkdir(destinationFolder, { recursive: true });
    
    const fileName = path.basename(sourcePath);
    const destinationPath = path.join(destinationFolder, fileName);
    
    // Move the file
    await fs.rename(sourcePath, destinationPath);
    return true;
  } catch (error) {
    console.error('Error moving photo:', error);
    return false;
  }
});

ipcMain.handle('create-folder', async (event, folderPath) => {
  try {
    await fs.mkdir(folderPath, { recursive: true });
    return true;
  } catch (error) {
    console.error('Error creating folder:', error);
    return false;
  }
});