#!/bin/bash

# Get frontmost app info
frontApp=$(osascript -e 'tell application "System Events" to get name of first application process whose frontmost is true')
bundleID=$(osascript -e 'tell application "System Events" to get bundle identifier of first application process whose frontmost is true')

echo "Frontmost app name: $frontApp"
echo "Bundle identifier: $bundleID"

osascript -e "display notification \"$bundleID\" with title \"Bundle ID: $frontApp\""
