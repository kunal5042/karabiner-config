#!/bin/bash

# Un-minimize all windows of the frontmost application

osascript <<'EOF'
tell application "System Events"
    set frontProcess to first application process whose frontmost is true
    set frontAppName to name of frontProcess

    tell frontProcess
        set windowList to windows
        repeat with aWindow in windowList
            try
                if value of attribute "AXMinimized" of aWindow is true then
                    set value of attribute "AXMinimized" of aWindow to false
                end if
            end try
        end repeat
    end tell
end tell

-- Activate the app to bring windows to front
tell application frontAppName to activate
EOF
