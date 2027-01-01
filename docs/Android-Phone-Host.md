# Android phone-hosted LAN mode

This is an experimental local-host mode for running the OpenFront Node server
on an Android phone with a Node.js runtime (for example, Termux). The server
serves the locally built game and assets. Single-player matches use the
browser's existing LocalServer simulation, so they do not need a public game
server or a second device. Another phone on the same Wi-Fi network can open the
host phone's address, but that is separate from local split-screen play.

## Requirements

- Android phone with enough free memory and storage for the repository, Node
  dependencies, and generated game assets.
- A Node.js 24.x runtime compatible with the repository's package engines, plus
  npm 12.x.
- Both phones connected to the same Wi-Fi network. Mobile hotspot may work if
  Android allows clients to communicate with each other.
- The repository and dependencies must already be present on the host phone.
  Initial setup/build may require internet; gameplay is intended to use the
  locally hosted server and assets.

## Build and start

From the repository directory on the host phone:

```sh
npm ci --ignore-scripts
npm run build-dev
LAN_HOST=192.168.1.23 npm run start:android-lan
```

Replace the example address with the host phone's Wi-Fi IPv4 address. Keep the
server process running. On both phones, open:

```
http://192.168.1.23:3000
```

The local server uses one worker to reduce resource use. Android LAN mode
disables public cluster check-ins. Development builds run single-player turns
through the in-browser LocalServer and skip the optional single-player cloud
heartbeat and game-record upload. With the app bundle and map assets already
built and served locally, a single-player match does not need internet access.
The host server listens on the normal Node server ports, so the host phone must
allow local network access.

## Important limitations

- This is not an APK and does not make a browser itself run a server. The host
  phone needs a working Android Node.js runtime.
- This mode has not yet been validated on a physical Android device.
- Android battery restrictions, hotspot client isolation, memory pressure, and
  native dependency availability may prevent startup.
- Public matchmaking, account login, purchases, online profiles, and other
  account services remain online-only and are not needed for local single-player.
- Local split-screen for two human players is not implemented yet. The current
  LocalServer and game HUD are wired for one local player; split-screen needs
  separate player input, camera, and HUD instances before it can work correctly.
- Do not expose this development server to the public internet. It is intended
  only for trusted devices on a private local network.
