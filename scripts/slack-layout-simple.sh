#!/bin/bash

# Simple Slack Layout - Two Columns
# Edit the variables below to customize

TEAM_ID="E040G2TRLB1"

# Channel 1 (left side)
CHANNEL1_NAME="enterprise-eng-india"
CHANNEL1_ID="C07QGQYH64D"

# Channel 2 (right side)
CHANNEL2_NAME="break-reminder-ent-dev"
CHANNEL2_ID="C098PCHQQ1H"

echo "Opening Slack channels in two-column layout..."

# Open first channel
echo "Opening: $CHANNEL1_NAME"
open "slack://channel?team=$TEAM_ID&id=$CHANNEL1_ID"
sleep 1

# Open second channel
echo "Opening: $CHANNEL2_NAME"
open "slack://channel?team=$TEAM_ID&id=$CHANNEL2_ID"
sleep 2

echo "Positioning windows..."

# Activate Slack and position windows
osascript <<'EOF'
tell application "Slack" to activate
delay 1

tell application "System Events"
    -- Position first window (left half)
    key code 123 using {control down, option down}
    delay 0.5

    -- Switch to next Slack window
    keystroke "`" using {command down}
    delay 0.5

    -- Position second window (right half)
    key code 124 using {control down, option down}
end tell
EOF

echo "Done! Channels arranged side by side."
osascript -e 'display notification "Channels arranged in two columns" with title "Slack Layout"'
