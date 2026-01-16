#!/bin/bash

# Clear all notifications from macOS Notification Center
# Uses JXA (JavaScript for Automation) to interact with UI elements

osascript -l JavaScript <<EOF
function run() {
    const systemEvents = Application('System Events');
    systemEvents.includeStandardAdditions = true;

    try {
        // Check if NotificationCenter process exists
        const processes = systemEvents.processes.whose({ name: 'NotificationCenter' });
        if (processes.length === 0) {
            console.log('NotificationCenter process not found - notification panel may not be open');
            return;
        }

        const notificationCenter = processes[0];

        // Get all windows
        const windows = notificationCenter.windows();
        if (windows.length === 0) {
            console.log('No Notification Center windows found');
            return;
        }

        let clearedCount = 0;
        const window = windows[0];

        // Get all UI elements in the window
        try {
            const allElements = window.entireContents();

            // Find all notification groups (they have Clear All, Close, or similar actions)
            for (let i = allElements.length - 1; i >= 0; i--) {
                try {
                    const element = allElements[i];
                    const role = element.role();

                    // Look for groups that might be notifications
                    if (role === 'AXGroup') {
                        const actions = element.actions();

                        // Check if this group has Clear/Close actions
                        for (let j = 0; j < actions.length; j++) {
                            const action = actions[j];
                            const actionName = action.name();

                            // Look for Clear All, Close, or similar actions
                            if (actionName && (
                                actionName.includes('Clear All') ||
                                actionName.includes('Close') ||
                                actionName === 'AXCancel'
                            )) {
                                action.perform();
                                clearedCount++;
                                delay(0.05);
                                break;
                            }
                        }
                    }
                } catch (e) {
                    // Skip elements we can't access
                    continue;
                }
            }

            if (clearedCount === 0) {
                console.log('No notifications found to clear');
            } else {
                console.log('Cleared ' + clearedCount + ' notification(s)');
            }

        } catch (e) {
            console.log('Error accessing notification elements: ' + e.message);
        }

    } catch (error) {
        console.log('Error clearing notifications: ' + error.message);
    }
}
EOF
