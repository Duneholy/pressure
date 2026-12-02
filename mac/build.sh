#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
export PYINSTALLER_CONFIG_DIR="$work/cache"
python_bin=${PYTHON:-python3}
"$python_bin" -m venv "$work/venv"
"$work/venv/bin/python" -m pip install -r mac/requirements.txt
icons="$work/Pressure.iconset"
mkdir -p "$icons" dist
swift mac/round-icon.swift mac/pressure.png "$work/icon.png"
for size in 16 32 128 256 512; do
    sips -z "$size" "$size" "$work/icon.png" --out "$icons/icon_${size}x${size}.png" >/dev/null
    sips -z "$((size*2))" "$((size*2))" "$work/icon.png" --out "$icons/icon_${size}x${size}@2x.png" >/dev/null
done
iconutil -c icns "$icons"
"$work/venv/bin/pyinstaller" --windowed --onedir --name 'The Pressure' \
    --osx-bundle-identifier com.duneholy.thepressure --icon "$work/Pressure.icns" \
    --paths "$PWD" --add-data "$PWD/frontend:frontend" \
    --hidden-import webview.platforms.cocoa --hidden-import uvicorn.loops.asyncio \
    --hidden-import uvicorn.protocols.http.h11_impl --hidden-import uvicorn.lifespan.on \
    --workpath "$work/build" --distpath "$work/dist" --specpath "$work" mac/desktop.py
mkdir "$work/image"
mv "$work/dist/The Pressure.app" "$work/image/"
ln -s /Applications "$work/image/Applications"
codesign --verify --deep --strict "$work/image/The Pressure.app"
hdiutil create -fs HFS+ -format UDZO -volname 'The Pressure' -srcfolder "$work/image" "$work/Pressure.dmg"
mv "$work/Pressure.dmg" "dist/The Pressure-$(uname -m).dmg"
