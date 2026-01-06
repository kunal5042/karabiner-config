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

// ============================================================================
// RULE GENERATORS
// ============================================================================

/**
 * Generate modifier key rules
 */
function generateModifierKeyRules() {
  const rules = [];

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

    rules.push({
      description: modKey.description,
      manipulators: [manipulator]
    });
  });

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

  // Trigger: Right Command tap enters launcher mode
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
    }
  });

  // App launcher keys
  Object.entries(config.rightCommandLauncher.apps).forEach(([key, appName]) => {
    allManipulators.push({
      type: 'basic',
      from: {
        key_code: key
      },
      to: [{
        shell_command: `open -a '${appName}'`
      }, {
        set_variable: { name: 'launcher_mode', value: 0 }
      }],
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

// ============================================================================
// MAIN GENERATOR
// ============================================================================

function generate() {
  console.log('🔧 Generating Karabiner config...\n');

  const rules = [
    ...generateRightCommandLauncherRules(),  // Must be first for modal mode variables
    ...generateModifierKeyRules(),
    ...generateSystemShortcutRules(),
    ...generateSemicolonLayerRules(),
    ...generateAppSpecificRules()
  ];

  const karabinerConfig = {
    profiles: [
      {
        complex_modifications: { rules },
        name: 'Default profile',
        selected: true,
        virtual_hid_keyboard: {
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
