# Karabiner-Elements Configuration

A maintainable, code-based approach to managing Karabiner-Elements keyboard customizations. This configuration provides powerful keyboard shortcuts, modal modes, and device-specific mappings for macOS.

## Features

### Modifier Keys
- **Caps Lock**: Hold = Hyper key (⇧⌘⌃⌥), Tap = Escape
- **Semicolon**: Hold = Right Shift (layer trigger), Tap = Semicolon
- **Left Command**: Tap = Spotlight (other keyboards)
- **Right Command/Option**: Tap = Launcher mode

### Keyboard Layers

#### Semicolon Layer (Navigation)
Hold semicolon and press:
- **WASD**: Arrow keys (W=Up, A=Left, S=Down, D=Right)
- **E/T**: Line start/end
- **R/F**: Page up/down
- **Z**: Backspace
- **Q**: Toggle black curtain
- **X**: Sleep computer
- **Space**: Un-minimize last window

#### Hyper Layer (Power Shortcuts)
Hold Caps Lock (Hyper) and press:
- **J/K**: Select to line start/end
- **H**: Delete word
- **N/M**: Word left/right
- **U/I**: Switch desktop left/right
- **W**: Mission Control
- **P**: Next window
- **F**: Finder Go To dialog
- **V**: Toggle fullscreen
- **S**: Screenshot to clipboard
- **Z**: Lock screen

#### Media Mode (Hyper + O)
Press Hyper + O to enter media control mode (1 second timeout):
- **Spacebar/P**: Play/Pause
- **N**: Next track
- **B**: Previous track
- **K/J**: Volume up/down
- **M**: Mute
- **I/U**: Brightness up/down
- **S**: Open Spotify
- **Y**: Open YouTube
- **L**: Copy Spotify track link

#### Notification Mode (Semicolon + N)
Press Semicolon + N to enter notification mode (3 second timeout):
- **C**: Clear all notifications
- **T**: Click top notification

#### Launcher Mode (Right Command/Option)
Tap Right Command (or Right Option on Kinesis) to enter launcher (2 second timeout):
- **F**: Firefox
- **S**: Slack
- **T**: Terminal
- **C**: Chrome
- **I**: IntelliJ IDEA
- **Z**: Join Zoom meeting
- **P**: Pritunl
- **W**: WhatsApp
- **M**: Spotify
- **O**: Obsidian
- **Q**: ChatGPT
- **E**: Emoji picker
- **X**: Show desktop
- **Spacebar**: Switch apps (Cmd+Tab)

### App-Specific Actions

#### Hyper + Space
Context-aware action based on current app:
- **Browsers**: Pop current tab to new window
- **Spotify**: Copy track link with timestamp
- **Zoom**: Join current/next meeting
- **Slack**: Pop out channels to separate windows

### Device-Specific Support

#### Kinesis Freestyle2 PC
- Automatic Windows → Mac layout conversion
- Physical Left Alt → Command (tap for Spotlight)
- Physical Left Windows → Option
- Physical Right Control → Right Option
- Physical Right Alt → Launcher mode trigger
- Auto-enabled "Modify events" on connection

## File Structure

```
karabiner-config/
├── config.js           # Main configuration (source of truth)
├── generate.js         # Config generator
├── package.json        # NPM scripts and dependencies
├── setup.sh           # Initial setup script
├── slack-config.sh    # Slack-specific configuration
├── surfing-keys.json  # Browser keyboard shortcuts
└── scripts/           # Shell scripts for automation
    ├── black-curtain.swift          # Black curtain source
    ├── chatgpt-open.sh             # Open ChatGPT
    ├── cycle-apps.sh               # Cycle through apps
    ├── debug-*.sh                  # Debug utilities
    ├── notification-*.sh           # Notification controls
    ├── pop-tab.sh                  # Pop browser tab to window
    ├── slack-*.sh                  # Slack automation
    ├── spotify-copy-link.sh        # Copy Spotify link
    ├── toggle-black-curtain.sh     # Toggle screen overlay
    ├── unminimize-*.sh            # Window management
    ├── zoom-join-*.sh             # Zoom automation
    └── display-control/           # Display utilities
```

