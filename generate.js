#!/usr/bin/env node

/**
 * Karabiner Config Generator
 *
 * Converts the clean config.js into the verbose karabiner.json format
 */

const fs = require('fs');
const path = require('path');
const os = require('os');

// Load configuration
const config = require('./config.js');

// Output path
const OUTPUT_PATH = path.join(os.homedir(), '.config/karabiner/karabiner.json');
const SCRIPT_DIR = path.resolve(__dirname, 'scripts');

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Convert a key action to Karabiner format
 */
function toKeyAction(action) {
  if (typeof action === 'string') {
    return { key_code: action };
  }

  if (action.keyCode) {
    const result = { key_code: action.keyCode };
    if (action.modifiers) {
      result.modifiers = action.modifiers;
    }
    return result;
  }

  if (action.type === 'shell') {
    // Only resolve path if it's a relative path (script file like ./scripts/foo.sh)
    // System commands (osascript, open, etc.) should not be resolved
    if (action.command.startsWith('./')) {
      const scriptPath = path.resolve(__dirname, action.command);
      return { shell_command: scriptPath };
    }
    // Return system command as-is
    return { shell_command: action.command };
  }

  return action;
}

/**
 * Normalize object keys to snake_case (Karabiner format)
 */
function normalizeKeys(obj) {
  if (!obj || typeof obj !== 'object') return obj;

  const normalized = {};
  for (const [key, value] of Object.entries(obj)) {
    // Convert camelCase to snake_case
    const snakeKey = key.replace(/([A-Z])/g, '_$1').toLowerCase();
    normalized[snakeKey] = Array.isArray(value)
      ? value.map(v => typeof v === 'object' ? normalizeKeys(v) : v)
      : typeof value === 'object' && value !== null
        ? normalizeKeys(value)
        : value;
  }
  return normalized;
}

/**
 * Create a basic manipulator
 */
function createManipulator(from, to, options = {}) {
  const manipulator = {
    type: 'basic',
    from: typeof from === 'string' ? { key_code: from } : normalizeKeys(from)
  };

  if (options.conditions) {
    manipulator.conditions = options.conditions;
  }

  if (to) {
    const toActions = Array.isArray(to) ? to.map(toKeyAction) : [toKeyAction(to)];
    manipulator.to = toActions.map(normalizeKeys);
  }

  if (options.to_if_alone) {
    const aloneActions = Array.isArray(options.to_if_alone)
      ? options.to_if_alone.map(toKeyAction)
      : [toKeyAction(options.to_if_alone)];
    manipulator.to_if_alone = aloneActions.map(normalizeKeys);
  }

  if (options.to_after_key_up) {
    manipulator.to_after_key_up = options.to_after_key_up;
  }

  if (options.to_delayed_action) {
    manipulator.to_delayed_action = options.to_delayed_action;
  }

  if (options.parameters) {
    manipulator.parameters = options.parameters;
  }

  return manipulator;
}

/**
 * Create app condition
 */
function createAppCondition(apps, unless = false) {
  return {
    type: unless ? 'frontmost_application_unless' : 'frontmost_application_if',
    bundle_identifiers: apps.map(app => app.startsWith('^') ? app : `^${app.replace(/\./g, '\\.')}$`)
  };
}

/**
 * Create device condition
 */
function createDeviceCondition(device, unless = false) {
  return {
    type: unless ? 'device_unless' : 'device_if',
    identifiers: [{
      vendor_id: device.vendor_id,
      product_id: device.product_id
    }]
  };
}

// ============================================================================
// RULE GENERATORS
// ============================================================================

/**
 * Generate Windows-to-Mac keyboard layout mapping rules
 */
