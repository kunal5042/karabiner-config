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
  zoom: 'us.zoom.xos',
  slack: 'com.tinyspeck.slackmacgap',
};

const BROWSERS = [APPS.chrome, APPS.firefox, APPS.safari, APPS.brave, APPS.chromium];

// ============================================================================
// DEVICE DEFINITIONS - Keyboard-specific configurations
// ============================================================================

const DEVICES = {
  kinesis: {
    vendor_id: 10730,   // 0x29ea
    product_id: 32778,  // 0x800a
    name: 'Kinesis Freestyle2 PC',
    layout: 'windows'   // Windows layout keyboard
  },
  mxKeysMini: {
    vendor_id: 1133,    // 0x046d (Logitech)
    product_id: 45929,  // 0xb369
    name: 'MX Keys Mini',
    layout: 'mac'       // Mac layout keyboard
  },
  keyboardK850: {
    vendor_id: 1133,    // 0x046d (Logitech)
    product_id: 45901,  // 0xb34d
    name: 'Keyboard K850',
    layout: 'mac'       // Mac layout keyboard
  },
  logitechUSBReceiver: {
    vendor_id: 1133,    // 0x046d (Logitech)
    product_id: 50504,  // 0xc548
    name: 'Logitech USB Receiver',
    layout: 'mac'       // Mac layout keyboard (for MX Keys Mini via dongle)
  }
};

// Script paths (relative to this file)
const SCRIPTS = {
  popTab: './scripts/pop-tab.sh',
  spotifyLink: './scripts/spotify-copy-link.sh',
  zoomJoinNext: './scripts/zoom-join-calendar.sh',
  notificationClearAll: './scripts/notification-clear-all.sh',
  notificationClickTop: './scripts/notification-click-top.sh',
  slackLayout: './scripts/slack-popout.sh',
  unminimizeLast: './scripts/unminimize-last.sh',
  chatgptOpen: './scripts/chatgpt-open.sh',
  toggleBlackCurtain: './scripts/toggle-black-curtain.sh',
};

// ============================================================================
// WINDOWS KEYBOARD MAPPINGS - Simple key swaps for non-modifier usage
// ============================================================================

const windowsToMacMappings = {
  description: 'Windows keyboard layout → Mac layout (for Kinesis) - Simple swaps',
  device: DEVICES.kinesis,
  mappings: {
    // Right Control → Right Option (only this one, rest handled in modifierKeys)
    rightControl: {
      from: 'right_control',
      to: 'right_option',
      description: 'Right Control → Right Option'
    }
  }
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
  // Note: For other keyboards
  leftCommand: {
    from: 'left_command',
    hold: 'left_command',
    tap: { keyCode: 'spacebar', modifiers: ['left_command'] },
    description: 'Open Spotlight if left_command is pressed alone',
    excludeDevices: [DEVICES.kinesis]  // Handled separately for Kinesis
  },

  // Right Command: Tap to enter launcher mode
  // Note: For other keyboards
  rightCommand: {
    from: 'right_command',
    hold: 'right_command',
    description: 'Right Command tap enters launcher mode',
    excludeDevices: [DEVICES.kinesis]  // Handled separately for Kinesis
  },

  // Right Option: Hold = pass through as Option, Tap = Switch windows (Cmd+`)
  // Note: For other keyboards
  rightOption: {
    from: 'right_option',
    hold: 'right_option',
    tap: { keyCode: 'grave_accent_and_tilde', modifiers: ['left_command'] },
    description: 'Right Option tap switches windows of same app (Cmd+`)',
    excludeDevices: [DEVICES.kinesis]  // Handled separately for Kinesis
  }
};

// ============================================================================
// KINESIS-SPECIFIC MODIFIER KEYS - Handle Windows layout modifier behaviors
// ============================================================================

