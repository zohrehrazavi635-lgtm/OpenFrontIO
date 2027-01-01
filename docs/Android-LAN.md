# Android and local-network play

This guide exposes the existing development client and its local game server to
other devices on the same Wi-Fi network. It does not create a standalone,
offline Android build.

## Requirements

- A computer on the same Wi-Fi network as the Android phones.
- Node.js 24.15.x and npm 12.1.x (see the root README for the supported versions).
- Dependencies installed with `npm run inst`.

## Start the LAN development server

On the computer that will host the game, run:

```bash
npm run dev:lan
```

The Vite client listens on port 9000 and the development game services run on
the same computer. Keep this process running while either phone is playing.

Find the computer's private IPv4 address on the Wi-Fi network (for example,
`192.168.1.20`). On each Android phone, open this address in Chrome:

```
http://192.168.1.20:9000
```

Replace the example address with the computer's actual LAN address. Both phones
must be connected to the same Wi-Fi network. Allow the development server
through the computer's firewall on the private network if prompted.

## Start a two-player match

From the first phone, create a private/custom lobby using the game's normal
lobby flow. Join that lobby from the second phone using the lobby code or
available join flow. The host computer must remain awake and the development
server must remain running.

## Scope and limitations

- This is a LAN development setup, not a packaged Android app.
- The computer runs the server; a phone browser cannot host this Node.js server.
- The game may still use external production services for features that are not
  implemented by the local development backend. Do not assume full offline play.
- This setup has not been certified for public or untrusted networks. Use it
  only on a trusted private Wi-Fi network.
