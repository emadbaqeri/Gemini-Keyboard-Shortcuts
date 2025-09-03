/**
 * Gemini Keyboard Shortcuts - Options Page Script
 * Handles user interactions and settings management
 */

(function() {
    'use strict';
    
    // DOM elements
    let shortcutInput;
    let currentShortcutText;
    let modifierCheckboxes;
    let validationFeedback;
    let statusMessage;
    let saveButton;
    let resetButton;
    let testButton;
    let clearButton;
    
    // Current configuration
    let currentConfig = {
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
        if (DEBUG) console.log('[Gemini Shortcuts Options]', ...args);
    }
    
    /**
     * Initialize the options page
     */
    function init() {
        log('Initializing options page');
        
        // Get DOM elements
        shortcutInput = document.getElementById('shortcut-input');
        currentShortcutText = document.getElementById('current-shortcut-text');
        validationFeedback = document.getElementById('validation-feedback');
        statusMessage = document.getElementById('status-message');
        saveButton = document.getElementById('save-settings');
        resetButton = document.getElementById('reset-settings');
        testButton = document.getElementById('test-shortcut');
        clearButton = document.getElementById('clear-shortcut');
        
        modifierCheckboxes = {
            ctrl: document.getElementById('ctrl-modifier'),
            alt: document.getElementById('alt-modifier'),
            shift: document.getElementById('shift-modifier'),
            meta: document.getElementById('meta-modifier')
        };
        
        // Set up event listeners
        setupEventListeners();
        
        // Load current settings
        loadSettings();
        
        // Update meta key name based on platform
        updateMetaKeyName();
    }
    
    /**
     * Set up all event listeners
     */
    function setupEventListeners() {
        // Shortcut input
        shortcutInput.addEventListener('keydown', handleShortcutInput);
        shortcutInput.addEventListener('focus', () => {
            shortcutInput.placeholder = 'Press any key combination...';
        });
        shortcutInput.addEventListener('blur', () => {
            shortcutInput.placeholder = 'Press keys to set shortcut...';
        });
        
        // Modifier checkboxes
        Object.values(modifierCheckboxes).forEach(checkbox => {
            checkbox.addEventListener('change', handleModifierChange);
        });
        
        // Action buttons
        saveButton.addEventListener('click', saveSettings);
        resetButton.addEventListener('click', resetSettings);
        testButton.addEventListener('click', testShortcut);
        clearButton.addEventListener('click', clearShortcut);
        
        // Prevent form submission
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && e.target !== shortcutInput) {
                e.preventDefault();
            }
        });
    }
    
    /**
     * Handle shortcut input keydown
     */
    function handleShortcutInput(event) {
        event.preventDefault();
        event.stopPropagation();
        
        // Ignore modifier-only presses
        if (['Control', 'Alt', 'Shift', 'Meta', 'Cmd', 'Command'].includes(event.key)) {
            return;
        }
        
        // Get the key and modifiers
        const key = event.key.toLowerCase();
        const modifiers = {
            ctrl: event.ctrlKey,
            alt: event.altKey,
            shift: event.shiftKey,
            meta: event.metaKey
        };
        
        // Update the configuration
        currentConfig.focusKey = key;
        currentConfig.modifiers = modifiers;
        
        // Update UI
        updateModifierCheckboxes(modifiers);
        updateShortcutDisplay();
        validateCurrentShortcut();
        
        log('Shortcut captured:', { key, modifiers });
    }
    
    /**
     * Handle modifier checkbox changes
     */
    function handleModifierChange() {
        // Update modifiers from checkboxes
        currentConfig.modifiers = {
            ctrl: modifierCheckboxes.ctrl.checked,
            alt: modifierCheckboxes.alt.checked,
            shift: modifierCheckboxes.shift.checked,
            meta: modifierCheckboxes.meta.checked
        };
        
        updateShortcutDisplay();
        validateCurrentShortcut();
    }
    
    /**
     * Update modifier checkboxes to match current config
     */
    function updateModifierCheckboxes(modifiers) {
        modifierCheckboxes.ctrl.checked = modifiers.ctrl;
        modifierCheckboxes.alt.checked = modifiers.alt;
        modifierCheckboxes.shift.checked = modifiers.shift;
        modifierCheckboxes.meta.checked = modifiers.meta;
    }
    
    /**
     * Update the shortcut display
     */
    function updateShortcutDisplay() {
        const parts = [];
        
        if (currentConfig.modifiers.ctrl) parts.push('Ctrl');
        if (currentConfig.modifiers.alt) parts.push('Alt');
        if (currentConfig.modifiers.shift) parts.push('Shift');
        if (currentConfig.modifiers.meta) parts.push(navigator.platform.includes('Mac') ? 'Cmd' : 'Win');
        
        parts.push(currentConfig.focusKey.toUpperCase());
        
        const shortcutText = parts.join(' + ');
        currentShortcutText.textContent = shortcutText;
        shortcutInput.value = shortcutText;
    }
    
    /**
     * Validate the current shortcut
     */
    async function validateCurrentShortcut() {
        try {
            const response = await browser.runtime.sendMessage({
                type: 'VALIDATE_SHORTCUT',
                key: currentConfig.focusKey,
                modifiers: currentConfig.modifiers
            });
            
            if (response.valid) {
                showValidationMessage('Shortcut looks good! 👍', 'success');
            } else {
                showValidationMessage(response.conflicts.join('<br>'), 'warning');
            }
        } catch (error) {
            log('Error validating shortcut:', error);
            showValidationMessage('Could not validate shortcut', 'error');
        }
    }
    
    /**
     * Show validation message
     */
    function showValidationMessage(message, type) {
        validationFeedback.innerHTML = message;
        validationFeedback.className = `validation-feedback ${type}`;
    }
    
    /**
     * Load settings from storage
     */
    async function loadSettings() {
        try {
            const config = await browser.runtime.sendMessage({ type: 'GET_SHORTCUT_CONFIG' });
            currentConfig = config;
            
            updateModifierCheckboxes(config.modifiers);
            updateShortcutDisplay();
            validateCurrentShortcut();
            
            log('Settings loaded:', config);
        } catch (error) {
            log('Error loading settings:', error);
            showStatusMessage('Error loading settings', 'error');
        }
    }
    
    /**
     * Save settings to storage with detailed feedback
     */
    async function saveSettings() {
        try {
            saveButton.disabled = true;
            saveButton.textContent = '💾 Saving...';

            const response = await browser.runtime.sendMessage({
                type: 'UPDATE_SHORTCUT_CONFIG',
                config: currentConfig
            });

            if (response.success) {
                let message = 'Settings saved successfully! 🎉';

                // Provide detailed feedback about storage methods
                if (response.saveResult) {
                    const { syncSuccess, localSuccess, errors } = response.saveResult;
                    if (syncSuccess && localSuccess) {
                        message += '<br><small>✅ Saved to both sync and local storage</small>';
                    } else if (syncSuccess) {
                        message += '<br><small>✅ Saved to sync storage (will sync across devices)</small>';
                    } else if (localSuccess) {
                        message += '<br><small>⚠️ Saved to local storage only (won\'t sync across devices)</small>';
                        if (errors.length > 0) {
                            message += `<br><small>Sync storage issue: ${errors[0]}</small>`;
                        }
                    }
                }

                showStatusMessage(message, 'success');
                log('Settings saved:', currentConfig);
            } else {
                let errorMessage = `Error saving settings: ${response.error}`;

                // Provide helpful guidance for common errors
                if (response.error.includes('addon ID')) {
                    errorMessage += '<br><small>💡 This might be because you\'re using a temporary extension. Try reloading the extension or check the manifest.json file.</small>';
                } else if (response.error.includes('storage')) {
                    errorMessage += '<br><small>💡 Storage API issue. Your settings may not persist across browser sessions.</small>';
                }

                showStatusMessage(errorMessage, 'error');
            }
        } catch (error) {
            log('Error saving settings:', error);
            let errorMessage = 'Error communicating with extension background script';

            if (error.message.includes('Extension context invalidated')) {
                errorMessage += '<br><small>💡 Extension was reloaded. Please refresh this page and try again.</small>';
            }

            showStatusMessage(errorMessage, 'error');
        } finally {
            saveButton.disabled = false;
            saveButton.textContent = '💾 Save Settings';
        }
    }
    
    /**
     * Reset settings to default
     */
    function resetSettings() {
        if (confirm('Reset to default shortcut (i)? This will overwrite your current settings.')) {
            currentConfig = {
                focusKey: 'i',
                modifiers: {
                    ctrl: false,
                    alt: false,
                    shift: false,
                    meta: false
                }
            };
            
            updateModifierCheckboxes(currentConfig.modifiers);
            updateShortcutDisplay();
            validateCurrentShortcut();
            
            showStatusMessage('Settings reset to default', 'success');
            log('Settings reset to default');
        }
    }
    
    /**
     * Test the current shortcut
     */
    function testShortcut() {
        const shortcutText = currentShortcutText.textContent;
        showStatusMessage(`Test your shortcut: Press "${shortcutText}" on a Gemini page to see if it works!`, 'success');
        
        // Open Gemini in a new tab for testing
        browser.tabs.create({ url: 'https://gemini.google.com' });
    }
    
    /**
     * Clear the current shortcut
     */
    function clearShortcut() {
        shortcutInput.value = '';
        shortcutInput.focus();
        showValidationMessage('Press a key combination to set a new shortcut', 'success');
    }
    
    /**
     * Show status message
     */
    function showStatusMessage(message, type) {
        statusMessage.innerHTML = message;
        statusMessage.className = `status-message ${type}`;
        
        // Auto-hide success messages after 3 seconds
        if (type === 'success') {
            setTimeout(() => {
                statusMessage.style.display = 'none';
            }, 3000);
        }
    }
    
    /**
     * Update meta key name based on platform
     */
    function updateMetaKeyName() {
        const metaKeyName = document.querySelector('.meta-key-name');
        if (metaKeyName) {
            metaKeyName.textContent = navigator.platform.includes('Mac') ? 'Cmd' : 'Win';
        }
    }
    
    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
    
})();
