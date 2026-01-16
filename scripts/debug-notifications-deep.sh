#!/bin/bash

# Deep inspection of notification UI elements

osascript -l JavaScript <<EOF
function inspectElement(element, indent = '', maxDepth = 3, currentDepth = 0) {
    if (currentDepth >= maxDepth) return;

    try {
        const role = element.role();
        const desc = element.description();
        const name = element.name ? element.name() : '(no name)';

        console.log(indent + '- Role: ' + role + ', Desc: ' + desc + ', Name: ' + name);

        // Check for actions
        try {
            const actions = element.actions();
            if (actions.length > 0) {
                const actionNames = [];
                for (let i = 0; i < actions.length; i++) {
                    actionNames.push(actions[i].name());
                }
                console.log(indent + '  Actions: ' + actionNames.join(', '));
            }
        } catch (e) {}

        // Recurse into children
        try {
            const children = element.uiElements();
            if (children.length > 0 && children.length < 50) {
                for (let i = 0; i < Math.min(children.length, 10); i++) {
                    inspectElement(children[i], indent + '  ', maxDepth, currentDepth + 1);
                }
            }
        } catch (e) {}

    } catch (e) {
        console.log(indent + '- Error: ' + e.message);
    }
}

function run() {
    const systemEvents = Application('System Events');
    systemEvents.includeStandardAdditions = true;

    console.log('=== DEEP NOTIFICATION CENTER INSPECTION ===\n');

    try {
        const processes = systemEvents.processes.whose({ name: 'NotificationCenter' });
        if (processes.length === 0) {
            console.log('NotificationCenter process not found');
            return;
        }

        const proc = processes[0];
        const windows = proc.windows();

        if (windows.length === 0) {
            console.log('No windows found');
            return;
        }

        console.log('Window structure:');
        const window = windows[0];

        // Inspect entire hierarchy
        try {
            const allElements = window.entireContents();
            console.log('Total elements in window: ' + allElements.length);

            // Look for specific useful elements
            for (let i = 0; i < Math.min(allElements.length, 30); i++) {
                const el = allElements[i];
                try {
                    const role = el.role();
                    const desc = el.description();

                    // Look for interesting elements
                    if (role === 'AXButton' || role === 'AXGroup' || role === 'AXStaticText' ||
                        desc.includes('Clear') || desc.includes('close') || desc.includes('notification')) {
                        console.log('');
                        console.log('[' + i + '] ' + role + ' - ' + desc);

                        // Try to get name
                        try {
                            const name = el.name();
                            if (name) console.log('    Name: ' + name);
                        } catch (e) {}

                        // Check for actions
                        try {
                            const actions = el.actions();
                            if (actions.length > 0) {
                                const actionNames = [];
                                for (let j = 0; j < actions.length; j++) {
                                    actionNames.push(actions[j].name());
                                }
                                console.log('    Actions: ' + actionNames.join(', '));
                            }
                        } catch (e) {}

                        // Check if it's a group, show children count
                        if (role === 'AXGroup') {
                            try {
                                const children = el.uiElements();
                                console.log('    Children: ' + children.length);
                            } catch (e) {}
                        }
                    }
                } catch (e) {
                    // Skip elements we can't access
                }
            }
        } catch (e) {
            console.log('Error getting entireContents: ' + e.message);
        }

    } catch (e) {
        console.log('Error: ' + e.message);
    }
}
EOF
