#!/bin/bash
# Turn on all external monitors
echo "Turning on all external displays..."
$(dirname "$0")/monitor-on.sh 1
$(dirname "$0")/monitor-on.sh 2
echo "All displays turned on"
