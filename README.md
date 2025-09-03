# Gemini Keyboard Shortcuts Firefox Extension

A Firefox browser extension that adds configurable keyboard shortcuts to Google Gemini's web interface.

## Features

- **🎯 Configurable Shortcuts**: Customize your own keyboard shortcut to focus Gemini's input field
- **⚙️ Settings Page**: Easy-to-use options page for configuring your preferred key combination
- **🛡️ Conflict Detection**: Built-in validation to prevent conflicts with browser shortcuts
- **🧠 Smart Activation**: Only works when you're not already typing in an input field
- **📍 Cursor Positioning**: Automatically positions the cursor at the end of existing text
- **💾 Sync Settings**: Your preferences sync across Firefox instances
- **🔄 Default Fallback**: Works with 'i' key by default, just like the original

## Installation

### Method 1: Temporary Installation (for testing)

1. Open Firefox and navigate to `about:debugging`
2. Click "This Firefox" in the left sidebar
3. Click "Load Temporary Add-on..."
4. Navigate to the extension folder and select `manifest.json`
5. The extension will be loaded temporarily until Firefox is restarted

### Method 2: Permanent Installation (development)

1. Open Firefox and navigate to `about:config`
2. Search for `xpinstall.signatures.required` and set it to `false` (for development only)
3. Package the extension as a .xpi file or use web-ext tool
4. Install the packaged extension

## Configuration

### First Time Setup
1. After installation, the extension will automatically open the settings page
2. Configure your preferred keyboard shortcut (default is `i`)
3. Save your settings

### Changing Your Shortcut
1. Right-click the extension icon and select "Options" or go to `about:addons`
2. Find "Gemini Keyboard Shortcuts" and click "Options"
3. Press your desired key combination in the input field
4. Optionally add modifier keys (Ctrl, Alt, Shift, Cmd/Win)
5. Click "Save Settings"

## Usage

1. Navigate to [gemini.google.com](https://gemini.google.com)
2. When you're **not currently typing in any input field**, press your configured shortcut
3. The cursor will automatically focus on Gemini's main text input area
4. Start typing your prompt immediately

### ⚠️ Important Behavior Notes

- **When NOT focused in any input**: Your shortcut will focus Gemini's input field
- **When already focused in ANY input field**: Your shortcut key will type normally (no shortcut activation)
- This prevents interference with normal typing and ensures shortcuts work as expected

## How It Works

The extension:
- Monitors for your configured key combination on Gemini pages
- Checks that no input fields are currently focused
- Validates shortcuts to prevent browser conflicts
- Finds Gemini's text input using multiple CSS selectors
- Focuses the input and positions the cursor at the end of existing text
- Syncs your settings across Firefox instances

## Target Element

The extension looks for Gemini's input element using these selectors:
- `.ql-editor.textarea.new-input-ui`
- `.ql-editor[contenteditable="true"][role="textbox"]`
- `[aria-label="Enter a prompt here"]`
- `.ql-editor`

## Shortcut Examples

### Recommended Shortcuts
- `i` - Simple and vim-like (default)
- `f` - F for "focus"
- `g` - G for "Gemini"
- `Ctrl + I` - With modifier for safety
- `Alt + F` - Alt + Focus
- `Shift + Space` - Spacebar with modifier

### Shortcuts to Avoid
- `Ctrl + F` (Find in page)
- `Ctrl + T` (New tab)
- `Ctrl + W` (Close tab)
- `Alt + Tab` (Switch applications)
- `F5` (Reload page)

## Troubleshooting

### Extension Not Working
If the extension doesn't work:
1. Make sure you're on a Gemini page (gemini.google.com)
2. Check that your shortcut is properly configured in settings
3. Ensure no input fields are currently focused
4. Verify your shortcut doesn't conflict with browser shortcuts
5. Try refreshing the page
6. Check the browser console for any error messages

### Storage/Settings Issues
If you can't save settings or see storage errors:
1. ✅ **Fixed**: Extension now includes explicit addon ID for storage API
2. Reload the extension in `about:debugging` if needed
3. Refresh the options page after reloading the extension
4. Settings should persist across browser restarts
5. See [DEVELOPMENT.md](DEVELOPMENT.md) for detailed troubleshooting

### Common Error Messages
- **"Storage API will not work with temporary addon ID"**: ✅ Fixed in v1.1
- **"Extension context invalidated"**: Refresh the options page
- **Settings don't persist**: Check if Firefox Sync is working, extension falls back to local storage

## Development

To modify the extension:
1. Edit the files in this directory
2. Reload the extension in `about:debugging`
3. Test your changes on Gemini

### Files Structure

- `manifest.json` - Extension configuration and permissions (includes addon ID for storage API)
- `background.js` - Settings management and message handling
- `content.js` - Main functionality and keyboard handling
- `options.html` - Settings page interface
- `options.js` - Settings page functionality
- `options.css` - Settings page styling
- `README.md` - This documentation file
- `DEVELOPMENT.md` - Development guide and storage API troubleshooting
- `INSTALL.md` - Installation instructions

## Browser Compatibility

This extension is designed for Firefox and uses Manifest V2. For Chrome compatibility, the manifest would need to be updated to Manifest V3.

## License

This project is open source. Feel free to modify and distribute as needed.