const kinesisModifierKeys = {
  // Physical Left Alt (appears as left_option) → acts as Command with Spotlight tap
  leftAlt: {
    from: 'left_option',
    hold: 'left_command',
    tap: { keyCode: 'spacebar', modifiers: ['left_command'] },
    description: '[Kinesis] Left Alt → Command (tap for Spotlight)',
    onlyDevices: [DEVICES.kinesis]
  },

  // Physical Left Windows (appears as left_command) → acts as Option
  leftWindows: {
    from: 'left_command',
    hold: 'left_option',
    tap: 'left_option',
    description: '[Kinesis] Left Windows → Option',
    onlyDevices: [DEVICES.kinesis]
  }

  // Note: Right Alt (right_option) is handled by the launcher mode, not here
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
    q: { type: 'shell', command: SCRIPTS.toggleBlackCurtain },  // Toggle black curtain
    x: { type: 'shell', command: 'pmset sleepnow' }  // Sleep
    // Note: n key (open notification center) is now handled by notificationMode below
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

  // Semicolon + Space = Un-minimize last minimized window
  space: { type: 'shell', command: SCRIPTS.unminimizeLast }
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
    },
    {
      apps: [APPS.zoom],
      action: { type: 'shell', command: SCRIPTS.zoomJoinNext },
      description: 'Join current/next meeting with mic and camera off'
    },
    {
      apps: [APPS.slack],
      action: { type: 'shell', command: SCRIPTS.slackLayout },
      description: 'Pop out channels to separate windows and arrange side by side'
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
// RIGHT COMMAND LAUNCHER - Modal launcher mode
// ============================================================================

const rightCommandLauncher = {
  triggerKey: 'right_command',
  kinesisTriggerKey: 'right_option',  // For Kinesis, physical Right Alt comes as right_option
  timeout: 2000,  // milliseconds
  description: 'Right Command Launcher Mode',
  apps: {
    f: 'Firefox',
    s: 'Slack',
    t: 'Terminal',
    c: 'Google Chrome',
    i: 'IntelliJ IDEA',
    z: { type: 'shell', command: SCRIPTS.zoomJoinNext },
    p: 'pritunl',
    w: 'WhatsApp',
    m: 'Spotify',
    o: 'Obsidian',
    q: { type: 'shell', command: SCRIPTS.chatgptOpen },
    e: { keyCode: 'spacebar', modifiers: ['left_control', 'left_command'] },
    x: { keyCode: 'escape', modifiers: ['left_command', 'left_option'] },
    spacebar: { keyCode: 'tab', modifiers: ['left_command'] }
  }
};

// ============================================================================
// NOTIFICATION MODE - Modal notification control
// ============================================================================

const notificationMode = {
  triggerKey: 'n',
  triggerModifiers: ['right_shift'],
  timeout: 3000,
  description: 'Notification Control Mode',
  openCommand: "osascript -e 'tell application \"System Events\" to tell process \"ControlCenter\" to click (first menu bar item of menu bar 1 whose description is \"Clock\")'",
  actions: {
    c: { action: { type: 'shell', command: SCRIPTS.notificationClearAll }, persistent: false },
    t: { action: { type: 'shell', command: SCRIPTS.notificationClickTop }, persistent: false }
  }
};

// ============================================================================
// MEDIA CONTROL MODE - Modal media controls
// ============================================================================

const mediaMode = {
  triggerKey: 'o',
  triggerModifiers: ['shift', 'command', 'control', 'option'],
  timeout: 1000,
  description: 'Media Control Mode',
  actions: {
    spacebar: { action: 'play_or_pause', persistent: true },
    p: { action: 'play_or_pause', persistent: true },
    n: { action: 'fastforward', persistent: true },
    b: { action: 'rewind', persistent: true },
    k: { action: 'volume_increment', persistent: true },
    j: { action: 'volume_decrement', persistent: true },
    m: { action: 'mute', persistent: true },
    i: { action: 'display_brightness_increment', persistent: true },  // Brightness up
    u: { action: 'display_brightness_decrement', persistent: true },  // Brightness down
    s: { action: { type: 'shell', command: "open -a 'Spotify'" }, persistent: false },
    y: { action: { type: 'shell', command: "open 'https://youtube.com'" }, persistent: false },
    l: { action: { type: 'shell', command: SCRIPTS.spotifyLink }, persistent: false }
  }
};

// ============================================================================
// MODAL MODES - Collection of all modal modes
// ============================================================================

const modalModes = [
  notificationMode,
  mediaMode
];

// ============================================================================
// EXPORT CONFIGURATION
// ============================================================================

module.exports = {
  MODIFIERS,
  APPS,
  BROWSERS,
  SCRIPTS,
  DEVICES,
  windowsToMacMappings,
  modifierKeys,
  kinesisModifierKeys,
  systemShortcuts,
  semicolonLayer,
  hyperLayer,
  appSpecificActions,
  rightCommandLauncher,
  modalModes
};
