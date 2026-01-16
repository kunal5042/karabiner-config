#!/bin/bash

# Experiment with opening Slack channel
CHANNEL_ID="C07QGQYH64D"

echo "Attempting to open Slack channel: $CHANNEL_ID"

# Method 1: Try opening with slack:// URL (may prompt for team selection)
echo "Method 1: slack:// URL with channel ID only"
open "slack://channel?id=$CHANNEL_ID"

sleep 2

# Method 2: Try using AppleScript to navigate
echo "Method 2: Using AppleScript to open channel switcher"
osascript <<EOF
tell application "Slack"
    activate
    delay 0.5
end tell

tell application "System Events"
    -- Open channel switcher (Cmd+K)
    keystroke "k" using {command down}
    delay 0.5

    -- Paste the channel ID and press Enter
    keystroke "$CHANNEL_ID"
    delay 0.3
    keystroke return
end tell
EOF

echo "Done. Check if Slack opened the channel."
