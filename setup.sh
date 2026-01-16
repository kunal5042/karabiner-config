#!/bin/bash

# Setup script for karabiner-config
# Installs all required dependencies

set -e

echo "======================================"
echo "Karabiner Config Setup"
echo "======================================"
echo ""

# Check if Homebrew is installed
if ! command -v brew &> /dev/null; then
    echo "❌ Homebrew not found!"
    echo ""
    echo "Please install Homebrew first:"
    echo "  /bin/bash -c \"\$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)\""
    echo ""
    exit 1
fi

echo "✅ Homebrew found"
echo ""

# Check for icalBuddy
echo "Checking dependencies..."
echo ""

if command -v icalBuddy &> /dev/null; then
    echo "✅ icalBuddy already installed"
else
    echo "📦 Installing icalBuddy..."
    brew install ical-buddy

    if [ $? -eq 0 ]; then
        echo "✅ icalBuddy installed successfully"
    else
        echo "❌ Failed to install icalBuddy"
        exit 1
    fi
fi

echo ""
echo "======================================"
echo "Setup Complete!"
echo "======================================"
echo ""
echo "Installed dependencies:"
echo "  • icalBuddy - Fast Calendar access for Zoom meeting join"
echo ""
echo "Next steps:"
echo "  1. Run 'npm run build' to generate Karabiner config"
echo "  2. Reload Karabiner-Elements"
echo ""
echo "Available scripts:"
echo "  • scripts/zoom-join-calendar.sh - Join current/next Zoom meeting"
echo "  • scripts/notification-clear-all.sh - Clear all notifications"
echo "  • scripts/notification-click-top.sh - Click top notification"
echo ""
