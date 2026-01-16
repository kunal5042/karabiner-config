#!/bin/bash

# Turn off a monitor by setting luminance to 0 using m1ddc
# Usage: ./monitor-off.sh <display-number>
# Example: ./monitor-off.sh 1

DISPLAY_NUM=${1:-1}

# Store current luminance in temp file for restore
BRIGHTNESS_FILE="/tmp/monitor_${DISPLAY_NUM}_brightness"

# Try to get current luminance
CURRENT=$(m1ddc get luminance -d "$DISPLAY_NUM" 2>/dev/null)
if [ -n "$CURRENT" ]; then
    echo "$CURRENT" > "$BRIGHTNESS_FILE"
    echo "Saved luminance: $CURRENT for display $DISPLAY_NUM"
fi

# Turn off by setting luminance to 0
echo "Turning off display $DISPLAY_NUM..."
m1ddc set luminance 0 -d "$DISPLAY_NUM"

if [ $? -eq 0 ]; then
    echo "Display $DISPLAY_NUM turned off (luminance set to 0)"
else
    echo "Failed to control display $DISPLAY_NUM"
    echo "Note: Some displays may not support DDC control"
fi