function generateWindowsToMacRules() {
  if (!config.windowsToMacMappings) {
    return [];
  }

  const manipulators = [];
  const deviceCondition = createDeviceCondition(config.windowsToMacMappings.device);

  Object.entries(config.windowsToMacMappings.mappings).forEach(([name, mapping]) => {
    // Skip passthrough mappings (from === to)
    if (mapping.from === mapping.to) {
      return;
    }

    manipulators.push({
      type: 'basic',
      from: {
        key_code: mapping.from,
        modifiers: { optional: ['any'] }
      },
      to: [{
        key_code: mapping.to
      }],
      conditions: [deviceCondition],
      description: mapping.description
    });
  });

  return [{
    description: config.windowsToMacMappings.description,
    manipulators
  }];
}

/**
 * Generate modifier key rules
 */
function generateModifierKeyRules() {
  const rules = [];

  // Generate standard modifier keys
  Object.entries(config.modifierKeys).forEach(([name, modKey]) => {
    // Skip rightCommand if it's handled by launcher mode
    if (config.rightCommandLauncher && modKey.from === config.rightCommandLauncher.triggerKey) {
      return;
    }

    const manipulator = {
      type: 'basic',
      from: {
        key_code: modKey.from,
        modifiers: { optional: ['any'] }
      }
    };

    if (modKey.hold) {
      if (typeof modKey.hold === 'string') {
        manipulator.to = [{ key_code: modKey.hold }];
      } else {
        manipulator.to = [{
          key_code: modKey.hold.keyCode,
          modifiers: modKey.hold.modifiers
        }];
      }
    }

    if (modKey.tap) {
      manipulator.to_if_alone = [toKeyAction(modKey.tap)];
    }

    // Add device conditions
    const conditions = [];
    if (modKey.excludeDevices) {
      modKey.excludeDevices.forEach(device => {
        conditions.push(createDeviceCondition(device, true));
      });
    }
    if (modKey.onlyDevices) {
      modKey.onlyDevices.forEach(device => {
        conditions.push(createDeviceCondition(device, false));
      });
    }
    if (conditions.length > 0) {
      manipulator.conditions = conditions;
    }

    rules.push({
      description: modKey.description,
      manipulators: [manipulator]
    });
  });

  // Generate Kinesis-specific modifier keys
  if (config.kinesisModifierKeys) {
    Object.entries(config.kinesisModifierKeys).forEach(([name, modKey]) => {
      const manipulator = {
        type: 'basic',
        from: {
          key_code: modKey.from,
          modifiers: { optional: ['any'] }
        }
      };

      if (modKey.hold) {
        if (typeof modKey.hold === 'string') {
          manipulator.to = [{ key_code: modKey.hold }];
        } else {
          manipulator.to = [{
            key_code: modKey.hold.keyCode,
            modifiers: modKey.hold.modifiers
          }];
        }
      }

      if (modKey.tap) {
        manipulator.to_if_alone = [toKeyAction(modKey.tap)];
      }

      // Add device conditions
      const conditions = [];
      if (modKey.onlyDevices) {
        modKey.onlyDevices.forEach(device => {
          conditions.push(createDeviceCondition(device, false));
        });
      }
      if (conditions.length > 0) {
        manipulator.conditions = conditions;
      }

      rules.push({
        description: modKey.description,
        manipulators: [manipulator]
      });
    });
  }

  return rules;
}

/**
 * Generate system shortcut rules
 */
function generateSystemShortcutRules() {
  const rules = [];

  Object.entries(config.systemShortcuts).forEach(([name, shortcut]) => {
    rules.push({
      description: shortcut.description,
      manipulators: [createManipulator(shortcut.from, shortcut.to)]
    });
  });

  return rules;
}

/**
 * Generate semicolon layer rules
 */
