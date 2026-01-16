#!/bin/bash

# Open Gemini in incognito Chrome window
open -na "Google Chrome" --args --incognito "https://gemini.google.com/app"

# Wait for Chrome to open and page to load
osascript <<'EOF'
tell application "Google Chrome"
    repeat 20 times
        try
            set loading to loading of active tab of front window
            if loading is false then
                exit repeat
            end if
        end try
        delay 0.5
    end repeat
end tell

-- Wait a bit more for dialog to appear after page load
delay 2

-- Press Escape to dismiss dialog
tell application "System Events"
    keystroke (ASCII character 27)
    delay 0.5
    keystroke (ASCII character 27)
end tell
EOF
