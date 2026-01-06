/**
 * Karabiner-Elements Configuration
 *
 * This file is the source of truth for your Karabiner setup.
 * Run `npm run build` to generate karabiner.json
 *
 * Structure:
 * - Constants: Reusable values (modifier combos, bundle IDs)
 * - Modifier Keys: Key remapping (Caps Lock → Hyper, etc.)
 * - Layers: Different modifier layers (Semicolon, Hyper, etc.)
 * - App-Specific: Per-app shortcuts
 * - Launcher: Right Option launcher mode
 */

// ============================================================================
// CONSTANTS - Define once, use everywhere
// ============================================================================

const MODIFIERS = {
  hyper: ['shift', 'command', 'control', 'option'],
  semicolon: ['right_shift'],  // Semicolon acts as right_shift when held
};

const APPS = {
  chrome: 'com.google.Chrome',
  firefox: 'org.mozilla.firefox',
  safari: 'com.apple.Safari',
  brave: 'com.brave.Browser',
  chromium: 'org.chromium.Chromium',
  spotify: 'com.spotify.client',
  terminal: 'com.apple.Terminal',
  finder: 'com.apple.finder',
};

const BROWSERS = [APPS.chrome, APPS.firefox, APPS.safari, APPS.brave, APPS.chromium];

// Script paths (relative to this file)
const SCRIPTS = {
  popTab: './scripts/pop-tab.sh',
  spotifyLink: './scripts/spotify-copy-link.sh',
};

// ============================================================================
// MODIFIER KEYS - Remap modifier keys for efficiency
// ============================================================================

const modifierKeys = {
  // Caps Lock: Hold = Hyper (⇧⌘⌃⌥), Tap = Escape
  capsLock: {
    from: 'caps_lock',
    hold: {
      keyCode: 'left_shift',
      modifiers: ['left_command', 'left_control', 'left_option']
    },
    tap: 'escape',
    description: 'Caps Lock to Hyper/Escape'
  },

  // Semicolon: Hold = Right Shift (for vim layer), Tap = Semicolon
  semicolon: {
    from: 'semicolon',
    hold: 'right_shift',
    tap: 'semicolon',
    description: 'Semicolon to Right Shift (hold) or Semicolon (tap)'
  },

  // Left Command: Hold = pass through as Cmd, Tap = Spotlight (Cmd+Space)
  leftCommand: {
    from: 'left_command',
    hold: 'left_command',  // Pass through when held
    tap: { keyCode: 'spacebar', modifiers: ['left_command'] },
    description: 'Open Spotlight if left_command is pressed alone'
  },

  // Right Command: Acts as Shift+Ctrl+Option (for app launcher)
  rightCommand: {
    from: 'right_command',
    hold: { keyCode: 'left_shift', modifiers: ['left_control', 'left_option'] },
    description: 'Right Command acts as Shift+Ctrl+Option for app launcher'
  }
};

// ============================================================================
// SYSTEM SHORTCUTS - Global system-level shortcuts
// ============================================================================

const systemShortcuts = {
  // Command + Escape = Lock Screen
  lockScreen: {
    from: { keyCode: 'escape', modifiers: { mandatory: ['command'] } },
    to: { keyCode: 'q', modifiers: ['left_control', 'left_command'] },
    description: 'Lock screen with Command + Escape'
  }
};

// ============================================================================
// SEMICOLON LAYER - Vim-like navigation when holding semicolon
// ============================================================================

const semicolonLayer = {
  description: 'Semicolon (hold) + Keys → Navigation',

  // Basic navigation (WASD)
  basic: {
    w: 'up_arrow',
    a: 'left_arrow',
    s: 'down_arrow',
    d: 'right_arrow',
    e: { keyCode: 'left_arrow', modifiers: ['left_command'] },   // Line start
    t: { keyCode: 'right_arrow', modifiers: ['left_command'] },  // Line end
    r: 'page_up',
    f: 'page_down',
    z: 'delete_or_backspace',
    n: { type: 'shell', command: "osascript -e 'tell application \"System Events\" to tell process \"ControlCenter\" to click (first menu bar item of menu bar 1 whose description is \"Clock\")'" }  // Open notification center
  },

  // With Shift (selection)
  withShift: {
    w: { keyCode: 'up_arrow', modifiers: ['left_shift'] },
    a: { keyCode: 'left_arrow', modifiers: ['left_shift'] },
    s: { keyCode: 'down_arrow', modifiers: ['left_shift'] },
    d: { keyCode: 'right_arrow', modifiers: ['left_shift'] },
    n: { keyCode: 'left_arrow', modifiers: ['left_option', 'left_shift'] },  // Select word left
    m: { keyCode: 'right_arrow', modifiers: ['left_option', 'left_shift'] }  // Select word right
  },

  // Semicolon + Space = App Switcher (Cmd+Tab)
  space: { keyCode: 'tab', modifiers: ['left_command'] }
};