function generateSemicolonLayerRules() {
  const manipulators = [];

  // Basic navigation
  Object.entries(config.semicolonLayer.basic).forEach(([key, action]) => {
    manipulators.push(createManipulator(
      { key_code: key, modifiers: { mandatory: ['right_shift'] } },
      action
    ));
  });

  // With shift
  Object.entries(config.semicolonLayer.withShift).forEach(([key, action]) => {
    manipulators.push(createManipulator(
      { key_code: key, modifiers: { mandatory: ['right_shift', 'left_shift'] } },
      action
    ));
  });

  // Hyper layer keys (mixed in with semicolon layer in original config)
  Object.entries(config.hyperLayer.navigation).forEach(([key, action]) => {
    manipulators.push(createManipulator(
      { key_code: key, modifiers: { mandatory: config.MODIFIERS.hyper } },
      action
    ));
  });

  // Hyper + Semicolon combo
  Object.entries(config.hyperLayer.navigationWithSemicolon).forEach(([key, action]) => {
    manipulators.push(createManipulator(
      { key_code: key, modifiers: { mandatory: [...config.MODIFIERS.hyper, 'right_shift'] } },
      action
    ));
  });

  // App switching
  Object.entries(config.hyperLayer.appSwitching).forEach(([key, action]) => {
    manipulators.push(createManipulator(
      { key_code: key, modifiers: { mandatory: config.MODIFIERS.hyper } },
      action
    ));
  });

  // System shortcuts
  Object.entries(config.hyperLayer.system).forEach(([key, action]) => {
    manipulators.push(createManipulator(
      { key_code: key, modifiers: { mandatory: config.MODIFIERS.hyper } },
      action
    ));
  });

  return [{
    description: config.semicolonLayer.description,
    manipulators
  }];
}

/**
 * Generate app-specific action rules
 */
function generateAppSpecificRules() {
  const rules = [];

  // Hyper + Space actions
  if (config.appSpecificActions.hyperSpace) {
    config.appSpecificActions.hyperSpace.forEach(({ apps, action, description }) => {
      rules.push({
        description: `Hyper + Space → ${description}`,
        manipulators: [
          createManipulator(
            { key_code: 'spacebar', modifiers: { mandatory: config.MODIFIERS.hyper } },
            action,
            { conditions: [createAppCondition(apps)] }
          )
        ]
      });
    });
  }

  // Semicolon + Space
  rules.push({
    description: 'Semicolon + Space → App Cycling (Cmd+Tab)',
    manipulators: [
      createManipulator(
        { key_code: 'spacebar', modifiers: { mandatory: ['right_shift'] } },
        config.semicolonLayer.space
      )
    ]
  });

  return rules;
}

/**
 * Generate right command launcher rules (modal mode)
 */
