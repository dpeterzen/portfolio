# Portfolio

Daniel Peterson’s personal portfolio, built with HTML, CSS, and JavaScript. A desktop-style interface for browsing projects. No build step or dependencies.

## Run locally

```sh
python3 -m http.server 4173 --directory dist
```

Open [localhost:4173](http://localhost:4173).

Project content is in `dist/projects.js`. Serve `dist/` to deploy.

The desktop includes Snake and Asteroids, available from their icons or the Start menu. Snake uses arrows/WASD; Asteroids uses left/right to rotate, up to thrust, and Space to fire. Both support P to pause, R to restart, F for fullscreen, and on-screen touch controls. Switching apps or leaving the browser pauses play. Best scores stay in this browser.

Game simulations live in `dist/games-engine.js`; desktop controls and rendering are in `dist/arcade.js`. Run `node tests/games.test.cjs` for gameplay checks.

## Desktop and postcards

The welcome window opens on phones and desktops. Select a project to open it, or use **Explore desktop** to minimize the windows. The computer illustration opens the terminal. The speaker enables optional chimes for this visit.

The taskbar camera prints the current scene with a local postmark. Edit the message, then choose **Save PNG**. Switching scenes leaves the print intact until **Retake**. The camera only reads the portfolio artwork. The message and image stay in the browser.

Both indoor dragons breathe in their sleep. Coda's blue notes glint one at a time. The courier cat has a different outfit and greeting in each scene. Tap once to wake the cat and again to read the delivery. Turning motion off in Display or enabling reduced motion on the device keeps these details still.

## Go Sox

Open **Go Sox** from the desktop, Start menu or [direct link](https://danimal-dev.com/#redsox). The browser loads the Boston Red Sox regular-season schedule from MLB when the window opens. Reopening it within five minutes reuses the result. Between seasons, the board keeps the last record and shows the next scheduled games when available. All times are Eastern.

The app uses no API key, background polling or application server. The site allows connections to `https://statsapi.mlb.com` in `dist/_headers`. When the feed is unavailable, visitors can retry or follow the [full schedule](https://www.mlb.com/redsox/schedule). Run `node tests/redsox.test.cjs` to check the schedule logic offline.

## Globe

Open **Globe** from the desktop, Start menu or [direct link](https://danimal-dev.com/#globe). The canvas turns toward Boston, drops a city pin and shows the local time. Four seconds after the pin lands, a tiny saucer flies around Earth once. **Spin again** replays the sequence. With motion disabled the pin appears immediately and the saucer stays hidden.

The coordinates are fixed to central Boston. The app never requests a visitor's location. The coastline samples in `dist/globe.js` come from [Natural Earth land polygons](https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/), sampled every two degrees of latitude. Rendering runs locally with no map service.

## Link preview artwork

From the repo root, run `python3 -m http.server 4192 --bind 127.0.0.1` and open [the card](http://127.0.0.1:4192/tools/og-card/). The template reuses the desktop icons, cat, and fonts. Wait for the icons and fonts to load, then capture a 1200 × 630 viewport at device scale 1 as `dist/assets/og-image.jpg`. Check that the name and computer fit in a centered square crop. Capture [the home screen icon](http://127.0.0.1:4192/tools/og-card/?icon) at 180 × 180 as `dist/assets/apple-touch-icon.png`. Bump the image version in both social tags in `dist/index.html`.
