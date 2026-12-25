# Portfolio

Daniel Peterson’s personal portfolio, built with HTML, CSS, and JavaScript. A desktop-style interface for browsing projects. No build step or package install required.

## Run locally

```sh
python3 -m http.server 4173 --directory dist
```

Open [localhost:4173](http://localhost:4173).

Project content is in `dist/projects.js`. Serve `dist/` to deploy.

The desktop includes Moonworm and Cartwars, available from their icons, the TV or the Start menu. Moonworm uses arrows or WASD. Cartwars uses left/right to rotate, up to push, and Space to throw. Both support P to pause, R to restart, F for fullscreen, and on-screen touch controls. Switching apps or leaving the browser pauses play. Best scores stay in this browser.

In Cartwars you are trying to cross a parking lot for milk. Angry customers drift through with carts in three sizes, and the biggest are stuffed with groceries. Hit one with an apple, baguette or whatever else is in your cart and it splits into two smaller, angrier shoppers. Traffic cones protect you for a moment after each new cart. With motion off, the decorative wobble, footsteps and spinning food stay still. Cartwars began as Asteroids, so the old `#asteroids` link opens it and saved best scores carry over.

Game simulations live in `dist/games-engine.js`, controls and Moonworm's rendering in `dist/arcade.js`, and the Cartwars artwork in `dist/cartwars.js`. Run `node tests/games.test.cjs` for gameplay checks.

## Desktop and postcards

The welcome window opens on phones and desktops. Select a project to open it, or use **Explore desktop** to minimize the windows. Choose **Boston** to open the globe, **free vibes** to open Music, or **guide** to discover The Beginner’s Guide. The little dragon hiding in the lower left changes color with the world. A thought bubble shows what it wants. Click to toss it over and watch it chomp. Each snack earns a heart, and extra ones wait their turn on the ledge. After three, it breathes a fireball that burns up the hearts, then hides and starts over. The food artwork comes from Cartwars, plus pizza and a donut. Its sound effects play only while the taskbar speaker is on.

App icons slide across the cream TV every five seconds. Hover or focus to hold a channel. Use the side buttons or left and right arrow keys to tune, then click the picture or press Enter to open the app. Drag either antenna tip or focus it and press an arrow key. The antennas move independently until one gets close enough to nudge the other. A short burst of static clears as the picture settles. If the signal drops on its own, the TV adjusts itself after a few seconds. With motion off, the TV waits for you to change channels. The terminal also opens from **Start → Run…**.

Shortcuts keep their positions across Dune, Keep and Coda. They sit in two columns on the left and wrap into rows on smaller screens. Music and The Beginner’s Guide stay centered above the taskbar. On devices with a mouse, window backgrounds frost when the pointer leaves. The readme also frosts when you hover over a project, a social profile or an underlined link. Hover over a project or an underlined link to send a tiny icon flying to its desktop shortcut. The shortcut wiggles on arrival while the others briefly dim. If the shortcut is hidden, the little dragon catches the icon.

In the readme or **Start**, hover over a social icon or use the left and right arrow keys to preview a profile. Select the link to open X, GitHub or LinkedIn in a new tab.

Select **The Beginner’s Guide.exe** or type `coda` in the terminal to discover Coda. In **Echoes**, choose a star to read a pair of notes and a new question. **All 81 notes** lets you browse the collection one at a time. **Start → Reboot desktop** hides Coda again.

The taskbar camera prints the current scene with a local postmark. Edit the message, then choose **Save PNG**. Switching scenes leaves the print intact until **Retake**. The camera only reads the portfolio artwork. The message and image stay in the browser.

Both indoor dragons breathe in their sleep. Coda's blue notes glint one at a time. The courier cat has a different outfit and greeting in each scene. Tap once to wake the cat and again to read the delivery. Turning motion off in Display or enabling reduced motion on the device keeps these details still.

## Music

Select the cassette in the taskbar or open [Music.exe](https://danpeterson.dev/#music). The player opens on *Night Signal*. Changing the display leaves both the playlist and the playhead alone. Press Play or choose a track to start listening. The music continues through scene changes and while minimized. Close the player to stop. **Mini** switches to a draggable tape deck. **Add files** queues songs from your device for the current tab. The files stay in the browser and disappear on reload.

When the pointer leaves the player, the controls and visualizer frost over. The current track, title and waveform stay sharp. Hover over the player or tab back into it to clear the glass.

The seven-track Main playlist gains two piano pieces when you discover Coda. Use **Main** and **Coda** above the track list to switch playlists without leaving the current scene. Coda pairs the two piano pieces with the original *Rooftops at Dusk* and *The Sleeping Tower*. Browsing a different playlist keeps the current song playing.

The player starts silent with volume set to 24%. It loads on demand and uses one audio element. The pixel visualizer reads the waveform and frequency bands through Web Audio. It stops rendering when hidden, paused or set to reduced motion. The scene button cycles through Sky Cat, Jelly Jam, and Star Bloom. Click the plane while music plays for a barrel roll. Click the record to play or pause. BPM values are estimates from the bundled recordings.

Scrub the waveform or skip five seconds in either direction. The player loads compact loudness samples for the bundled tracks on first open. After replacing an MP3, run `node tools/waveforms.mjs` with ffmpeg installed to refresh `dist/waveforms.js`. Local songs up to 10 minutes and 32 MiB get a waveform in the browser on first play. Longer files or unsupported decoders keep a plain seek bar.

| Playlist | Music |
| --- | --- |
| Main | *Night Signal*, original instrumental generated with OpenAI Sound |
| Main | *Mirage*, original instrumental generated with OpenAI Sound |
| Main | *Sunskipper*, original instrumental generated with OpenAI Sound |
| Main | *Meteor Mail*, original instrumental generated with OpenAI Sound |
| Main, on request | *Secret Floor*, original instrumental generated with OpenAI Sound |
| Both after discovery | Claude Debussy’s *Clair de lune*, [piano rendition by 88 Commons](https://88commons.com/piece/clair-de-lune/) under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| Both after discovery | Erik Satie’s *Gymnopédie No. 1*, [public-domain performance by Robin Alciatore for Musopen](https://commons.wikimedia.org/wiki/File:Erik_Satie_-_gymnopedies_-_la_1_ere._lent_et_douloureux.ogg) |
| Both | *Rooftops at Dusk*, original instrumental generated with OpenAI Sound |
| Both | *The Sleeping Tower*, original instrumental generated with OpenAI Sound |

The MP3s in `dist/assets/music` have matched playback levels and short fades. The piano recordings omit excess silence at the start, and *Clair de lune* also omits the film’s closing silence. Both lists finish with *The Sleeping Tower*. Automatic playback skips *Secret Floor* and stops before the listener’s local files.

Opening Music from the desktop, TV, Start menu or taskbar enables interface sounds and plays a short chime. Loading a direct link stays quiet. Use the taskbar speaker to turn sounds on or off. Clicks get louder as you turn up a playing track. Music mute only affects the song. The Bubble sounds come from [Cuelume](https://github.com/danielwh2/cuelume) 0.2.10. The local ES module in `dist/vendor` bundles the playback functions and includes the [MIT license](dist/vendor/cuelume-LICENSE.txt).

## Go Sox

Open **Sox** on the desktop, **Go Sox** in the Start menu or the [direct link](https://danpeterson.dev/#redsox). Choose a month to see its win/loss tally, then a date to see the opponent and score or start time. Doubleheaders have two markers and two rows of details. The browser loads the Boston Red Sox regular-season schedule from MLB when the window opens. Reopening it within five minutes reuses the result. Between seasons, the board keeps the last season’s calendar and record and shows the next scheduled games when available. All times are Eastern.

The app uses no API key, background polling or application server. The site allows connections to `https://statsapi.mlb.com` in `dist/_headers`. When the feed is unavailable, visitors can retry or follow the [full schedule](https://www.mlb.com/redsox/schedule). Run `node tests/redsox.test.cjs` to check the schedule logic offline.

## Globe

Open **Globe** from the desktop, Start menu or [direct link](https://danpeterson.dev/#globe). The canvas turns toward Boston, drops a city pin and shows the local time. Four seconds after the pin lands, a tiny saucer flies around Earth once. **Spin again** replays the sequence. With motion disabled the pin appears immediately and the saucer stays hidden.

The coordinates are fixed to central Boston. The app never requests a visitor's location. The coastline samples in `dist/globe.js` come from [Natural Earth land polygons](https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/), sampled every two degrees of latitude. Rendering runs locally with no map service.

## Link preview artwork

From the repo root, run `python3 -m http.server 4192 --bind 127.0.0.1` and open [the card](http://127.0.0.1:4192/tools/og-card/). The card shows the name, role and site address in a readme window. The template reuses the desktop icons, cat, and fonts. Wait for the icons and fonts to load, then capture a 1200 × 630 viewport at device scale 1 as `dist/assets/og-image.jpg`. Check that the window fits in a centered square crop and the name still reads at 160 pixels wide. Capture [the home screen icon](http://127.0.0.1:4192/tools/og-card/?icon) at 180 × 180 as `dist/assets/apple-touch-icon.png`. Bump the image version in both social tags in `dist/index.html`.