function generateRightCommandLauncherRules() {
  if (!config.rightCommandLauncher) {
    return [];
  }

  // All manipulators must be in ONE rule for variables to work
  const allManipulators = [];

  // Trigger: Right Command tap enters launcher mode (for Mac keyboards)
  allManipulators.push({
    type: 'basic',
    from: {
      key_code: config.rightCommandLauncher.triggerKey
    },
    to: [{
      set_variable: {
        name: 'launcher_mode',
        value: 1
      }
    }],
    to_delayed_action: {
      to_if_invoked: [
        { set_variable: { name: 'launcher_mode', value: 0 } }
      ]
    },
    parameters: {
      'basic.to_delayed_action_delay_milliseconds': config.rightCommandLauncher.timeout
    },
    conditions: config.DEVICES.kinesis ? [createDeviceCondition(config.DEVICES.kinesis, true)] : []
  });

  // Trigger: Right Option tap enters launcher mode (for Kinesis)
  if (config.rightCommandLauncher.kinesisTriggerKey && config.DEVICES.kinesis) {
    allManipulators.push({
      type: 'basic',
      from: {
        key_code: config.rightCommandLauncher.kinesisTriggerKey
      },
      to: [{
        set_variable: {
          name: 'launcher_mode',
          value: 1
        }
      }],
      to_delayed_action: {
        to_if_invoked: [
          { set_variable: { name: 'launcher_mode', value: 0 } }
        ]
      },
      parameters: {
        'basic.to_delayed_action_delay_milliseconds': config.rightCommandLauncher.timeout
      },
      conditions: [createDeviceCondition(config.DEVICES.kinesis, false)]
    });
  }

  // App launcher keys
  Object.entries(config.rightCommandLauncher.apps).forEach(([key, appNameOrAction]) => {
    let action;

    if (typeof appNameOrAction === 'string') {
      // String = app name, use open command
      action = { shell_command: `open -a '${appNameOrAction}'` };
    } else if (appNameOrAction.type === 'shell') {
      // Shell command object
      const scriptPath = appNameOrAction.command.startsWith('./')
        ? path.resolve(__dirname, appNameOrAction.command)
        : appNameOrAction.command;
      action = { shell_command: scriptPath };
    } else if (appNameOrAction.keyCode) {
      // Object with keyCode = send key combo
      action = {
        key_code: appNameOrAction.keyCode,
        modifiers: appNameOrAction.modifiers || []
      };
    } else {
      // Default fallback
      action = { shell_command: `open -a '${appNameOrAction}'` };
    }

    allManipulators.push({
      type: 'basic',
      from: {
        key_code: key
      },
      to: [
        action,
        { set_variable: { name: 'launcher_mode', value: 0 } }
      ],
      conditions: [
        { type: 'variable_if', name: 'launcher_mode', value: 1 }
      ]
    });
  });

  // Escape to cancel
  allManipulators.push({
    type: 'basic',
    from: {
      key_code: 'escape'
    },
    to: [{
      set_variable: { name: 'launcher_mode', value: 0 }
    }],
    conditions: [
      { type: 'variable_if', name: 'launcher_mode', value: 1 }
    ]
  });

  return [{
    description: config.rightCommandLauncher.description,
    manipulators: allManipulators
  }];
}

/**
 * Generate modal mode rules (generic for all modal modes)
 */
function generateModalModeRules() {
  if (!config.modalModes || config.modalModes.length === 0) {
    return [];
  }

  const rules = [];

  // Generate rules for each modal mode
  config.modalModes.forEach((mode) => {
    const allManipulators = [];
    const modeVariableName = mode.description.toLowerCase().replace(/\s+/g, '_');

    // Trigger: Enter the modal mode
    const triggerManipulator = {
      type: 'basic',
      from: {
        key_code: mode.triggerKey,
        modifiers: { mandatory: mode.triggerModifiers }
      },
      to: [
        {
          set_variable: {
            name: modeVariableName,
            value: 1
          }
        }
      ],
      to_delayed_action: {
        to_if_invoked: [
          { set_variable: { name: modeVariableName, value: 0 } }
        ]
      },
      parameters: {
        'basic.to_delayed_action_delay_milliseconds': mode.timeout
      }
    };

    // If mode has an openCommand, execute it before setting variable
    if (mode.openCommand) {
      triggerManipulator.to.unshift({ shell_command: mode.openCommand });
    }

    allManipulators.push(triggerManipulator);

    // Action keys
    Object.entries(mode.actions).forEach(([key, actionConfig]) => {
      // Handle both old format (direct action) and new format (with persistent flag)
      let actualAction, isPersistent;

      if (actionConfig && typeof actionConfig === 'object' && 'action' in actionConfig) {
        // New format: { action: ..., persistent: true/false }
        actualAction = actionConfig.action;
        isPersistent = actionConfig.persistent === true;
      } else {
        // Old format: direct action (backwards compatible)
        actualAction = actionConfig;
        isPersistent = false;
      }

      const manipulator = {
        type: 'basic',
        from: {
          key_code: key
        },
        to: [toKeyAction(actualAction)],
        conditions: [
          { type: 'variable_if', name: modeVariableName, value: 1 }
        ]
      };

      if (isPersistent) {
        // Keep mode active and reset timer
        manipulator.to_delayed_action = {
          to_if_invoked: [
            { set_variable: { name: modeVariableName, value: 0 } }
          ]
        };
        manipulator.parameters = {
          'basic.to_delayed_action_delay_milliseconds': mode.timeout
        };
      } else {
        // Exit mode immediately
        manipulator.to.push({ set_variable: { name: modeVariableName, value: 0 } });
      }

      allManipulators.push(manipulator);
    });

    // Escape to cancel
    allManipulators.push({
      type: 'basic',
      from: {
        key_code: 'escape'
      },
      to: [{
        set_variable: { name: modeVariableName, value: 0 }
      }],
      conditions: [
        { type: 'variable_if', name: modeVariableName, value: 1 }
      ]
    });

    rules.push({
      description: mode.description,
      manipulators: allManipulators
    });
  });

  return rules;
}

