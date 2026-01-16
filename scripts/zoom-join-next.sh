#!/bin/bash

# Join current or next Zoom meeting from Calendar with mic/video off

LOG_FILE="/tmp/zoom-join-next.log"
echo "==================== $(date) ====================" >> "$LOG_FILE"
echo "Script started" >> "$LOG_FILE"

meeting_data=$(osascript <<'EOF'
on run
    set currentDate to current date
    set targetMeeting to missing value
    set targetURL to ""

    tell application "Calendar"
        set todayStart to current date
        set time of todayStart to 0
        set todayEnd to todayStart + (24 * 60 * 60)
        set futureLimit to currentDate + (12 * 60 * 60)

        set allCalendars to every calendar

        repeat with cal in allCalendars
            set todayEvents to (every event of cal whose start date ≥ todayStart and start date ≤ todayEnd)

            repeat with evt in todayEvents
                try
                    set startTime to (start date of evt)
                    set endTime to (end date of evt)

                    -- Check if meeting is current or upcoming
                    if endTime > currentDate and startTime < futureLimit then
                        set eventDesc to description of evt
                        set eventURL to url of evt
                        set eventNotes to ""
                        if eventDesc is not missing value then
                            set eventNotes to eventDesc as string
                        end if

                        set zoomLink to ""
                        if eventNotes contains "zoom.us" then
                            set AppleScript's text item delimiters to "zoom.us/"
                            set parts to text items of eventNotes
                            if (count of parts) > 1 then
                                set zoomLink to "https://zoom.us/" & (item 2 of parts)
                                set AppleScript's text item delimiters to {" ", return, linefeed, tab, "<", ">", "\"", "?"}
                                set zoomLink to "https://zoom.us/" & (item 1 of text items of (item 2 of parts))
                            end if
                        end if

                        if eventURL is not missing value and eventURL contains "zoom.us" then
                            set zoomLink to eventURL
                        end if

                        if zoomLink is not "" then
                            if targetMeeting is missing value then
                                set targetMeeting to evt
                                set targetURL to zoomLink
                            else
                                set targetStart to (start date of targetMeeting)
                                if startTime < targetStart then
                                    set targetMeeting to evt
                                    set targetURL to zoomLink
                                end if
                            end if
                        end if
                    end if
                end try
            end repeat
        end repeat
    end tell

    if targetMeeting is not missing value then
        return targetURL
    else
        return ""
    end if
end run
EOF
)

echo "AppleScript completed" >> "$LOG_FILE"

if [ -z "$meeting_data" ]; then
    echo "No meeting found" >> "$LOG_FILE"
    osascript -e "display notification \"No upcoming Zoom meetings found today\" with title \"Zoom Join\""
    exit 0
fi

meeting_url=$(echo "$meeting_data" | sed 's/[[:space:]].*$//')
echo "Found meeting: $meeting_url" >> "$LOG_FILE"

echo "Opening Zoom..." >> "$LOG_FILE"
open "$meeting_url"

sleep 2

echo "Muting audio/video..." >> "$LOG_FILE"
osascript -e 'tell application "System Events" to tell application process "zoom.us" to keystroke "a" using {command down, shift down}' 2>/dev/null
sleep 0.2
osascript -e 'tell application "System Events" to tell application process "zoom.us" to keystroke "v" using {command down, shift down}' 2>/dev/null

osascript -e "display notification \"Joining meeting with audio/video off\" with title \"Zoom Join\""
echo "Done" >> "$LOG_FILE"
