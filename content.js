/**
 * Gemini Keyboard Shortcuts - Content Script
 * Adds configurable keyboard shortcuts to focus Gemini's input field
 */

(function() {
    'use strict';

    // Configuration
    let shortcutConfig = {
        focusKey: 'i',
        modifiers: {
            ctrl: false,
            alt: false,
            shift: false,
            meta: false
        }
    };

    const INPUT_SELECTORS = [
        '.ql-editor.textarea.new-input-ui',
        '.ql-editor[contenteditable="true"][role="textbox"]',
        '[aria-label="Enter a prompt here"]',
        '.ql-editor'
    ];

    // Debug logging
    const DEBUG = true;
    function log(...args) {
        if (DEBUG) console.log('[Gemini Shortcuts]', ...args);
    }
    
    /**
     * Check if the current focused element is an input field or contenteditable
     * This ensures we don't interfere when the user is already typing
     */
    function isInputFocused() {
        const activeElement = document.activeElement;
        if (!activeElement) return false;

        // Check for standard input elements
        const inputTags = ['INPUT', 'TEXTAREA', 'SELECT'];
        if (inputTags.includes(activeElement.tagName)) {
            log('Standard input element is focused:', activeElement.tagName);
            return true;
        }

        // Check for contenteditable elements (including Gemini's input)
        if (activeElement.contentEditable === 'true') {
            log('Contenteditable element is focused');
            return true;
        }

        // Check for elements with role="textbox" (ARIA textboxes)
        if (activeElement.getAttribute('role') === 'textbox') {
            log('ARIA textbox is focused');
            return true;
        }

        // Additional check for elements that might be editable
        if (activeElement.isContentEditable) {
            log('Content editable element is focused');
            return true;
        }

        // Check if we're inside any contenteditable parent
        let parent = activeElement.parentElement;
        while (parent) {
            if (parent.contentEditable === 'true' || parent.isContentEditable) {
                log('Element inside contenteditable parent is focused');
                return true;
            }
            parent = parent.parentElement;
        }

        log('No input element is currently focused');
        return false;
    }
    
    /**
     * Find the Gemini input element using multiple selectors
     */
    function findGeminiInput() {
        for (const selector of INPUT_SELECTORS) {
            const element = document.querySelector(selector);
            if (element) {
                log('Found input element with selector:', selector);
                return element;
            }
        }
        
        // Fallback: look for any contenteditable div that might be the input
        const contentEditables = document.querySelectorAll('div[contenteditable="true"]');
        for (const element of contentEditables) {
            const ariaLabel = element.getAttribute('aria-label');
            if (ariaLabel && ariaLabel.toLowerCase().includes('prompt')) {
                log('Found input element via fallback search');
                return element;
            }
        }
        
        log('No input element found');
        return null;
    }

    /**
     * [FIXED] Robust cursor positioning for contenteditable elements.
     * This function traverses to the deepest last child to correctly place the cursor,
     * preventing unwanted newlines upon typing.
     */
    function setCursorToEnd(element) {
        try {
            const selection = window.getSelection();
            if (!selection) {
                log('Could not get window selection.');
                element.focus(); // Fallback
                return;
            }
            
            const range = document.createRange();
            
            // Clear any previous selections
            selection.removeAllRanges();
            
            // Handle the case where the element is completely empty
            if (element.childNodes.length === 0) {
                range.setStart(element, 0);
                range.collapse(true);
                selection.addRange(range);
                log('Positioned cursor in empty element');
                return;
            }
            
            // Start traversal from the last child of the contenteditable element
            let lastNode = element.lastChild;
            
            // Drill down to find the deepest, last node in the DOM tree
            while (lastNode && lastNode.lastChild) {
                lastNode = lastNode.lastChild;
            }
            
            // Now, `lastNode` is the true "end" of the content
            if (lastNode.nodeType === Node.TEXT_NODE) {
                // For a text node, position the cursor at the end of its content
                range.setStart(lastNode, lastNode.length);
            } else {
                // For an element node (like <br>), position the cursor after it.
                // This correctly places the cursor inside the current block-level context.
                range.setStartAfter(lastNode);
            }
            
            // Collapse the range to a single point
            range.collapse(true);
            
            // Apply the new, corrected range
            selection.addRange(range);
            log('Cursor positioning completed successfully');
            
        } catch (error) {
            log('Error in cursor positioning:', error);
            // Fallback: just focus without specific positioning
            element.focus();
        }
    }

    /**
     * Focus the input element and position cursor at the end
     */
    function focusGeminiInput() {
        const inputElement = findGeminiInput();
        
        if (!inputElement) {
            log('Could not find Gemini input element');
            return false;
        }
        
        try {
            // Focus the element
            inputElement.focus();
            
            // Position cursor at the end of existing content
            if (inputElement.contentEditable === 'true') {
                // Use a robust approach that properly handles contenteditable cursor positioning
                setCursorToEnd(inputElement);
            } else if (inputElement.setSelectionRange) {
                // For regular input/textarea elements
                const length = inputElement.value.length;
                inputElement.setSelectionRange(length, length);
            }
            
            log('Successfully focused input element');
            return true;
        } catch (error) {
            log('Error focusing input element:', error);
            return false;
        }
    }
    
    /**
     * Handle keydown events
     */
    function handleKeydown(event) {
        // Only handle the configured trigger key
        if (event.key.toLowerCase() !== shortcutConfig.focusKey.toLowerCase()) {
            return;
        }

        // Check if modifiers match the configuration
        const modifiersMatch = (
            event.ctrlKey === shortcutConfig.modifiers.ctrl &&
            event.altKey === shortcutConfig.modifiers.alt &&
            event.shiftKey === shortcutConfig.modifiers.shift &&
            event.metaKey === shortcutConfig.modifiers.meta
        );

        if (!modifiersMatch) {
            return;
        }

        // CRITICAL: Don't trigger if an input is already focused
        // This allows normal typing when user is already in an input field
        if (isInputFocused()) {
            log('Input already focused, allowing normal key typing');
            return; // Let the key be typed normally
        }

        // Only activate shortcut when no input is focused
        log('No input focused, attempting to focus Gemini input');
        const success = focusGeminiInput();

        if (success) {
            // Prevent the key from being typed only when we successfully focus
            event.preventDefault();
            event.stopPropagation();
            log('Shortcut activated successfully - key consumed');
        } else {
            log('Failed to focus input, allowing normal key typing');
            // Don't prevent default if we couldn't focus - let key be typed normally
        }
    }
    
    /**
     * Load shortcut configuration from background script
     */
    async function loadShortcutConfig() {
        try {
            const config = await browser.runtime.sendMessage({ type: 'GET_SHORTCUT_CONFIG' });
            if (config) {
                shortcutConfig = config;
                log('Loaded shortcut configuration:', config);
            }
        } catch (error) {
            log('Error loading shortcut config, using default:', error);
            // Keep default configuration if loading fails
        }
    }

    /**
     * Handle messages from background script
     */
    function handleMessage(message) {
        log('Received message:', message);

        switch (message.type) {
            case 'SHORTCUT_CONFIG_UPDATED':
                shortcutConfig = message.config;
                log('Shortcut configuration updated:', shortcutConfig);
                break;
            default:
                log('Unknown message type:', message.type);
        }
    }

    /**
     * Initialize the extension
     */
    async function init() {
        log('Initializing Gemini Keyboard Shortcuts');

        // Load shortcut configuration
        await loadShortcutConfig();

        // Add event listener for keydown events
        document.addEventListener('keydown', handleKeydown, true);

        // Listen for messages from background script
        browser.runtime.onMessage.addListener(handleMessage);

        // Log successful initialization
        log('Extension initialized successfully with config:', shortcutConfig);
    }
    
    /**
     * Wait for DOM to be ready and initialize
     */
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            init().catch(error => log('Initialization error:', error));
        });
    } else {
        init().catch(error => log('Initialization error:', error));
    }

    // Also initialize after a short delay to handle dynamic content
    setTimeout(() => {
        init().catch(error => log('Delayed initialization error:', error));
    }, 1000);
    
})();