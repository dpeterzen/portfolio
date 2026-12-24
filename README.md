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

## Link preview artwork

From the repo root, run `python3 -m http.server 4192 --bind 127.0.0.1` and open [the card](http://127.0.0.1:4192/tools/og-card/). The template reuses the desktop icons, cat, and fonts. Wait for the icons and fonts to load, then capture a 1200 × 630 viewport at device scale 1 as `dist/assets/og-image.jpg`. Check that the name and computer fit in a centered square crop. Capture [the home screen icon](http://127.0.0.1:4192/tools/og-card/?icon) at 180 × 180 as `dist/assets/apple-touch-icon.png`. Bump the image version in both social tags in `dist/index.html`.