// ============================================================================
// MAIN GENERATOR
// ============================================================================

function generate() {
  console.log('🔧 Generating Karabiner config...\n');

  const rules = [
    ...generateWindowsToMacRules(),          // Device-specific key remapping (MUST be first!)
    ...generateRightCommandLauncherRules(),  // Modal mode variables
    ...generateModalModeRules(),             // All modal modes (notification, media, etc.)
    ...generateModifierKeyRules(),
    ...generateSystemShortcutRules(),
    ...generateSemicolonLayerRules(),
    ...generateAppSpecificRules()
  ];

  // Read existing config to preserve devices and other settings
  let existingConfig = null;
  let existingProfile = null;

  try {
    if (fs.existsSync(OUTPUT_PATH)) {
      const fileContent = fs.readFileSync(OUTPUT_PATH, 'utf8');
      existingConfig = JSON.parse(fileContent);

      // Find the selected profile or the first profile
      existingProfile = existingConfig.profiles?.find(p => p.selected) || existingConfig.profiles?.[0];
    }
  } catch (error) {
    console.log('⚠️  Could not read existing config, creating fresh one');
  }

  // Update or create Kinesis device entry in existing devices
  let devices = existingProfile?.devices || [];

  if (config.DEVICES.kinesis) {
    // Find existing Kinesis entry
    const kinesisIndex = devices.findIndex(d =>
      d.identifiers?.vendor_id === config.DEVICES.kinesis.vendor_id &&
      d.identifiers?.product_id === config.DEVICES.kinesis.product_id
    );

    const kinesisDevice = {
      identifiers: {
        is_keyboard: true,
        product_id: config.DEVICES.kinesis.product_id,
        vendor_id: config.DEVICES.kinesis.vendor_id
      },
      ignore: false,  // false = "Modify events" is enabled
      manipulate_caps_lock_led: false,
      simple_modifications: [],
      disable_built_in_keyboard_if_exists: false
    };

    if (kinesisIndex >= 0) {
      // Update existing entry, preserving any other fields Karabiner added
      devices[kinesisIndex] = { ...devices[kinesisIndex], ...kinesisDevice };
    } else {
      // Add new entry
      devices.push(kinesisDevice);
    }
  }

  const karabinerConfig = {
    profiles: [
      {
        ...(existingProfile || {}),  // Preserve other profile settings
        complex_modifications: { rules },
        devices: devices,
        name: existingProfile?.name || 'Default profile',
        selected: true,
        virtual_hid_keyboard: existingProfile?.virtual_hid_keyboard || {
          country_code: 0,
          keyboard_type_v2: 'ansi'
        }
      }
    ]
  };

  // Write to file
  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(karabinerConfig, null, 4));

  console.log('✅ Generated karabiner.json');
  console.log(`📝 Output: ${OUTPUT_PATH}`);
  console.log(`📊 Total rules: ${rules.length}`);
  console.log(`📦 Total manipulators: ${rules.reduce((sum, rule) => sum + rule.manipulators.length, 0)}`);
  console.log('\n✨ Done! Reload Karabiner-Elements to apply changes.\n');
}

// Run generator
try {
  generate();
} catch (error) {
  console.error('❌ Error generating config:', error);
  process.exit(1);
}
