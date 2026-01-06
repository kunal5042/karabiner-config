#!/bin/bash

# Debug log file
LOG_FILE="/tmp/karabiner-pop-tab.log"
echo "$(date): Script started" >> "$LOG_FILE"

# Get the frontmost application
frontApp=$(osascript -e 'tell application "System Events" to get name of first application process whose frontmost is true')
echo "$(date): Front app is: $frontApp" >> "$LOG_FILE"

# Convert to lowercase for comparison
frontAppLower=$(echo "$frontApp" | tr '[:upper:]' '[:lower:]')

if [[ "$frontAppLower" == "google chrome" ]] || [[ "$frontAppLower" == "brave browser" ]] || [[ "$frontAppLower" == "chromium" ]]; then
    echo "$(date): Executing Chrome/Brave/Chromium branch" >> "$LOG_FILE"
    # Chrome/Brave/Chromium - Use menu command
    osascript <<EOF 2>> "$LOG_FILE"
        tell application "System Events"
            tell process "$frontApp"
                click menu item "Move Tab to New Window" of menu "Tab" of menu bar 1
            end tell
        end tell
EOF
    echo "$(date): Chrome execution complete" >> "$LOG_FILE"

elif [[ "$frontAppLower" == "firefox" ]]; then
    echo "$(date): Executing Firefox branch" >> "$LOG_FILE"
    # Firefox - Get URL, close tab, open in new window
    osascript <<EOF 2>> "$LOG_FILE"
        tell application "System Events"
            tell process "firefox"
                -- Copy current URL
                keystroke "l" using {command down}
                delay 0.1
                keystroke "c" using {command down}
                delay 0.1
                -- Close current tab
                keystroke "w" using {command down}
                delay 0.1
                -- Open new window
                keystroke "n" using {command down}
                delay 0.2
                -- Paste URL and go
                keystroke "v" using {command down}
                delay 0.1
                keystroke return
            end tell
        end tell
EOF
    echo "$(date): Firefox execution complete" >> "$LOG_FILE"

elif [[ "$frontAppLower" == "safari" ]]; then
    echo "$(date): Executing Safari branch" >> "$LOG_FILE"
    # Safari - works with AppleScript
    osascript <<EOF 2>> "$LOG_FILE"
        tell application "Safari"
            set theURL to URL of current tab of front window
            tell front window
                close current tab
            end tell
            make new document
            set URL of front document to theURL
        end tell
EOF
    echo "$(date): Safari execution complete" >> "$LOG_FILE"
else
    echo "$(date): No matching browser found" >> "$LOG_FILE"
fi