## Setup

### Prerequisites
- macOS
- [Karabiner-Elements](https://karabiner-elements.pqrs.org/)
- Node.js (for building config)

### Installation

1. Clone this repository:
   ```bash
   git clone <repository-url>
   cd karabiner-config
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Build the configuration:
   ```bash
   npm run build
   ```

4. Restart Karabiner-Elements or reload the config from preferences

### Available Commands

```bash
npm run build   # Generate karabiner.json from config.js
npm run watch   # Watch config.js for changes and auto-rebuild
npm run backup  # Backup current karabiner.json with timestamp
```

## Configuration

All customizations are made in `config.js`, which provides a clean, maintainable structure:

- **MODIFIERS**: Reusable modifier key combinations
- **APPS**: Application bundle identifiers
- **DEVICES**: Keyboard device definitions
- **modifierKeys**: Key remapping configurations
- ***Layer**: Layer definitions (semicolon, hyper, spacebar, media, etc.)
- **appSpecificActions**: Per-app custom shortcuts
- **rightCommandLauncher**: Launcher mode configuration
- **modalModes**: Collection of modal modes

After editing `config.js`, run `npm run build` to regenerate the Karabiner configuration.

## Device Auto-Enable

The generator automatically enables "Modify events" for configured keyboards (like Kinesis Freestyle2). Device settings are preserved across builds, so you won't need to manually re-enable keyboards.

## Scripts

The `scripts/` directory contains automation scripts used by various shortcuts:

- **Notification Management**: Clear all, click top notification
- **Window Management**: Unminimize windows, pop tabs
- **App Automation**: Slack layouts, Zoom joining, Spotify links
- **System Control**: Black curtain overlay, display control

All scripts are referenced in `config.js` via the `SCRIPTS` constant.

## Customization

### Adding a New Shortcut

1. Edit `config.js`
2. Add your shortcut to the appropriate layer or section
3. Run `npm run build`
4. Reload Karabiner-Elements

Example - Add a new Hyper layer shortcut:
```javascript
hyperLayer: {
  system: {
    // ... existing shortcuts
    x: { keyCode: 'f1' }  // Hyper + X = F1
  }
}
```

### Adding a New Script

1. Create your script in `scripts/`
2. Make it executable: `chmod +x scripts/your-script.sh`
3. Add it to `SCRIPTS` in `config.js`:
   ```javascript
   const SCRIPTS = {
     yourScript: './scripts/your-script.sh'
   };
   ```
4. Reference it in your shortcuts using `{ type: 'shell', command: SCRIPTS.yourScript }`

### Adding a New Device

1. Add device definition in `config.js`:
   ```javascript
   const DEVICES = {
     yourKeyboard: {
       vendor_id: 1234,
       product_id: 5678,
       name: 'Your Keyboard Name',
       layout: 'mac'  // or 'windows'
     }
   };
   ```

2. Use device conditions in your mappings:
   ```javascript
   onlyDevices: [DEVICES.yourKeyboard]
   // or
   excludeDevices: [DEVICES.yourKeyboard]
   ```

## Supported Keyboards

- Kinesis Freestyle2 PC (Windows layout)
- MX Keys Mini (Mac layout)
- Keyboard K850 (Mac layout)
- Any standard Mac keyboard

## Troubleshooting

### Shortcuts not working
- Verify Karabiner-Elements is running
- Check "Modify events" is enabled for your keyboard in Karabiner preferences
- Run `npm run build` to ensure latest config is applied
- Check Console.app for Karabiner errors

### Device not auto-enabled
- Manually enable "Modify events" in Karabiner preferences
- Run `npm run build` again to preserve the setting

### Script not executing
- Verify script has execute permissions: `chmod +x scripts/script-name.sh`
- Check script path in `config.js` is correct
- Test script manually: `./scripts/script-name.sh`

## License

MIT

## Credits

Built with [Karabiner-Elements](https://karabiner-elements.pqrs.org/) by Fumihiko Takayama.
