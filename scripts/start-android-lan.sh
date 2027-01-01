#!/data/data/com.termux/files/usr/bin/bash
set -euo pipefail

# Set LAN_HOST to the Wi-Fi address shown by Android/Termux, for example:
# LAN_HOST=192.168.1.23 npm run start:android-lan
if [[ -z "${LAN_HOST:-}" ]]; then
  echo "LAN_HOST is required. Find the phone's Wi-Fi IPv4 address, then run:"
  echo "  LAN_HOST=192.168.1.23 npm run start:android-lan"
  exit 1
fi

if [[ ! "$LAN_HOST" =~ ^[0-9]{1,3}(\\.[0-9]{1,3}){3}$ ]]; then
  echo "LAN_HOST must be an IPv4 address."
  exit 1
fi

export GAME_ENV=dev
export ANDROID_LAN_MODE=1
export DOMAIN=localhost
export GAME_HOST="$LAN_HOST"
export NUM_WORKERS=1
export INSTANCE_LETTER=a
export GIT_COMMIT=ANDROID-LAN
export TURNSTILE_SITE_KEY=1x00000000000000000000AA
export API_KEY=ANDROID_LAN_NO_PUBLIC_API
export LOBBY_COORDINATOR=off
export CDN_BASE=

echo "Starting private OpenFront LAN host."
echo "Open http://$LAN_HOST:3000 on both phones."
echo "Keep this process running while playing."
exec npx tsx src/server/Server.ts
