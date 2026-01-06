#!/bin/bash

# Auto-scroll through apps while Right Command is held
# User releases key to select the currently highlighted app

osascript -e 'tell application "System Events"' \
  -e 'key down command' \
  -e 'repeat 20 times' \
  -e 'keystroke tab' \
  -e 'delay 0.12' \
  -e 'end repeat' \
  -e 'key up command' \
  -e 'end tell'
