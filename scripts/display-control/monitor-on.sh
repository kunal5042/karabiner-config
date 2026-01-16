#!/bin/bash

# Turn on a monitor by restoring luminance using m1ddc
# Usage: ./monitor-on.sh <display-number> [luminance]
# Example: ./monitor-on.sh 1
# Example: ./monitor-on.sh 1 75

DISPLAY_NUM=${1:-1}
DEFAULT_BRIGHTNESS=75
BRIGHTNESS_FILE="/tmp/monitor_${DISPLAY_NUM}_brightness"

# Use provided luminance, or saved luminance, or default
if [ -n "$2" ]; then
    BRIGHTNESS=$2
elif [ -f "$BRIGHTNESS_FILE" ]; then
    BRIGHTNESS=$(cat "$BRIGHTNESS_FILE")
    echo "Restoring saved luminance: $BRIGHTNESS"
else
    BRIGHTNESS=$DEFAULT_BRIGHTNESS
    echo "Using default luminance: $BRIGHTNESS"
fi

# Turn on by setting luminance to saved/provided value
echo "Turning on display $DISPLAY_NUM to luminance $BRIGHTNESS..."
m1ddc set luminance "$BRIGHTNESS" -d "$DISPLAY_NUM"

if [ $? -eq 0 ]; then
    echo "Display $DISPLAY_NUM turned on (luminance set to $BRIGHTNESS)"
else
    echo "Failed to control display $DISPLAY_NUM"
    echo "Note: Some displays may not support DDC control"
fi