// ============================================================================
// HYPER LAYER - Power shortcuts with Caps Lock (Hyper key)
// ============================================================================

const hyperLayer = {
  description: 'Hyper (Caps Lock) + Keys → Powerful shortcuts',

  // Navigation
  navigation: {
    j: { keyCode: 'left_arrow', modifiers: ['left_command', 'left_shift'] },   // Select to line start
    k: { keyCode: 'right_arrow', modifiers: ['left_command', 'left_shift'] },  // Select to line end
    h: { keyCode: 'delete_or_backspace', modifiers: ['left_option'] },         // Delete word
    n: { keyCode: 'left_arrow', modifiers: ['left_option'] },                  // Word left
    m: { keyCode: 'right_arrow', modifiers: ['left_option'] },                 // Word right
    u: { keyCode: 'left_arrow', modifiers: ['left_control'] },                 // Desktop left
    i: { keyCode: 'right_arrow', modifiers: ['left_control'] },                // Desktop right
    w: { keyCode: 'up_arrow', modifiers: ['left_control'] },                   // Mission Control
  },

  // Navigation with Semicolon modifier
  navigationWithSemicolon: {
    u: { keyCode: 'left_arrow', modifiers: ['left_control', 'left_command'] },   // Move window left desktop
    i: { keyCode: 'right_arrow', modifiers: ['left_control', 'left_command'] }   // Move window right desktop
  },

  // App switching
  appSwitching: {
    o: { keyCode: 'tab', modifiers: ['left_command'] },                        // Next app
    p: { keyCode: 'grave_accent_and_tilde', modifiers: ['left_command'] },     // Next window
    b: { keyCode: 'grave_accent_and_tilde', modifiers: ['left_command', 'left_option'] }
  },

  // System
  system: {
    f: { type: 'shell', command: "osascript -e 'tell application \"Finder\" to activate' -e 'tell application \"System Events\" to keystroke \"g\" using {command down, shift down}'" },  // Finder Go To
    v: { keyCode: 'f', modifiers: ['left_control', 'left_command'] },          // Toggle fullscreen
    s: { keyCode: '4', modifiers: ['left_command', 'left_control', 'left_shift'] },  // Screenshot to clipboard
    z: { keyCode: 'l', modifiers: ['left_control', 'left_option'] },           // Lock screen
    period: { keyCode: 'semicolon', modifiers: ['left_control', 'left_option'] },
    comma: { keyCode: 'return_or_enter', modifiers: ['left_control', 'left_option'] }
  }
};

// ============================================================================
// APP-SPECIFIC ACTIONS - Different behavior per app
// ============================================================================

const appSpecificActions = {
  // Hyper + Space: Smart context action per app
  hyperSpace: [
    {
      apps: BROWSERS,
      action: { type: 'shell', command: SCRIPTS.popTab },
      description: 'Pop browser tab to new window'
    },
    {
      apps: [APPS.spotify],
      action: { type: 'shell', command: SCRIPTS.spotifyLink },
      description: 'Copy Spotify track link with timestamp'
    }
  ],

  // Can add more app-specific shortcuts here
  // Example:
  // hyperT: [
  //   {
  //     apps: [APPS.terminal],
  //     action: { type: 'shell', command: './scripts/terminal-new-tab.sh' },
  //     description: 'Terminal: New tab in same directory'
  //   }
  // ]
};

// ============================================================================
// RIGHT COMMAND LAUNCHER - Shift+Ctrl+Option + key app launcher
// ============================================================================

const rightCommandLauncher = {
  description: 'Right Command (Shift+Ctrl+Opt) + Key → Launch Apps',
  apps: {
    f: 'Firefox',
    s: 'Slack',
    t: 'Terminal',
    c: 'Google Chrome',
    i: 'IntelliJ IDEA',
    z: 'zoom.us',
    p: 'pritunl',
    w: 'WhatsApp'
  }
};

// ============================================================================
// EXPORT CONFIGURATION
// ============================================================================

module.exports = {
  MODIFIERS,
  APPS,
  BROWSERS,
  SCRIPTS,
  modifierKeys,
  systemShortcuts,
  semicolonLayer,
  hyperLayer,
  appSpecificActions,
  rightCommandLauncher
};
