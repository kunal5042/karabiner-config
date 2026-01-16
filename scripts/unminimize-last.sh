#!/bin/bash

# Un-minimize only the most recently minimized window

osascript <<'EOF'
tell application "System Events"
    set frontProcess to first application process whose frontmost is true
    set frontAppName to name of frontProcess

    tell frontProcess
        set minimizedWindows to {}
        set windowList to windows

        -- Find all minimized windows
        repeat with aWindow in windowList
            try
                if value of attribute "AXMinimized" of aWindow is true then
                    set end of minimizedWindows to aWindow
                end if
            end try
        end repeat

        -- Un-minimize the first (most recent) one
        if (count of minimizedWindows) > 0 then
            set value of attribute "AXMinimized" of item 1 of minimizedWindows to false
        end if
    end tell
end tell

tell application frontAppName to activate
EOF
