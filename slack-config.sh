#!/bin/bash

# Slack Layout Configuration
# Edit these values for your setup

# Slack Team ID (from URL: https://app.slack.com/client/TEAM_ID/...)
TEAM_ID="E040G2TRLB1"

# Define your channels (name:ID pairs)
# Get channel IDs from Slack URLs: https://app.slack.com/client/TEAM_ID/CHANNEL_ID
declare -A CHANNELS=(
    ["enterprise-eng-india"]="C07QGQYH64D"
    ["break-reminder-ent-dev"]="C098PCHQQ1H"
)

# Define layouts
# Format: "layout_name:channel1,channel2,channel3,channel4:position1,position2,position3,position4"
declare -A LAYOUTS=(
    ["two-columns"]="enterprise-eng-india,break-reminder-ent-dev:left-half,right-half"
    ["grid-2x2"]="enterprise-eng-india,break-reminder-ent-dev,enterprise-eng-india,break-reminder-ent-dev:top-left,top-right,bottom-left,bottom-right"
    # Add more layouts here
)

# Rectangle keyboard shortcuts (Ctrl+Cmd+Key)
declare -A RECTANGLE_KEYS=(
    ["top-left"]="u"
    ["top-right"]="i"
    ["bottom-left"]="j"
    ["bottom-right"]="k"
    ["left-half"]="left_arrow"
    ["right-half"]="right_arrow"
    ["first-third"]="d"
    ["center-third"]="f"
    ["last-third"]="g"
)
