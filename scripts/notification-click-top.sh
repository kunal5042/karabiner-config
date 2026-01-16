#!/bin/bash

# Click/open the top (most recent) notification from macOS Notification Center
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

        const window = windows[0];
        let clicked = false;

        // Get all UI elements in the window
        try {
            const allElements = window.entireContents();

            // Find notification groups (they have AXPress or Show Details actions)
            let notificationGroups = [];

            for (let i = 0; i < allElements.length; i++) {
                try {
                    const element = allElements[i];
                    const role = element.role();

                    // Look for groups that are notifications
                    if (role === 'AXGroup') {
                        const actions = element.actions();

                        // Check if this group has AXPress or Show Details action (notification indicators)
                        for (let j = 0; j < actions.length; j++) {
                            const action = actions[j];
                            const actionName = action.name();

                            if (actionName && (
                                actionName === 'AXPress' ||
                                actionName.includes('Show Details')
                            )) {
                                notificationGroups.push(element);
                                break;
                            }
                        }
                    }
                } catch (e) {
                    // Skip elements we can't access
                    continue;
                }
            }

            // Click the first (top) notification
            if (notificationGroups.length > 0) {
                const topNotification = notificationGroups[0];
                const actions = topNotification.actions();

                // Try to find and perform AXPress action
                for (let i = 0; i < actions.length; i++) {
                    const action = actions[i];
                    const actionName = action.name();

                    if (actionName === 'AXPress') {
                        action.perform();
                        console.log('Clicked top notification');
                        clicked = true;
                        break;
                    }
                }

                if (!clicked) {
                    // Fallback: try to click the group directly
                    try {
                        topNotification.click();
                        console.log('Clicked top notification group');
                        clicked = true;
                    } catch (e) {
                        console.log('Could not click notification: ' + e.message);
                    }
                }
            } else {
                console.log('No notifications found');
            }

        } catch (e) {
            console.log('Error accessing notification elements: ' + e.message);
        }

    } catch (error) {
        console.log('Error clicking top notification: ' + error.message);
    }
}
EOF
