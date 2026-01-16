#!/bin/bash

# Slack Layout Manager
# Opens Slack channels in separate windows and positions them using Rectangle

# Source configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CONFIG_FILE="$SCRIPT_DIR/../slack-config.sh"

if [ ! -f "$CONFIG_FILE" ]; then
    echo "Error: Configuration file not found: $CONFIG_FILE"
    osascript -e 'display notification "Configuration file not found" with title "Slack Layout Error"'
    exit 1
fi

source "$CONFIG_FILE"

# Get layout name from argument or use default
LAYOUT_NAME="${1:-grid-2x2}"

if [ -z "${LAYOUTS[$LAYOUT_NAME]}" ]; then
    echo "Error: Layout '$LAYOUT_NAME' not found in configuration"
    echo "Available layouts: ${!LAYOUTS[@]}"
    exit 1
fi

# Parse layout configuration
IFS=':' read -r channel_list position_list <<< "${LAYOUTS[$LAYOUT_NAME]}"
IFS=',' read -ra CHANNEL_NAMES <<< "$channel_list"
IFS=',' read -ra POSITIONS <<< "$position_list"

echo "Opening Slack layout: $LAYOUT_NAME"
echo "Channels: ${CHANNEL_NAMES[@]}"
echo "Positions: ${POSITIONS[@]}"

# Open each channel in a separate window
for channel_name in "${CHANNEL_NAMES[@]}"; do
    channel_id="${CHANNELS[$channel_name]}"

    if [ -z "$channel_id" ]; then
        echo "Warning: Channel '$channel_name' not found in configuration"
        continue
    fi

    echo "Opening channel: $channel_name ($channel_id)"

    # Open Slack channel URL
    open "slack://channel?team=$TEAM_ID&id=$channel_id"

    # Small delay to let window open
    sleep 0.5
done

# Wait for all windows to open
echo "Waiting for windows to open..."
sleep 2

# Position windows using Rectangle shortcuts
echo "Positioning windows..."

# Get list of Slack windows
window_count=0
for i in "${!POSITIONS[@]}"; do
    position="${POSITIONS[$i]}"
    rect_key="${RECTANGLE_KEYS[$position]}"

    if [ -z "$rect_key" ]; then
        echo "Warning: Rectangle key not found for position: $position"
        continue
    fi

    echo "Positioning window $((i+1)) to $position (Ctrl+Cmd+$rect_key)"

    # Activate Slack and bring window to front
    osascript <<EOF
tell application "Slack"
    activate
    set index of window $((i+1)) to 1
end tell

delay 0.3

tell application "System Events"
    keystroke "$rect_key" using {control down, command down}
end tell
EOF

    sleep 0.5
done

echo "Layout applied successfully!"
osascript -e "display notification \"Opened $window_count windows in $LAYOUT_NAME layout\" with title \"Slack Layout\""
