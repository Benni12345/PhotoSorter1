class PhotoSorter {
    constructor() {
        this.selectedFolder = null;
        this.selectedDestinationFolder = null;
        this.destinationFolders = [];
        this.images = [];
        this.currentImageIndex = 0;
        this.sortingStats = {};
        this.undoStack = []; // Track actions for undo
        
        this.initializeElements();
        this.bindEvents();
        this.loadPresetsFromStorage();
    }
    
    initializeElements() {
        // Start screen elements
        this.startScreen = document.getElementById('startScreen');
        this.sortingScreen = document.getElementById('sortingScreen');
        this.completionScreen = document.getElementById('completionScreen');
        
        // Preset elements
        this.presetSelect = document.getElementById('presetSelect');
        this.loadPresetBtn = document.getElementById('loadPresetBtn');
        this.savePresetBtn = document.getElementById('savePresetBtn');
        this.deletePresetBtn = document.getElementById('deletePresetBtn');
        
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
        this.undoBtn = document.getElementById('undoBtn');
        this.skipBtn = document.getElementById('skipBtn');
        this.backBtn = document.getElementById('backBtn');
        this.progressFill = document.querySelector('.progress-fill');
        this.progressText = document.querySelector('.progress-text');
        
        // Completion screen elements
        this.sortingStats = document.getElementById('sortingStats');
        this.newSessionBtn = document.getElementById('newSessionBtn');
        this.exitBtn = document.getElementById('exitBtn');
        
        // Modal elements
        this.presetModal = document.getElementById('presetModal');
        this.presetNameInput = document.getElementById('presetNameInput');
        this.savePresetOkBtn = document.getElementById('savePresetOkBtn');
        this.savePresetCancelBtn = document.getElementById('savePresetCancelBtn');
    }
    
    bindEvents() {
        // Preset events
        this.presetSelect.addEventListener('change', () => this.onPresetSelectionChange());
        this.loadPresetBtn.addEventListener('click', () => this.loadSelectedPreset());
        this.savePresetBtn.addEventListener('click', () => this.showSavePresetDialog());
        this.deletePresetBtn.addEventListener('click', () => this.deleteSelectedPreset());
        
        // Start screen events
        this.selectFolderBtn.addEventListener('click', () => this.selectFolder());
        this.convertHeicBtn.addEventListener('click', () => this.convertHeicFiles());
        this.selectDestinationBtn.addEventListener('click', () => this.selectDestinationFolder());
        this.addFolderBtn.addEventListener('click', () => this.addDestinationFolder());
        this.startSortingBtn.addEventListener('click', () => this.startSorting());
        
        // Sorting screen events
        this.undoBtn.addEventListener('click', () => this.undoLastAction());
        this.skipBtn.addEventListener('click', () => this.skipCurrentImage());
        this.backBtn.addEventListener('click', () => this.backToSetup());
        
        // Completion screen events
        this.newSessionBtn.addEventListener('click', () => this.startNewSession());
        this.exitBtn.addEventListener('click', () => this.exitApp());
        
        // Modal events
        this.savePresetOkBtn.addEventListener('click', () => this.handleSavePresetOk());
        this.savePresetCancelBtn.addEventListener('click', () => this.handleSavePresetCancel());
        
        // Close modal on ESC key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.presetModal.style.display === 'flex') {
                this.handleSavePresetCancel();
            }
        });
        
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
        
        // Modal input events
        this.presetNameInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.handleSavePresetOk();
            }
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
        
        // Enable/disable save preset button based on configuration
        const canSavePreset = hasFolder && hasDestinations;
        this.savePresetBtn.disabled = !canSavePreset;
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
            this.undoStack = []; // Reset undo stack
            this.destinationFolders.forEach(folder => {
                this.sortingStats[folder.name] = 0;
            });
            this.sortingStats.skipped = 0;
            
            // Switch to sorting screen
            this.showScreen('sorting');
            this.renderSortingScreen();
            this.updateUndoButton(); // Initialize undo button state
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
        
        // Stop and reset any currently playing video
        this.stopCurrentVideo();
        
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
                // Track this action for undo
                const undoAction = {
                    type: 'sort',
                    media: currentMedia,
                    destinationFolder: destinationFolder,
                    fromIndex: this.currentImageIndex,
                    timestamp: Date.now()
                };
                this.undoStack.push(undoAction);
                
                // Keep only the last 10 actions to prevent memory issues
                if (this.undoStack.length > 10) {
                    this.undoStack.shift();
                }
                
                this.sortingStats[destinationFolder.name]++;
                this.updateUndoButton();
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
        // Track skip action for undo
        const currentMedia = this.images[this.currentImageIndex];
        const undoAction = {
            type: 'skip',
            media: currentMedia,
            fromIndex: this.currentImageIndex,
            timestamp: Date.now()
        };
        this.undoStack.push(undoAction);
        
        // Keep only the last 10 actions
        if (this.undoStack.length > 10) {
            this.undoStack.shift();
        }
        
        this.sortingStats.skipped++;
        this.updateUndoButton();
        this.nextImage();
    }
    
    stopCurrentVideo() {
        // Pause and reset the video if it's currently playing
        if (this.currentVideo && !this.currentVideo.paused) {
            this.currentVideo.pause();
        }
        // Reset video to beginning
        if (this.currentVideo) {
            this.currentVideo.currentTime = 0;
            this.currentVideo.src = ''; // Clear the source to fully stop it
        }
    }
    
    toggleVideoPlayback() {
        // Only toggle playback if a video is currently displayed
        if (this.currentVideo && this.currentVideo.style.display === 'block' && this.currentVideo.src) {
            if (this.currentVideo.paused) {
                this.currentVideo.play().catch(error => {
                    console.error('Error playing video:', error);
                });
            } else {
                this.currentVideo.pause();
            }
        }
    }

    nextImage() {
        this.currentImageIndex++;
        this.displayCurrentImage();
    }
    
    updateUndoButton() {
        this.undoBtn.disabled = this.undoStack.length === 0;
    }
    
    async undoLastAction() {
        if (this.undoStack.length === 0) {
            return;
        }
        
        const lastAction = this.undoStack.pop();
        
        if (lastAction.type === 'sort') {
            try {
                // Move the file back to the original location
                const fileName = lastAction.media.name;
                const currentPath = `${lastAction.destinationFolder.path}/${fileName}`;
                const originalPath = lastAction.media.path;
                
                const success = await window.electronAPI.movePhoto(currentPath, originalPath.substring(0, originalPath.lastIndexOf('/')));
                
                if (success) {
                    // Update statistics
                    this.sortingStats[lastAction.destinationFolder.name]--;
                    
                    // Go back to the previous image
                    this.currentImageIndex = lastAction.fromIndex;
                    this.displayCurrentImage();
                    
                    this.updateUndoButton();
                    
                    // Show feedback
                    this.showUndoFeedback();
                } else {
                    alert('Error undoing action. The file may have been moved or deleted.');
                    // Re-add the action to the stack since it failed
                    this.undoStack.push(lastAction);
                }
            } catch (error) {
                console.error('Error undoing action:', error);
                alert('Error undoing action. Please try again.');
                // Re-add the action to the stack since it failed
                this.undoStack.push(lastAction);
            }
        } else if (lastAction.type === 'skip') {
            // Undo skip action - just go back to the previous image
            this.sortingStats.skipped--;
            this.currentImageIndex = lastAction.fromIndex;
            this.displayCurrentImage();
            this.showUndoFeedback();
        }
        
        this.updateUndoButton();
    }
    
    showUndoFeedback() {
        // Temporarily change the undo button text to show feedback
        const originalText = this.undoBtn.textContent;
        this.undoBtn.textContent = 'Undone!';
        this.undoBtn.style.background = '#28a745';
        
        setTimeout(() => {
            this.undoBtn.textContent = originalText;
            this.undoBtn.style.background = '';
        }, 1000);
    }
    
    completeSorting() {
        this.stopCurrentVideo();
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
        
        // Handle Ctrl+Z for undo
        if ((event.ctrlKey || event.metaKey) && key === 'z') {
            event.preventDefault();
            this.undoLastAction();
            return;
        }
        
        // Handle enter for skip
        if (key === 'enter') {
            event.preventDefault();
            this.skipCurrentImage();
            return;
        }
        
        // Handle space for video play/pause
        if (key === ' ') {
            event.preventDefault();
            this.toggleVideoPlayback();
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
        this.stopCurrentVideo();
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
        this.presetSelect.value = '';
        this.onPresetSelectionChange();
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
    
    // Preset Management Methods
    async loadPresetsFromStorage() {
        try {
            const presets = await window.electronAPI.loadPresets();
            this.populatePresetSelect(presets);
        } catch (error) {
            console.error('Error loading presets:', error);
        }
    }
    
    populatePresetSelect(presets) {
        // Clear existing options except the first one
        this.presetSelect.innerHTML = '<option value="">Select a preset...</option>';
        
        // Add preset options
        Object.keys(presets).forEach(presetName => {
            const option = document.createElement('option');
            option.value = presetName;
            option.textContent = presetName;
            this.presetSelect.appendChild(option);
        });
    }
    
    onPresetSelectionChange() {
        const hasSelection = this.presetSelect.value !== '';
        this.loadPresetBtn.disabled = !hasSelection;
        this.deletePresetBtn.disabled = !hasSelection;
        
        // Enable save button if we have any configuration
        const hasConfig = this.selectedFolder && this.destinationFolders.length > 0;
        this.savePresetBtn.disabled = !hasConfig;
    }
    
    async loadSelectedPreset() {
        const presetName = this.presetSelect.value;
        if (!presetName) return;
        
        try {
            const presets = await window.electronAPI.loadPresets();
            const preset = presets[presetName];
            
            if (preset) {
                // Load source folder
                this.selectedFolder = preset.selectedFolder;
                this.selectedFolderDisplay.textContent = preset.selectedFolder;
                
                // Show conversion section if folder is selected
                if (this.selectedFolder) {
                    this.conversionSection.style.display = 'block';
                    this.conversionStatus.textContent = '';
                }
                
                // Load destination folders
                this.destinationFolders = [...preset.destinationFolders];
                this.renderDestinationFolders();
                
                // Update validation
                this.validateForm();
                
                alert(`Preset "${presetName}" loaded successfully!`);
            }
        } catch (error) {
            console.error('Error loading preset:', error);
            alert('Error loading preset. Please try again.');
        }
    }
    
    showSavePresetDialog() {
        // Show the custom modal
        this.presetNameInput.value = '';
        this.presetModal.style.display = 'flex';
        this.presetNameInput.focus();
    }
    
    handleSavePresetOk() {
        const presetName = this.presetNameInput.value.trim();
        
        if (presetName) {
            this.presetModal.style.display = 'none';
            this.saveCurrentPreset(presetName);
        } else {
            alert('Please enter a preset name.');
        }
    }
    
    handleSavePresetCancel() {
        this.presetModal.style.display = 'none';
        this.presetNameInput.value = '';
    }
    
    async saveCurrentPreset(presetName) {
        if (!this.selectedFolder || this.destinationFolders.length === 0) {
            alert('Please configure a source folder and at least one destination folder before saving.');
            return;
        }
        
        const presetData = {
            selectedFolder: this.selectedFolder,
            destinationFolders: [...this.destinationFolders]
        };
        
        try {
            const success = await window.electronAPI.savePreset(presetName, presetData);
            if (success) {
                alert(`Preset "${presetName}" saved successfully!`);
                // Reload the preset list
                await this.loadPresetsFromStorage();
                // Select the newly saved preset
                this.presetSelect.value = presetName;
                this.onPresetSelectionChange();
            } else {
                alert('Error saving preset. Please try again.');
            }
        } catch (error) {
            console.error('Error saving preset:', error);
            alert('Error saving preset. Please try again.');
        }
    }
    
    async deleteSelectedPreset() {
        const presetName = this.presetSelect.value;
        if (!presetName) return;
        
        const confirmed = confirm(`Are you sure you want to delete the preset "${presetName}"?`);
        if (confirmed) {
            try {
                const success = await window.electronAPI.deletePreset(presetName);
                if (success) {
                    alert(`Preset "${presetName}" deleted successfully!`);
                    // Reload the preset list
                    await this.loadPresetsFromStorage();
                    this.onPresetSelectionChange();
                } else {
                    alert('Error deleting preset. Please try again.');
                }
            } catch (error) {
                console.error('Error deleting preset:', error);
                alert('Error deleting preset. Please try again.');
            }
        }
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new PhotoSorter();
});