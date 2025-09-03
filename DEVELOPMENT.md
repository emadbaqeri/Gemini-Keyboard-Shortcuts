# 🛠️ Development Guide - Firefox Extension Storage API

This guide explains how to handle the Firefox storage API during development and production, including the addon ID requirement.

## 🚨 Storage API Issue & Solution

### The Problem
Firefox extensions using the storage API (`browser.storage.sync` or `browser.storage.local`) require a permanent addon ID. Without it, you'll see this error:

```
Error saving settings: The storage API will not work with a temporary addon ID. 
Please add an explicit addon ID to your manifest. 
For more information see https://mzl.la/3lPk1aE.
```

### The Solution
We've added an explicit addon ID to `manifest.json`:

```json
{
  "browser_specific_settings": {
    "gecko": {
      "id": "gemini-keyboard-shortcuts@example.com"
    }
  }
}
```

## 🔧 Development vs Production

### Development (Temporary Loading)
When loading the extension temporarily via `about:debugging`:

1. **✅ Storage API Works**: With the explicit addon ID, storage functions properly
2. **✅ Settings Persist**: Your configurations survive browser restarts
3. **✅ Sync Storage**: Settings can sync across Firefox instances (if signed in)
4. **⚠️ Extension ID**: The ID remains consistent during development

### Production (Permanent Installation)
For production releases:

1. **📦 Packaging**: The addon ID ensures consistent behavior
2. **🔄 Updates**: Settings persist across extension updates
3. **🌐 Distribution**: Ready for Firefox Add-ons store or self-distribution
4. **🔒 Security**: Stable ID prevents storage conflicts

## 🎯 Testing Storage Functionality

### Basic Storage Test
1. Load the extension in Firefox (`about:debugging`)
2. Open the options page (should open automatically)
3. Configure a custom shortcut (e.g., 'f' or 'Ctrl+I')
4. Click "Save Settings"
5. ✅ Should see: "Settings saved successfully! 🎉"

### Persistence Test
1. Save a custom shortcut
2. Close Firefox completely
3. Restart Firefox
4. Open the options page again
5. ✅ Your custom shortcut should still be configured

### Sync Test (if signed into Firefox)
1. Configure shortcut on one Firefox instance
2. Sign into Firefox Sync on another device/profile
3. Install the extension on the second instance
4. ✅ Settings should sync automatically

## 🐛 Troubleshooting Storage Issues

### Error: "addon ID" related
**Cause**: Missing or invalid addon ID in manifest
**Solution**: Ensure `browser_specific_settings.gecko.id` is present in manifest.json

### Error: "Extension context invalidated"
**Cause**: Extension was reloaded while options page was open
**Solution**: Refresh the options page and try again

### Settings Don't Persist
**Cause**: Storage API failure or browser restrictions
**Solution**: Check browser console for detailed error messages

### Sync Storage Not Working
**Cause**: Firefox Sync disabled or storage quota exceeded
**Solution**: Extension falls back to local storage automatically

## 📝 Storage Implementation Details

### Robust Error Handling
Our implementation includes:

```javascript
// Try sync storage first, fallback to local
async function saveShortcutConfig(newConfig) {
    let syncSuccess = false;
    let localSuccess = false;
    
    try {
        await browser.storage.sync.set({ shortcutConfig: newConfig });
        syncSuccess = true;
    } catch (syncError) {
        // Log error, continue to local storage
    }
    
    try {
        await browser.storage.local.set({ shortcutConfig: newConfig });
        localSuccess = true;
    } catch (localError) {
        // Log error
    }
    
    // At least one storage method must succeed
    if (!syncSuccess && !localSuccess) {
        throw new Error('All storage methods failed');
    }
}
```

### Storage Priority
1. **Primary**: `browser.storage.sync` (syncs across devices)
2. **Fallback**: `browser.storage.local` (device-specific)
3. **Default**: In-memory configuration (session-only)

## 🔄 Development Workflow

### Initial Setup
1. Clone/download the extension
2. Open Firefox and go to `about:debugging`
3. Click "This Firefox" → "Load Temporary Add-on"
4. Select `manifest.json` from the extension directory
5. ✅ Extension loads with working storage API

### Making Changes
1. Edit extension files
2. Go back to `about:debugging`
3. Click "Reload" next to your extension
4. ⚠️ If options page is open, refresh it after reloading
5. Test your changes

### Testing Storage
1. Always test saving/loading settings after changes
2. Test with browser restart to verify persistence
3. Check browser console for any storage errors
4. Verify fallback behavior works correctly

## 🚀 Production Deployment

### Before Release
1. ✅ Verify addon ID is set in manifest.json
2. ✅ Test storage functionality thoroughly
3. ✅ Test on clean Firefox profile
4. ✅ Verify settings persist across restarts
5. ✅ Test error handling scenarios

### Addon ID Best Practices
- Use a unique, descriptive ID
- Format: `extension-name@domain.com`
- Keep it consistent across versions
- Don't change it after release (breaks user settings)

### Distribution Options
1. **Firefox Add-ons Store**: Official distribution (recommended)
2. **Self-hosting**: Direct .xpi file distribution
3. **Enterprise**: Internal distribution via policies

## 💡 Tips for Developers

### Development Environment
- Use Firefox Developer Edition for better debugging tools
- Enable extension debugging in `about:config`
- Use browser console to monitor storage operations
- Test with both sync enabled/disabled

### Common Pitfalls
- ❌ Forgetting to add addon ID (causes storage errors)
- ❌ Not handling storage failures gracefully
- ❌ Assuming sync storage always works
- ❌ Not testing persistence across browser restarts

### Best Practices
- ✅ Always include explicit addon ID
- ✅ Implement robust error handling
- ✅ Provide fallback storage options
- ✅ Give users feedback about storage status
- ✅ Test thoroughly in development environment

## 📚 Additional Resources

- [Firefox Extension Storage API](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/API/storage)
- [Manifest.json browser_specific_settings](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/browser_specific_settings)
- [Firefox Add-on Development](https://extensionworkshop.com/)
- [Storage API Troubleshooting](https://mzl.la/3lPk1aE)

---

This extension now handles storage robustly and works in both development and production environments! 🎉
