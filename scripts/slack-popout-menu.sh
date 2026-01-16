#!/bin/bash

# Pop out Slack channels using right-click menu

TEAM_ID="E040G2TRLB1"
CHANNEL1_NAME="enterprise-eng-india"
CHANNEL2_NAME="break-reminder-ent-dev"

echo "Opening channels in separate windows..."

osascript <<EOF
tell application "Slack"
    activate
end tell

delay 1

tell application "System Events"
    tell process "Slack"
        -- Find and right-click first channel
        set channelItem to UI element "$CHANNEL1_NAME" of list 1 of scroll area 1 of group 1 of group 1 of window 1

        -- Right click on channel
        perform action "AXShowMenu" of channelItem
        delay 0.5

        -- Click "Open in new window"
        click menu item "Open in new window" of menu 1 of channelItem
        delay 1

        -- Find and right-click second channel
        set channelItem2 to UI element "$CHANNEL2_NAME" of list 1 of scroll area 1 of group 1 of group 1 of window 1

        -- Right click
        perform action "AXShowMenu" of channelItem2
        delay 0.5

        -- Click "Open in new window"
        click menu item "Open in new window" of menu 1 of channelItem2
        delay 1
    end tell
end tell
EOF

echo "Positioning windows..."
osascript <<'EOF'
tell application "Slack" to activate
delay 0.5

tell application "System Events"
    -- Position first window (left)
    key code 123 using {control down, option down}
    delay 0.5

    -- Switch to next window
    keystroke "`" using {command down}
    delay 0.5

    -- Position second window (right)
    key code 124 using {control down, option down}
end tell
EOF

echo "Done!"
osascript -e 'display notification "Channels arranged side by side" with title "Slack Layout"'
