/**
 * Gemini Keyboard Shortcuts - Background Script
 * Handles storage management and communication between content script and options page
 */

(function() {
    'use strict';
    
    // Default configuration
    const DEFAULT_CONFIG = {
        focusKey: 'i',
        modifiers: {
            ctrl: false,
            alt: false,
            shift: false,
            meta: false
        }
    };
    
    // Debug logging
    const DEBUG = true;
    function log(...args) {
        if (DEBUG) console.log('[Gemini Shortcuts Background]', ...args);
    }
    
    /**
     * Initialize default settings if they don't exist
     */
    async function initializeSettings() {
        try {
            // Try sync storage first
            const result = await browser.storage.sync.get('shortcutConfig');
            if (!result.shortcutConfig) {
                await browser.storage.sync.set({ shortcutConfig: DEFAULT_CONFIG });
                log('Initialized default settings in sync storage:', DEFAULT_CONFIG);
            } else {
                log('Existing settings found in sync storage:', result.shortcutConfig);
            }
        } catch (syncError) {
            log('Sync storage failed, trying local storage:', syncError.message);
            // Fallback to local storage if sync fails
            try {
                const localResult = await browser.storage.local.get('shortcutConfig');
                if (!localResult.shortcutConfig) {
                    await browser.storage.local.set({ shortcutConfig: DEFAULT_CONFIG });
                    log('Initialized default settings in local storage:', DEFAULT_CONFIG);
                } else {
                    log('Existing settings found in local storage:', localResult.shortcutConfig);
                }
            } catch (localError) {
                log('Both sync and local storage failed:', localError.message);
                log('Extension will use default configuration without persistence');
            }
        }
    }
    
    /**
     * Get current shortcut configuration with robust error handling
     */
    async function getShortcutConfig() {
        try {
            // Try sync storage first
            const result = await browser.storage.sync.get('shortcutConfig');
            if (result.shortcutConfig) {
                log('Retrieved config from sync storage');
                return result.shortcutConfig;
            }
        } catch (syncError) {
            log('Sync storage get failed:', syncError.message);
        }

        try {
            // Fallback to local storage
            const localResult = await browser.storage.local.get('shortcutConfig');
            if (localResult.shortcutConfig) {
                log('Retrieved config from local storage');
                return localResult.shortcutConfig;
            }
        } catch (localError) {
            log('Local storage get failed:', localError.message);
        }

        log('No stored config found, using default');
        return DEFAULT_CONFIG;
    }
    
    /**
     * Save configuration with robust error handling
     */
    async function saveShortcutConfig(newConfig) {
        let syncSuccess = false;
        let localSuccess = false;
        let errors = [];

        // Try to save to sync storage
        try {
            await browser.storage.sync.set({ shortcutConfig: newConfig });
            syncSuccess = true;
            log('Saved config to sync storage');
        } catch (syncError) {
            errors.push(`Sync storage: ${syncError.message}`);
            log('Failed to save to sync storage:', syncError.message);
        }

        // Try to save to local storage
        try {
            await browser.storage.local.set({ shortcutConfig: newConfig });
            localSuccess = true;
            log('Saved config to local storage');
        } catch (localError) {
            errors.push(`Local storage: ${localError.message}`);
            log('Failed to save to local storage:', localError.message);
        }

        if (!syncSuccess && !localSuccess) {
            throw new Error(`Storage failed: ${errors.join(', ')}`);
        }

        return { syncSuccess, localSuccess, errors };
    }

    /**
     * Handle messages from content script and options page
     */
    browser.runtime.onMessage.addListener(async (message) => {
        log('Received message:', message);

        switch (message.type) {
            case 'GET_SHORTCUT_CONFIG':
                try {
                    const config = await getShortcutConfig();
                    return Promise.resolve(config);
                } catch (error) {
                    log('Error getting config:', error);
                    return Promise.resolve(DEFAULT_CONFIG);
                }

            case 'UPDATE_SHORTCUT_CONFIG':
                try {
                    const newConfig = message.config;

                    // Validate the configuration
                    if (!newConfig.focusKey || typeof newConfig.focusKey !== 'string') {
                        throw new Error('Invalid focus key');
                    }

                    // Save configuration with robust error handling
                    const saveResult = await saveShortcutConfig(newConfig);

                    log('Updated shortcut configuration:', newConfig);
                    log('Save result:', saveResult);

                    // Notify all content scripts about the change
                    const tabs = await browser.tabs.query({ url: "*://gemini.google.com/*" });
                    for (const tab of tabs) {
                        try {
                            await browser.tabs.sendMessage(tab.id, {
                                type: 'SHORTCUT_CONFIG_UPDATED',
                                config: newConfig
                            });
                        } catch (error) {
                            // Tab might not have content script loaded, ignore
                            log('Could not notify tab:', tab.id, error.message);
                        }
                    }

                    return Promise.resolve({
                        success: true,
                        saveResult: saveResult
                    });
                } catch (error) {
                    log('Error updating config:', error);
                    return Promise.resolve({ success: false, error: error.message });
                }
                
            case 'VALIDATE_SHORTCUT':
                try {
                    const { key, modifiers } = message;
                    const conflicts = validateShortcut(key, modifiers);
                    return Promise.resolve({ valid: conflicts.length === 0, conflicts });
                } catch (error) {
                    log('Error validating shortcut:', error);
                    return Promise.resolve({ valid: false, conflicts: ['Validation error'] });
                }
                
            default:
                log('Unknown message type:', message.type);
                return Promise.resolve({ error: 'Unknown message type' });
        }
    });
    
    /**
     * Validate shortcut to prevent conflicts with common browser shortcuts
     */
    function validateShortcut(key, modifiers) {
        const conflicts = [];
        const keyLower = key.toLowerCase();
        
        // Common browser shortcuts to avoid
        const browserShortcuts = [
            // Navigation
            { key: 'f', ctrl: true, description: 'Find in page' },
            { key: 'l', ctrl: true, description: 'Address bar' },
            { key: 't', ctrl: true, description: 'New tab' },
            { key: 'w', ctrl: true, description: 'Close tab' },
            { key: 'r', ctrl: true, description: 'Reload page' },
            { key: 'n', ctrl: true, description: 'New window' },
            { key: 'd', ctrl: true, description: 'Bookmark page' },
            { key: 'h', ctrl: true, description: 'History' },
            { key: 'j', ctrl: true, description: 'Downloads' },
            { key: 'u', ctrl: true, description: 'View source' },
            { key: 'p', ctrl: true, description: 'Print' },
            { key: 's', ctrl: true, description: 'Save page' },
            { key: 'o', ctrl: true, description: 'Open file' },
            
            // Editing
            { key: 'a', ctrl: true, description: 'Select all' },
            { key: 'c', ctrl: true, description: 'Copy' },
            { key: 'v', ctrl: true, description: 'Paste' },
            { key: 'x', ctrl: true, description: 'Cut' },
            { key: 'z', ctrl: true, description: 'Undo' },
            { key: 'y', ctrl: true, description: 'Redo' },
            
            // Function keys
            { key: 'f1', description: 'Help' },
            { key: 'f5', description: 'Reload' },
            { key: 'f11', description: 'Fullscreen' },
            { key: 'f12', description: 'Developer tools' },
            
            // Special combinations
            { key: 'tab', alt: true, description: 'Switch applications' },
            { key: 'f4', alt: true, description: 'Close window' },
        ];
        
        // Check against known browser shortcuts
        for (const shortcut of browserShortcuts) {
            if (shortcut.key === keyLower) {
                const modifierMatch = (
                    (!!shortcut.ctrl === !!modifiers.ctrl) &&
                    (!!shortcut.alt === !!modifiers.alt) &&
                    (!!shortcut.shift === !!modifiers.shift) &&
                    (!!shortcut.meta === !!modifiers.meta)
                );
                
                if (modifierMatch) {
                    conflicts.push(`Conflicts with browser shortcut: ${shortcut.description}`);
                }
            }
        }
        
        // Warn about potentially problematic combinations
        if (modifiers.ctrl && modifiers.alt && modifiers.shift) {
            conflicts.push('Too many modifiers may be difficult to use');
        }
        
        // Check for reserved keys
        const reservedKeys = ['escape', 'tab', 'enter', 'space'];
        if (reservedKeys.includes(keyLower) && !modifiers.ctrl && !modifiers.alt && !modifiers.meta) {
            conflicts.push(`Key '${key}' is reserved and should be used with modifiers`);
        }
        
        return conflicts;
    }
    
    /**
     * Handle extension startup
     */
    browser.runtime.onStartup.addListener(() => {
        log('Extension started');
        initializeSettings();
    });
    
    /**
     * Handle extension installation
     */
    browser.runtime.onInstalled.addListener((details) => {
        log('Extension installed/updated:', details.reason);
        initializeSettings();
        
        if (details.reason === 'install') {
            // Open options page on first install
            browser.runtime.openOptionsPage();
        }
    });
    
    // Initialize on script load
    initializeSettings();
    
})();
