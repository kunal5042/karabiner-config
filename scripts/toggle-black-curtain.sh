#!/bin/bash

# Path to black curtain executable
BLACK_CURTAIN="/Users/kunal.wadhwa/karabiner-config/scripts/black-curtain"

# Check if black curtain is running
if pgrep -x "black-curtain" > /dev/null; then
    # It's running - kill it
    killall black-curtain
else
    # It's not running - start it
    "$BLACK_CURTAIN" &
fi
