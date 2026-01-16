#!/bin/bash

# Debug script to open Slack channels in separate windows

TEAM_ID="E040G2TRLB1"
CHANNEL1_NAME="enterprise-eng-india"
CHANNEL1_ID="C07QGQYH64D"
CHANNEL2_NAME="break-reminder-ent-dev"
CHANNEL2_ID="C098PCHQQ1H"

echo "Opening Slack channels in separate windows..."

# Activate Slack first
osascript -e 'tell application "Slack" to activate'
sleep 1

# Open first channel in new window
echo "Opening $CHANNEL1_NAME in new window..."
osascript <<EOF
tell application "System Events"
    -- Open channel switcher (Cmd+K)
    keystroke "k" using {command down}
    delay 0.5

    -- Type channel name
    keystroke "$CHANNEL1_NAME"
    delay 0.5

    -- Open in new window (Shift+Enter)
    keystroke return using {shift down}
    delay 1
end tell
EOF

# Open second channel in new window
echo "Opening $CHANNEL2_NAME in new window..."
osascript <<EOF
tell application "System Events"
    -- Open channel switcher (Cmd+K)
    keystroke "k" using {command down}
    delay 0.5

    -- Type channel name
    keystroke "$CHANNEL2_NAME"
    delay 0.5

    -- Open in new window (Shift+Enter)
    keystroke return using {shift down}
    delay 1
end tell
EOF

echo "Waiting for windows to open..."
sleep 2

# Position windows
echo "Positioning windows..."
osascript <<'EOF'
tell application "Slack" to activate

tell application "System Events"
    -- Position first window (left half)
    key code 123 using {control down, option down}
    delay 0.5

    -- Switch to next window
    keystroke "`" using {command down}
    delay 0.5

    -- Position second window (right half)
    key code 124 using {control down, option down}
end tell
EOF

echo "Done!"
