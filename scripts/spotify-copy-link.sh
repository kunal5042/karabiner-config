#!/bin/bash

# Debug log file
LOG_FILE="/tmp/karabiner-spotify-link.log"
echo "$(date): ========== Script started ==========" >> "$LOG_FILE"
echo "$(date): Running from: $0" >> "$LOG_FILE"
echo "$(date): Current user: $USER" >> "$LOG_FILE"
echo "$(date): PWD: $PWD" >> "$LOG_FILE"

# Show notification immediately to confirm script is running
osascript -e 'display notification "Script triggered!" with title "Spotify Link Debug"'

# Check if Spotify is running
if ! pgrep -x "Spotify" > /dev/null; then
    echo "$(date): Spotify is not running!" >> "$LOG_FILE"
    exit 1
fi

echo "$(date): Spotify is running, getting track info..." >> "$LOG_FILE"

# Get current track and position from Spotify
result=$(osascript <<EOF
tell application "Spotify"
    if player state is playing or player state is paused then
        set trackID to id of current track
        set trackName to name of current track
        set trackArtist to artist of current track
        set playerPos to player position as integer
        return trackID & "|" & playerPos & "|" & trackName & " - " & trackArtist
    else
        return "NOTPLAYING"
    end if
end tell
EOF
)

echo "$(date): Spotify result: $result" >> "$LOG_FILE"

if [[ -z "$result" ]]; then
    echo "$(date): ERROR: Empty result from Spotify" >> "$LOG_FILE"
    exit 1
fi

if [[ "$result" == "NOTPLAYING" ]]; then
    echo "$(date): No track playing" >> "$LOG_FILE"
    osascript -e 'display notification "No track is playing" with title "Spotify"'
    exit 0
fi

# Parse the result
IFS='|' read -r trackID playerPos trackInfo <<< "$result"

# Extract track ID from spotify:track:XXXXX format
trackIDClean=$(echo "$trackID" | sed 's/spotify:track://')

# Build shareable URL with timestamp
shareURL="https://open.spotify.com/track/${trackIDClean}?t=${playerPos}"

echo "$(date): Track: $trackInfo" >> "$LOG_FILE"
echo "$(date): URL: $shareURL" >> "$LOG_FILE"

# Copy to clipboard
echo -n "$shareURL" | pbcopy

echo "$(date): Copied to clipboard" >> "$LOG_FILE"

# Optional: Show notification
osascript -e "display notification \"$trackInfo @ ${playerPos}s\" with title \"Spotify Link Copied\""
