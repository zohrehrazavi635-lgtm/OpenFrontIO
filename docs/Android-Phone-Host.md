# Android phone-hosted LAN mode

This is an experimental local-host mode for running the OpenFront Node server
on an Android phone with a Node.js runtime (for example, Termux). The host phone
also joins the game in its browser. Another phone on the same Wi-Fi network
opens the host phone's address.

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
disables public cluster check-ins. Development mode also avoids the production
join-verification path. The host server listens on the normal Node server
ports, so the host phone must allow local network access.

## Important limitations

- This is not an APK and does not make a browser itself run a server. The host
  phone needs a working Android Node.js runtime.
- This mode has not yet been validated on a physical Android device.
- Android battery restrictions, hotspot client isolation, memory pressure, and
  native dependency availability may prevent startup.
- The current change disables public cluster registration, but it does not
  prove every optional feature is offline. Public matchmaking, account login,
  purchases, analytics, and other online services are not part of LAN play.
- Do not expose this development server to the public internet. It is intended
  only for trusted devices on a private local network.
