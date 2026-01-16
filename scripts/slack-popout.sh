#!/bin/bash

# Pop out Slack channels to separate windows using menu

TEAM_ID="E040G2TRLB1"
CHANNEL1_NAME="enterprise-eng-india"
CHANNEL1_ID="C07QGQYH64D"
CHANNEL2_NAME="break-reminder-ent-dev"
CHANNEL2_ID="C098PCHQQ1H"

echo "Opening channels and popping them out..."

# Activate Slack
osascript -e 'tell application "Slack" to activate'
sleep 1

# Navigate to first channel and pop it out
echo "Popping out $CHANNEL1_NAME..."
osascript <<EOF
tell application "System Events"
    -- Open quick switcher
    keystroke "k" using {command down}
    delay 0.5

    -- Type channel name
    keystroke "$CHANNEL1_NAME"
    delay 0.5

    -- Open in new window (Cmd+Enter directly from switcher)
    keystroke return using {command down}
    delay 1
end tell
EOF

# Navigate to second channel and pop it out
echo "Popping out $CHANNEL2_NAME..."
osascript <<EOF
tell application "System Events"
    -- Open quick switcher
    keystroke "k" using {command down}
    delay 0.5

    -- Type channel name
    keystroke "$CHANNEL2_NAME"
    delay 0.5

    -- Open in new window (Cmd+Enter directly from switcher)
    keystroke return using {command down}
    delay 1
end tell
EOF

echo "Waiting for windows to be ready..."
sleep 2

echo "Positioning windows..."
osascript <<'EOF'
tell application "Slack"
    activate
end tell

delay 1

tell application "System Events"
    tell process "Slack"
        set frontmost to true
        delay 0.5
    end tell

    -- Position first window (left half) - Ctrl+Option+L
    keystroke "l" using {control down, option down}
    delay 1

    -- Switch to next Slack window - Cmd+`
    keystroke "`" using {command down}
    delay 1

    -- Position second window (right half) - Ctrl+Option+;
    keystroke ";" using {control down, option down}
end tell
EOF

echo "Done!"
osascript -e 'display notification "Channels arranged side by side" with title "Slack Layout"'
