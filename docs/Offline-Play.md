# Offline single-player

The fork's development build is the local-play build. Single-player games use
the browser-side `LocalServer` simulation instead of joining a public game
server. The local game bundle and stock map assets are served from the local
checkout.

On touch-first phone layouts, the WebGL map renderer automatically caps its backing-store pixel ratio at 1.25 (desktop remains capped at 2). This reduces GPU pixel work and memory bandwidth on phones while keeping the same game simulation and controls.

The first repository/dependency setup and build can require internet access.
After that, the stock-map single-player game is designed to run without a
public OpenFront connection. Account features, published custom maps, saved
games stored in the cloud, purchases, and public matchmaking are not part of
offline play.

## Download a prebuilt web version

The `Build offline web version` workflow creates an `openfront-offline-web.zip`
artifact containing `index.html` and the files it needs. Open the repository's
Actions tab, select **Build offline web version**, run the workflow, then
 download the artifact from the completed run. Extract the ZIP and serve the
folder with a local static web server. The HTML is not a standalone one-file
bundle: the game uses separate JavaScript, map, image, and other asset files.
The build is a local-play web client; it does not package an Android APK.

## PC

Install the repository and dependencies once, then run:

```sh
npm run inst
npm run dev
```

Open the local address printed by Vite (normally `http://localhost:5173`).
Keep both the Vite client and local development server running. The game
simulation itself is local to the browser.

## Android phone

A browser cannot run the Node server by itself. Install a compatible Node.js
24.x and npm 12.x runtime on the phone (for example, through an Android
terminal environment), then from the repository directory:

```sh
npm run inst
npm run build-dev
LAN_HOST=192.168.1.23 npm run start:android-lan
```

Replace the example address with the phone's Wi-Fi IPv4 address, then open
`http://192.168.1.23:3000` in the phone browser. The server and built assets
are hosted locally by that phone. Android runtime compatibility is not yet
validated on physical devices.

## Local split-screen status

Two-human split-screen is not implemented yet. It requires two local player
identities in the simulation, independent input routing, two camera viewports,
and separate HUD state. The existing renderer and local server are currently
single-local-player systems. This is a shared feature target for PC and
touchscreen devices, not a completed option in this build.
