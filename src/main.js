const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs').promises;
const convert = require('heic-convert');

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

// Function to convert HEIC to PNG and move original to subfolder
async function convertHeicToPng(heicPath, originalFolder) {
  try {
    const inputBuffer = await fs.readFile(heicPath);
    const outputBuffer = await convert({
      buffer: inputBuffer,
      format: 'PNG',
      quality: 1 // Maximum quality
    });
    
    // Create the PNG file path (same directory, same name, .png extension)
    const pngPath = heicPath.replace(/\.heic$/i, '.png');
    
    // Write the converted PNG file
    await fs.writeFile(pngPath, outputBuffer);
    
    // Move the original HEIC file to the "Original_HEIC_Files" subfolder
    const heicFilename = path.basename(heicPath);
    const newHeicPath = path.join(originalFolder, heicFilename);
    await fs.rename(heicPath, newHeicPath);
    
    console.log(`Converted HEIC to PNG: ${heicPath} -> ${pngPath}`);
    console.log(`Moved original HEIC to: ${newHeicPath}`);
    return { pngPath, movedHeicPath: newHeicPath };
  } catch (error) {
    console.error(`Error converting HEIC file ${heicPath}:`, error);
    return null;
  }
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

// Preset management
const presetFile = path.join(app.getPath('userData'), 'photo-sorter-presets.json');

ipcMain.handle('save-preset', async (event, presetName, presetData) => {
  try {
    let presets = {};
    
    // Try to load existing presets
    try {
      const data = await fs.readFile(presetFile, 'utf8');
      presets = JSON.parse(data);
    } catch (error) {
      // File doesn't exist yet, start with empty object
      console.log('Creating new presets file');
    }
    
    // Add the new preset
    presets[presetName] = {
      ...presetData,
      lastModified: new Date().toISOString()
    };
    
    // Save back to file
    await fs.writeFile(presetFile, JSON.stringify(presets, null, 2));
    console.log(`Preset "${presetName}" saved successfully`);
    return true;
  } catch (error) {
    console.error('Error saving preset:', error);
    return false;
  }
});

ipcMain.handle('load-presets', async (event) => {
  try {
    const data = await fs.readFile(presetFile, 'utf8');
    const presets = JSON.parse(data);
    return presets;
  } catch (error) {
    console.log('No presets file found or error reading presets');
    return {};
  }
});

ipcMain.handle('delete-preset', async (event, presetName) => {
  try {
    const data = await fs.readFile(presetFile, 'utf8');
    const presets = JSON.parse(data);
    
    if (presets[presetName]) {
      delete presets[presetName];
      await fs.writeFile(presetFile, JSON.stringify(presets, null, 2));
      console.log(`Preset "${presetName}" deleted successfully`);
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error deleting preset:', error);
    return false;
  }
});

ipcMain.handle('convert-heic-files', async (event, folderPath) => {
  try {
    const files = await fs.readdir(folderPath);
    const heicFiles = files.filter(file => {
      const ext = path.extname(file).toLowerCase();
      return ext === '.heic' || ext === '.heif';
    });
    
    if (heicFiles.length === 0) {
      return {
        totalFiles: 0,
        convertedCount: 0,
        results: []
      };
    }
    
    // Create the "Original_HEIC_Files" subfolder
    const originalFolder = path.join(folderPath, 'Original_HEIC_Files');
    await fs.mkdir(originalFolder, { recursive: true });
    
    const conversionResults = [];
    let convertedCount = 0;
    
    for (const heicFile of heicFiles) {
      const heicPath = path.join(folderPath, heicFile);
      const result = await convertHeicToPng(heicPath, originalFolder);
      
      if (result) {
        conversionResults.push({
          original: heicPath,
          converted: result.pngPath,
          movedTo: result.movedHeicPath,
          success: true
        });
        convertedCount++;
      } else {
        conversionResults.push({
          original: heicPath,
          converted: null,
          movedTo: null,
          success: false
        });
      }
    }
    
    return {
      totalFiles: heicFiles.length,
      convertedCount: convertedCount,
      originalFolder: originalFolder,
      results: conversionResults
    };
  } catch (error) {
    console.error('Error converting HEIC files:', error);
    return {
      totalFiles: 0,
      convertedCount: 0,
      results: [],
      error: error.message
    };
  }
});