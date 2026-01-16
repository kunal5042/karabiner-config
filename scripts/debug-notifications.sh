#!/bin/bash

# Debug script to inspect notification UI elements

osascript -l JavaScript <<EOF
function run() {
    const systemEvents = Application('System Events');
    systemEvents.includeStandardAdditions = true;

    console.log('=== DEBUGGING NOTIFICATION CENTER ===\n');

    // Check all running processes that might be related
    console.log('1. Looking for notification-related processes:');
    const allProcesses = systemEvents.processes.name();
    const notifProcesses = allProcesses.filter(name =>
        name.toLowerCase().includes('notif') ||
        name.toLowerCase().includes('control') ||
        name.toLowerCase().includes('center')
    );
    console.log('Found processes: ' + notifProcesses.join(', '));
    console.log('');

    // Try different process names
    const processesToTry = [
        'UserNotificationCenter',
        'NotificationCenter',
        'Notification Center',
        'ControlCenter',
        'Control Center'
    ];

    for (let processName of processesToTry) {
        try {
            console.log('2. Trying process: "' + processName + '"');
            const processes = systemEvents.processes.whose({ name: processName });

            if (processes.length > 0) {
                const proc = processes[0];
                console.log('   ✓ Process found!');

                // Check windows
                try {
                    const windows = proc.windows();
                    console.log('   - Number of windows: ' + windows.length);

                    if (windows.length > 0) {
                        for (let i = 0; i < Math.min(windows.length, 3); i++) {
                            const win = windows[i];
                            console.log('   - Window ' + i + ':');
                            try {
                                console.log('     - Name: ' + win.name());
                            } catch (e) {
                                console.log('     - Name: (not accessible)');
                            }
                            try {
                                console.log('     - Role: ' + win.role());
                            } catch (e) {
                                console.log('     - Role: (not accessible)');
                            }

                            // Try to get groups
                            try {
                                const groups = win.groups();
                                console.log('     - Groups: ' + groups.length);

                                if (groups.length > 0) {
                                    const firstGroup = groups[0];
                                    console.log('     - First group role: ' + firstGroup.role());
                                    console.log('     - First group description: ' + firstGroup.description());

                                    // Check for actions
                                    try {
                                        const actions = firstGroup.actions();
                                        console.log('     - Actions available: ' + actions.length);
                                        if (actions.length > 0) {
                                            const actionNames = [];
                                            for (let j = 0; j < actions.length; j++) {
                                                actionNames.push(actions[j].name());
                                            }
                                            console.log('     - Action names: ' + actionNames.join(', '));
                                        }
                                    } catch (e) {
                                        console.log('     - Actions: not accessible');
                                    }
                                }
                            } catch (e) {
                                console.log('     - Groups: not accessible - ' + e.message);
                            }

                            // Try to get buttons
                            try {
                                const buttons = win.buttons();
                                console.log('     - Buttons: ' + buttons.length);
                                if (buttons.length > 0) {
                                    for (let j = 0; j < Math.min(buttons.length, 5); j++) {
                                        try {
                                            console.log('       - Button ' + j + ': ' + buttons[j].name());
                                        } catch (e) {
                                            console.log('       - Button ' + j + ': (no name)');
                                        }
                                    }
                                }
                            } catch (e) {
                                console.log('     - Buttons: not accessible');
                            }
                        }
                    }
                } catch (e) {
                    console.log('   - Windows: error - ' + e.message);
                }
            } else {
                console.log('   ✗ Process not found');
            }
            console.log('');
        } catch (e) {
            console.log('   ✗ Error: ' + e.message);
            console.log('');
        }
    }
}
EOF
