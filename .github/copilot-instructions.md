<!-- PhotoSorter Electron App Project Instructions -->

# PhotoSorter - Electron Photo Organization App

This is an Electron desktop application for macOS designed to help organize large photo collections by sorting them into categorized folders using keyboard shortcuts.

## Project Features
- Start screen for selecting source photo folder
- Configuration of destination folders with keyboard shortcuts
- Photo sorting interface displaying images one by one
- Keyboard shortcuts for quick photo categorization
- File system operations for moving/copying photos

## Development Guidelines
- Target platform: macOS
- Framework: Electron with HTML/CSS/JavaScript
- File operations: Node.js fs module
- UI: Modern web technologies for cross-platform compatibility
- Keyboard handling: Global electron shortcuts and web event listeners

## Architecture
- Main process: Electron app lifecycle and file system operations
- Renderer process: UI components for start screen and sorting interface
- IPC communication between main and renderer processes