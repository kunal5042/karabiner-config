#!/bin/bash

# Join current or next Zoom meeting from Calendar using icalBuddy
# Run setup.sh first to install dependencies

# Log to file for debugging when run from Karabiner
LOG_FILE="/tmp/zoom-join-calendar.log"
exec > "$LOG_FILE" 2>&1

LOG_START=$(date +%s)

echo "[START] Script started at $(date)"
echo "[ENV] PATH=$PATH"
echo "[ENV] USER=$USER"

# Find icalBuddy - check Homebrew locations first (for Karabiner compatibility)
ICALBUDDY=""
if [ -x "/opt/homebrew/bin/icalBuddy" ]; then
    ICALBUDDY="/opt/homebrew/bin/icalBuddy"
elif [ -x "/usr/local/bin/icalBuddy" ]; then
    ICALBUDDY="/usr/local/bin/icalBuddy"
elif command -v icalBuddy &> /dev/null; then
    ICALBUDDY="icalBuddy"
else
    echo "[ERROR] icalBuddy not found. Please run setup.sh first."
    osascript -e 'display notification "Please run setup.sh to install dependencies" with title "Zoom Join Error"'
    exit 1
fi

echo "[CALENDAR] Fetching today's events from work calendar..."
echo "[CALENDAR] Using icalBuddy: $ICALBUDDY"
FETCH_START=$(date +%s)

# Get today's events from work calendar
# -n = no titles for sections
# -nc = no calendar names
# -iep = include properties
# -ic = include only this calendar
EVENTS=$("$ICALBUDDY" -n -nc -iep "title,datetime,notes,url" -ic "kunal.wadhwa@toasttab.com" eventsToday 2>&1)

FETCH_END=$(date +%s)
FETCH_TIME=$((FETCH_END - FETCH_START))
echo "[CALENDAR] Fetched events in ${FETCH_TIME} seconds"
echo "[CALENDAR] Events returned: $(echo "$EVENTS" | wc -l) lines"
echo "[CALENDAR] First 200 chars: ${EVENTS:0:200}"

if [ -z "$EVENTS" ]; then
    echo "[RESULT] No events found today"
    osascript -e 'display notification "No upcoming Zoom meetings found today" with title "Zoom Join"'
    LOG_END=$(date +%s)
    TOTAL_TIME=$((LOG_END - LOG_START))
    echo "[END] Total script time: ${TOTAL_TIME} seconds"
    exit 0
fi

echo "[PROCESSING] Searching for Zoom links..."

# Parse events and find Zoom links
current_time=$(date +%s)
best_meeting=""
best_url=""
best_time=9999999999

while IFS= read -r line; do
    # Skip empty lines
    [ -z "$line" ] && continue

    # Extract event title (first line of each event)
    if [[ $line =~ ^[[:space:]]*[•-][[:space:]]*(.*)[[:space:]]*$ ]]; then
        event_title="${BASH_REMATCH[1]}"
        event_notes=""
        event_url=""
        event_time=""
        continue
    fi

    # Extract date/time
    if [[ $line =~ at[[:space:]]+([0-9]{1,2}:[0-9]{2}[[:space:]]*(AM|PM)) ]]; then
        event_time="${BASH_REMATCH[1]}"
    fi

    # Extract URL field
    if [[ $line =~ url:[[:space:]]*(https?://.*zoom\.us/[^[:space:]]*) ]]; then
        event_url="${BASH_REMATCH[1]}"
    fi

    # Extract notes (may contain Zoom link)
    if [[ $line =~ notes:[[:space:]]*(.*) ]]; then
        event_notes="${BASH_REMATCH[1]}"
        # Try to extract zoom link from notes
        if [[ $event_notes =~ (https?://[^[:space:]]*zoom\.us/[^[:space:]<>\"\']*) ]]; then
            [ -z "$event_url" ] && event_url="${BASH_REMATCH[1]}"
        fi
    fi

    # If we found a zoom URL for this event
    if [ -n "$event_url" ]; then
        # Clean up URL (remove trailing punctuation)
        event_url=$(echo "$event_url" | sed 's/[,;:!?)\]]*$//')

        echo "[FOUND] Zoom meeting: $event_title"
        echo "[FOUND] URL: $event_url"

        # Use first meeting found (icalBuddy returns chronologically)
        if [ -z "$best_meeting" ]; then
            best_meeting="$event_title"
            best_url="$event_url"
            best_time="$event_time"
        fi
    fi
done <<< "$EVENTS"

if [ -n "$best_url" ]; then
    echo "[RESULT] Selected meeting: $best_meeting"
    echo "[RESULT] Time: $best_time"
    echo "[RESULT] URL: $best_url"

    # Show notification
    osascript -e "display notification \"Joining: $best_meeting\" with title \"Zoom Meeting\" subtitle \"$best_time\""

    # Open Zoom
    echo "[ZOOM] Opening Zoom..."
    open "$best_url"

    LOG_END=$(date +%s)
    TOTAL_TIME=$((LOG_END - LOG_START))
    echo "[END] Total script time: ${TOTAL_TIME} seconds"
    echo "Joined: $best_meeting"
else
    echo "[RESULT] No Zoom meetings found"
    osascript -e 'display notification "No upcoming Zoom meetings found today" with title "Zoom Join"'
    LOG_END=$(date +%s)
    TOTAL_TIME=$((LOG_END - LOG_START))
    echo "[END] Total script time: ${TOTAL_TIME} seconds"
    echo "No meetings found"
fi
