#!/bin/sh
# attels.mjs changes the top photo every 3 seconds: take "&& node attels.mjs" out to switch it off.
# Usage: sh build.sh  (rebuilds the site, adds the offer, makes the zip)
cd "$(dirname "$0")"
B=$(ls -d "$LOCALAPPDATA"/Claude-Data/*/rpm/*/*/plugin_*/skills/build-website/build.mjs | head -1)
rm -rf site/assets/img
node "$B" site site.json --look && node piedavajums.mjs && node attels.mjs && node forma.mjs && node viens-fails.mjs && rm -f virte-site.zip && (cd site && /c/Windows/System32/tar.exe -a -c -f ../virte-site.zip *) && ls -la virte-site.zip
