# PhotoSorter - Electron Photo Organization App

A desktop application for macOS that helps you quickly organize large photo collections by sorting them into categorized folders using keyboard shortcuts.

## Features

- **Easy Setup**: Select your source photo folder and configure destination folders with custom keyboard shortcuts
- **Fast Sorting**: Display photos one by one and sort them instantly using keyboard keys
- **Batch Organization**: Process hundreds or thousands of photos efficiently
- **Progress Tracking**: See your sorting progress in real-time
- **Statistics**: Review how many photos were sorted into each category

## How to Use

### 1. Start Screen
- Click "Choose Folder" to select the folder containing your photos to sort
- Add destination folders by entering a name and assigning a keyboard shortcut (1-9, 0, Q-P)
- Each folder gets its own key for quick sorting
- Click "Start Sorting" when ready

### 2. Sorting Screen
- Photos are displayed one by one in full size
- Press the assigned key to move the current photo to that folder
- Press **Space** to skip a photo (leaves it in the original folder)
- Progress bar shows how many photos you've processed

### 3. Completion
- View statistics of how many photos were sorted into each folder
- Option to start a new sorting session or exit

## Installation & Running

### Prerequisites
- Node.js (v16 or higher)
- macOS (optimized for Mac, but should work on other platforms)

### Install Dependencies
```bash
npm install
```

### Run the Application
```bash
npm start
```

### Development Mode (with DevTools)
```bash
npm run dev
```

### Build for Distribution
```bash
npm run build
```

## Keyboard Shortcuts

During sorting, you can use:
- **1-9, 0**: Number keys for folders
- **Q, W, E, R, T, Y, U, I, O, P**: Letter keys for additional folders
- **Space**: Skip current photo
- **Mouse Click**: Click on folder buttons as alternative to keyboard

## File Organization

The app creates new folders in the same parent directory as your source folder:
```
/Your/Photos/Folder/
├── Original photos...
├── Sorted_Family/     (photos moved here when pressing assigned key)
├── Sorted_Vacation/   (photos moved here when pressing assigned key)
└── Sorted_Work/       (photos moved here when pressing assigned key)
```

## Supported Media Formats

### Image Formats
- JPEG (.jpg, .jpeg)
- PNG (.png)
- GIF (.gif)
- BMP (.bmp)
- WebP (.webp)
- TIFF (.tiff, .tif)
- HEIC/HEIF (.heic, .heif) - Apple's modern format
- RAW formats (.raw, .cr2, .nef, .arw, .dng, .orf, .rw2, .pef, .srw, .raf, .3fr, .fff, .dcr, .kdc, .srf, .mrw, .nrw, .x3f, .erf, .mef, .mos, .crw)
- Other formats (.psd, .xcf, .svg, .ico, .icns)

### Video Formats
- MP4 (.mp4)
- MOV (.mov) - Apple QuickTime
- AVI (.avi)
- MKV (.mkv)
- Other formats (.flv, .wmv, .m4v, .3gp, .webm, .ogv, .mts, .m2ts, .ts, .vob, .asf, .rm, .rmvb, .divx, .xvid, .f4v, .swf, .mpg, .mpeg, .m1v, .m2v, .mpe, .mpv, .mp2, .m4p, .m4b)

## Tips for Efficient Sorting

1. **Plan your categories**: Think about your main photo categories before starting
2. **Use memorable keys**: Assign keys that make sense (F for Family, V for Vacation, etc.)
3. **Start small**: Try with a smaller folder first to get used to the workflow
4. **Take breaks**: Sorting large collections can be tiring, take regular breaks

## Development

### Project Structure
```
src/
├── main.js           # Electron main process
├── preload.js        # Security bridge between main and renderer
├── index.html        # Main UI
├── styles/
│   └── main.css      # Application styles
└── js/
    └── app.js        # Application logic and UI handling
```

### Technologies Used
- **Electron**: Cross-platform desktop app framework
- **HTML/CSS/JavaScript**: Frontend technologies
- **Node.js**: File system operations
- **Modern CSS**: Responsive design with blur effects and animations

## License

MIT License - feel free to modify and distribute as needed.

## Contributing

This is a personal project, but suggestions and improvements are welcome!