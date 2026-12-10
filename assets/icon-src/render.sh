#!/bin/sh
# Renders the app icons from icon.html with headless Chrome (1024×1024 PNGs).
set -e
cd "$(dirname "$0")"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
OUT=../images
render() {
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
    --default-background-color=00000000 --allow-file-access-from-files \
    --window-size=1024,1024 --screenshot="$OUT/$2" "file://$PWD/icon.html?mode=$1" >/dev/null 2>&1
}
render full icon.png
render fg adaptive-icon.png
render mono monochrome-icon.png
echo "rendered: icon.png adaptive-icon.png monochrome-icon.png"
