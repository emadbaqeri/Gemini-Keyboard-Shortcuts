# 🚀 Gemini Keyboard Shortcuts Extension - Development Setup

Welcome to the Gemini Keyboard Shortcuts Firefox Extension! This guide will help you install and test the configurable keyboard shortcuts extension in development mode.

## 📁 Extension Files

This extension includes the following files:

- ✅ `manifest.json` - Extension configuration (includes addon ID for storage API)
- ✅ `background.js` - Settings management and message handling
- ✅ `content.js` - Main functionality and keyboard handling
- ✅ `options.html` - Settings page interface
- ✅ `options.js` - Settings page functionality
- ✅ `options.css` - Settings page styling
- ✅ `README.md` - Documentation
- ✅ `DEVELOPMENT.md` - Development guide and storage troubleshooting
- ✅ `test-storage.html` - Storage API test page
- ✅ `icons/` - Icon directory

## 🔧 Installation Instructions

Follow these steps to install the extension in Firefox for development:

### Step 1: Open Firefox Developer Mode
1. Open Firefox browser
2. Navigate to `about:debugging` in the address bar
3. Click **"This Firefox"** in the left sidebar

### Step 2: Load the Extension
1. Click **"Load Temporary Add-on..."** button
2. Navigate to this project directory
3. Select the `manifest.json` file
4. The extension will be loaded temporarily

> **Note:** Temporary add-ons are removed when Firefox is restarted. You'll need to reload the extension each time you restart the browser during development.

## 🎯 Testing the Extension

Once installed, test the extension functionality:

### Initial Setup
1. After installation, the extension should automatically open the settings page
2. Configure your preferred keyboard shortcut (default is `i`)
3. Click "Save Settings"

### Basic Test
1. Navigate to [https://gemini.google.com](https://gemini.google.com)
2. Make sure no input fields are currently focused
3. Press your configured keyboard shortcut
4. The cursor should automatically focus on Gemini's input field

### Settings Test
1. Right-click the extension icon and select "Options"
2. Try different key combinations in the settings
3. Test conflict detection by trying browser shortcuts like Ctrl+F
4. Save your preferred shortcut and test it on Gemini

If these tests work correctly, the extension is functioning properly!

### 🔧 Storage API Fix
**Version 1.1** includes a fix for the storage API error:
- ✅ **Fixed:** "The storage API will not work with a temporary addon ID"
- ✅ **Added:** Explicit addon ID in manifest.json
- ✅ **Enhanced:** Robust error handling and fallback storage
- ✅ **Improved:** User feedback about storage status

If you encounter any storage-related issues, see [DEVELOPMENT.md](DEVELOPMENT.md) for detailed troubleshooting.

## 🐛 Debugging

If you encounter issues, use Firefox's developer tools for debugging:

### Enable Debug Console
1. Open Firefox Developer Tools by pressing **F12**
2. Click on the **Console** tab
3. Look for messages starting with `[Gemini Shortcuts]`

### Common Issues
- **Extension not loading:** Check that you selected the correct `manifest.json` file
- **Keyboard shortcut not working:** Ensure you're on the Gemini website and no input fields are focused
- **Console errors:** Check the browser console for JavaScript errors

## 🔄 Development Workflow

During development:

1. Make changes to your extension files
2. Go back to `about:debugging`
3. Click **"Reload"** next to your extension to apply changes
4. Test your changes on the Gemini website

## ✨ You're Ready!

Your extension is now installed and ready for testing and development. Happy coding!

---

For more information, see the [README.md](README.md) file.
