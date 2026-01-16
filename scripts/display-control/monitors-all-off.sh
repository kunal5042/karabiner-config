#!/bin/bash
# Turn off all external monitors
echo "Turning off all external displays..."
$(dirname "$0")/monitor-off.sh 1
$(dirname "$0")/monitor-off.sh 2
echo "All displays turned off"
