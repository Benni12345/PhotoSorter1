class PhotoSorter {
    constructor() {
        this.selectedFolder = null;
        this.selectedDestinationFolder = null;
        this.destinationFolders = [];
        this.images = [];
        this.currentImageIndex = 0;
        this.sortingStats = {};
        
        this.initializeElements();
        this.bindEvents();
    }
    
    initializeElements() {
        // Start screen elements
        this.startScreen = document.getElementById('startScreen');
        this.sortingScreen = document.getElementById('sortingScreen');
        this.completionScreen = document.getElementById('completionScreen');
        
        this.selectFolderBtn = document.getElementById('selectFolderBtn');
        this.selectedFolderDisplay = document.getElementById('selectedFolder');
        this.conversionSection = document.getElementById('conversionSection');
        this.convertHeicBtn = document.getElementById('convertHeicBtn');
        this.conversionStatus = document.getElementById('conversionStatus');
        this.selectDestinationBtn = document.getElementById('selectDestinationBtn');
        this.selectedDestinationDisplay = document.getElementById('selectedDestination');
        this.keyInput = document.getElementById('keyInput');
        this.addFolderBtn = document.getElementById('addFolderBtn');
        this.foldersList = document.getElementById('foldersList');
        this.startSortingBtn = document.getElementById('startSortingBtn');
        
        // Sorting screen elements
        this.currentImage = document.getElementById('currentImage');
        this.currentVideo = document.getElementById('currentVideo');
        this.unsupportedPreview = document.getElementById('unsupportedPreview');
        this.imageName = document.getElementById('imageName');
        this.imageIndex = document.getElementById('imageIndex');
        this.mediaType = document.getElementById('mediaType');
        this.keyButtons = document.getElementById('keyButtons');
        this.skipBtn = document.getElementById('skipBtn');
        this.backBtn = document.getElementById('backBtn');
        this.progressFill = document.querySelector('.progress-fill');
        this.progressText = document.querySelector('.progress-text');
        
        // Completion screen elements
        this.sortingStats = document.getElementById('sortingStats');
        this.newSessionBtn = document.getElementById('newSessionBtn');
        this.exitBtn = document.getElementById('exitBtn');
    }
    
    bindEvents() {
        // Start screen events
        this.selectFolderBtn.addEventListener('click', () => this.selectFolder());
        this.convertHeicBtn.addEventListener('click', () => this.convertHeicFiles());
        this.selectDestinationBtn.addEventListener('click', () => this.selectDestinationFolder());
        this.addFolderBtn.addEventListener('click', () => this.addDestinationFolder());
        this.startSortingBtn.addEventListener('click', () => this.startSorting());
        
        // Sorting screen events
        this.skipBtn.addEventListener('click', () => this.skipCurrentImage());
        this.backBtn.addEventListener('click', () => this.backToSetup());
        
        // Completion screen events
        this.newSessionBtn.addEventListener('click', () => this.startNewSession());
        this.exitBtn.addEventListener('click', () => this.exitApp());
        
        // Keyboard events
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
        
        // Input events
        this.keyInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addDestinationFolder();
            }
        });
        
        this.keyInput.addEventListener('input', (e) => {
            // Convert to lowercase and validate
            e.target.value = e.target.value.toLowerCase();
            this.validateForm();
        });
    }
    
    async selectFolder() {
        try {
            const folderPath = await window.electronAPI.selectFolder();
            if (folderPath) {
                this.selectedFolder = folderPath;
                this.selectedFolderDisplay.textContent = folderPath;
                this.conversionSection.style.display = 'block';
                this.conversionStatus.textContent = '';
                this.validateForm();
            }
        } catch (error) {
            console.error('Error selecting folder:', error);
            alert('Error selecting folder. Please try again.');
        }
    }
    
    async convertHeicFiles() {
        if (!this.selectedFolder) {
            alert('Please select a folder first.');
            return;
        }
        
        // Disable button and show processing status
        this.convertHeicBtn.disabled = true;
        this.conversionStatus.textContent = 'Converting HEIC files to PNG...';
        this.conversionStatus.className = 'conversion-status processing';
        
        try {
            const result = await window.electronAPI.convertHeicFiles(this.selectedFolder);
            
            if (result.error) {
                this.conversionStatus.textContent = `Error: ${result.error}`;
                this.conversionStatus.className = 'conversion-status error';
            } else if (result.totalFiles === 0) {
                this.conversionStatus.textContent = 'No HEIC files found in this folder.';
                this.conversionStatus.className = 'conversion-status';
            } else {
                let message = `Converted ${result.convertedCount} of ${result.totalFiles} HEIC files to PNG.`;
                if (result.convertedCount > 0) {
                    message += ` Original HEIC files moved to "Original_HEIC_Files" folder.`;
                }
                this.conversionStatus.textContent = message;
                this.conversionStatus.className = 'conversion-status success';
                
                if (result.convertedCount < result.totalFiles) {
                    const failedCount = result.totalFiles - result.convertedCount;
                    this.conversionStatus.textContent += ` ${failedCount} files failed to convert.`;
                }
            }
        } catch (error) {
            console.error('Error converting HEIC files:', error);
            this.conversionStatus.textContent = 'Error converting HEIC files. Please try again.';
            this.conversionStatus.className = 'conversion-status error';
        } finally {
            // Re-enable button
            this.convertHeicBtn.disabled = false;
        }
    }

    async selectDestinationFolder() {
        try {
            const folderPath = await window.electronAPI.selectFolder();
            if (folderPath) {
                this.selectedDestinationFolder = folderPath;
                const folderName = folderPath.split('/').pop();
                this.selectedDestinationDisplay.textContent = `Selected: ${folderName} (${folderPath})`;
                this.validateForm();
            }
        } catch (error) {
            console.error('Error selecting destination folder:', error);
            alert('Error selecting destination folder. Please try again.');
        }
    }
    
    addDestinationFolder() {
        if (!this.selectedDestinationFolder) {
            alert('Please select a destination folder first.');
            return;
        }
        
        const selectedKey = this.keyInput.value.trim().toLowerCase();
        
        if (!selectedKey) {
            alert('Please enter a keyboard shortcut.');
            return;
        }
        
        // Validate key (allow alphanumeric only)
        if (!/^[a-z0-9]$/.test(selectedKey)) {
            alert('Please enter a single letter (a-z) or number (0-9).');
            return;
        }
        
        // Check if key is already used
        if (this.destinationFolders.find(f => f.key === selectedKey)) {
            alert(`Key "${selectedKey.toUpperCase()}" is already assigned to another folder.`);
            return;
        }
        
        // Check if folder path is already used
        if (this.destinationFolders.find(f => f.path === this.selectedDestinationFolder)) {
            alert('This folder has already been added.');
            return;
        }
        
        const folderName = this.selectedDestinationFolder.split('/').pop();
        
        const folder = {
            name: folderName,
            key: selectedKey,
            path: this.selectedDestinationFolder
        };
        
        this.destinationFolders.push(folder);
        this.renderDestinationFolders();
        
        // Clear inputs
        this.selectedDestinationFolder = null;
        this.selectedDestinationDisplay.textContent = '';
        this.keyInput.value = '';
        
        this.validateForm();
    }
    
    removeDestinationFolder(index) {
        this.destinationFolders.splice(index, 1);
        this.renderDestinationFolders();
        this.validateForm();
    }
    
    renderDestinationFolders() {
        this.foldersList.innerHTML = '';
        
        this.destinationFolders.forEach((folder, index) => {
            const folderItem = document.createElement('div');
            folderItem.className = 'folder-item';
            
            folderItem.innerHTML = `
                <div class="folder-info">
                    <span class="folder-key">${folder.key.toUpperCase()}</span>
                    <span class="folder-name">${folder.name}</span>
                </div>
                <button class="remove-folder" onclick="app.removeDestinationFolder(${index})">Remove</button>
            `;
            
            this.foldersList.appendChild(folderItem);
        });
    }
    
    validateForm() {
        const hasFolder = this.selectedFolder !== null;
        const hasDestinations = this.destinationFolders.length > 0;
        
        this.startSortingBtn.disabled = !(hasFolder && hasDestinations);
        
        // Enable/disable add button based on whether we have both destination folder and key
        this.addFolderBtn.disabled = !(this.selectedDestinationFolder && this.keyInput.value.trim());
    }
    
    async startSorting() {
        if (!this.selectedFolder || this.destinationFolders.length === 0) {
            alert('Please select a source folder and add at least one destination folder.');
            return;
        }
        
        // Load media files from selected folder
        try {
            this.images = await window.electronAPI.getImages(this.selectedFolder);
            
            if (this.images.length === 0) {
                alert('No images or videos found in the selected folder.');
                return;
            }
            
            // Ensure all destination folders exist
            for (const folder of this.destinationFolders) {
                await window.electronAPI.createFolder(folder.path);
            }
            
            // Initialize sorting
            this.currentImageIndex = 0;
            this.sortingStats = {};
            this.destinationFolders.forEach(folder => {
                this.sortingStats[folder.name] = 0;
            });
            this.sortingStats.skipped = 0;
            
            // Switch to sorting screen
            this.showScreen('sorting');
            this.renderSortingScreen();
            this.displayCurrentImage();
            
        } catch (error) {
            console.error('Error starting sorting:', error);
            alert('Error loading images. Please check the folder and try again.');
        }
    }
    
    renderSortingScreen() {
        // Create key buttons
        this.keyButtons.innerHTML = '';
        
        this.destinationFolders.forEach(folder => {
            const button = document.createElement('div');
            button.className = 'key-button';
            button.dataset.key = folder.key;
            
            button.innerHTML = `
                <div class="key-display">${folder.key.toUpperCase()}</div>
                <div class="folder-label">${folder.name}</div>
            `;
            
            button.addEventListener('click', () => this.sortCurrentImage(folder));
            this.keyButtons.appendChild(button);
        });
    }
    
    displayCurrentImage() {
        if (this.currentImageIndex >= this.images.length) {
            this.completeSorting();
            return;
        }

        const currentMedia = this.images[this.currentImageIndex];
        const mediaType = this.getMediaType(currentMedia.name);
        
        // Hide all display elements first
        this.currentImage.style.display = 'none';
        this.currentVideo.style.display = 'none';
        this.unsupportedPreview.style.display = 'none';
        
        // Check if this is an unsupported format
        if (currentMedia.isUnsupported) {
            // Display unsupported format placeholder
            this.unsupportedPreview.style.display = 'flex';
            const extension = currentMedia.name.split('.').pop().toUpperCase();
            this.unsupportedPreview.querySelector('.unsupported-text p').textContent = `${extension} file preview not available`;
        } else if (mediaType === 'video') {
            // Display video
            this.currentVideo.src = `file://${currentMedia.path}`;
            this.currentVideo.style.display = 'block';
            this.currentVideo.load(); // Reload the video element
        } else {
            // Display image
            this.currentImage.src = `file://${currentMedia.path}`;
            this.currentImage.style.display = 'block';
            
            // Add error handler for images that fail to load
            this.currentImage.onerror = () => {
                this.currentImage.style.display = 'none';
                this.unsupportedPreview.style.display = 'flex';
                const extension = currentMedia.name.split('.').pop().toUpperCase();
                this.unsupportedPreview.querySelector('.unsupported-text p').textContent = `${extension} file preview failed`;
            };
        }
        
        // Update info
        this.imageName.textContent = currentMedia.name;
        this.imageIndex.textContent = `File ${this.currentImageIndex + 1} of ${this.images.length}`;
        this.mediaType.textContent = `(${mediaType.toUpperCase()})`;
        
        // Update progress
        const progress = ((this.currentImageIndex) / this.images.length) * 100;
        this.progressFill.style.width = `${progress}%`;
        this.progressText.textContent = `${this.currentImageIndex} / ${this.images.length}`;
    }
    
    getMediaType(filename) {
        const extension = filename.split('.').pop().toLowerCase();
        const videoExtensions = [
            'mp4', 'mov', 'avi', 'mkv', 'flv', 'wmv', 'm4v', '3gp',
            'webm', 'ogv', 'mts', 'm2ts', 'ts', 'vob', 'asf', 'rm',
            'rmvb', 'divx', 'xvid', 'f4v', 'swf', 'mpg', 'mpeg',
            'm1v', 'm2v', 'mpe', 'mpv', 'mp2', 'm4p', 'm4b'
        ];
        
        return videoExtensions.includes(extension) ? 'video' : 'image';
    }    async sortCurrentImage(destinationFolder) {
        if (this.currentImageIndex >= this.images.length) return;
        
        const currentMedia = this.images[this.currentImageIndex];
        
        try {
            const success = await window.electronAPI.movePhoto(currentMedia.path, destinationFolder.path);
            
            if (success) {
                this.sortingStats[destinationFolder.name]++;
                this.nextImage();
            } else {
                alert('Error moving file. Please try again.');
            }
        } catch (error) {
            console.error('Error sorting media file:', error);
            alert('Error sorting file. Please try again.');
        }
    }
    
    skipCurrentImage() {
        this.sortingStats.skipped++;
        this.nextImage();
    }
    
    nextImage() {
        this.currentImageIndex++;
        this.displayCurrentImage();
    }
    
    completeSorting() {
        this.renderCompletionStats();
        this.showScreen('completion');
    }
    
    renderCompletionStats() {
        this.sortingStats.innerHTML = '';
        
        // Create stats display
        let statsHTML = '<h3>Sorting Results</h3>';
        
        this.destinationFolders.forEach(folder => {
            const count = this.sortingStats[folder.name] || 0;
            statsHTML += `
                <div class="stat-item">
                    <span class="stat-folder">${folder.name}</span>
                    <span class="stat-count">${count}</span>
                </div>
            `;
        });
        
        if (this.sortingStats.skipped > 0) {
            statsHTML += `
                <div class="stat-item">
                    <span class="stat-folder">Skipped</span>
                    <span class="stat-count">${this.sortingStats.skipped}</span>
                </div>
            `;
        }
        
        this.sortingStats.innerHTML = statsHTML;
    }
    
    handleKeyPress(event) {
        // Only handle keys when on sorting screen
        if (!this.sortingScreen.classList.contains('active')) return;
        
        const key = event.key.toLowerCase();
        
        // Handle space for skip
        if (key === ' ') {
            event.preventDefault();
            this.skipCurrentImage();
            return;
        }
        
        // Handle destination folder keys
        const destinationFolder = this.destinationFolders.find(f => f.key === key);
        if (destinationFolder) {
            event.preventDefault();
            
            // Visual feedback
            const button = this.keyButtons.querySelector(`[data-key="${key}"]`);
            if (button) {
                button.classList.add('pressed');
                setTimeout(() => button.classList.remove('pressed'), 150);
            }
            
            this.sortCurrentImage(destinationFolder);
        }
    }
    
    backToSetup() {
        this.showScreen('start');
        this.currentImageIndex = 0;
        this.images = [];
    }
    
    startNewSession() {
        // Reset everything
        this.selectedFolder = null;
        this.selectedDestinationFolder = null;
        this.destinationFolders = [];
        this.images = [];
        this.currentImageIndex = 0;
        this.sortingStats = {};
        
        // Reset UI
        this.selectedFolderDisplay.textContent = '';
        this.conversionSection.style.display = 'none';
        this.conversionStatus.textContent = '';
        this.selectedDestinationDisplay.textContent = '';
        this.keyInput.value = '';
        this.renderDestinationFolders();
        this.validateForm();
        
        this.showScreen('start');
    }
    
    exitApp() {
        window.close();
    }
    
    showScreen(screenName) {
        // Hide all screens
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        
        // Show requested screen
        switch (screenName) {
            case 'start':
                this.startScreen.classList.add('active');
                break;
            case 'sorting':
                this.sortingScreen.classList.add('active');
                break;
            case 'completion':
                this.completionScreen.classList.add('active');
                break;
        }
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new PhotoSorter();
});