# Goodymoog Player XII

This update preserves the original case, screen, and wheel. The home menu now has Streaming Links, Demos, Extras and Settings.

- Streaming Links: all nine original streaming links.
- Demos: four existing MP3s, click-wheel play/pause and a draggable seek bar. Edit `js/tracks.js` to change the public demo list.
- Settings: short creator note and version.
- Extras: Cicadas in Balladur (configured as `https://www.goodymoog.com/balladur/index.html`), Snake and Brick Breaker.
- Click or tap any row. The original MENU button returns to the parent. The wheel's left/right buttons move selection; the center selects. The play button controls audio or pauses/starts Brick Breaker. Keyboard arrows, Enter and Escape also work. Snake has a Start/Pause/Restart button; use all four keyboard arrows to steer (an arrow can also start or restart the game). No on-screen directional controls, swipes, or wheel gameplay controls. MENU or Escape exits the game. In Brick Breaker, the Start/Pause/Restart button is the only on-screen button; keyboard left/right move the paddle, and the existing wheel and canvas drag controls still work.
- The globe and messaging form have been removed; the original battery indicator remains.

## Preview on your Mac

From the extracted folder run `python3 preview.py`, then open `http://localhost:8000`. Stop with Control-C. Use a local server rather than opening index.html directly, because the JavaScript uses modules. The included server supports byte-range requests for audio seeking.

## Update the existing repository

Copy `index.html`, `css/styles.css`, `js/main.js`, `js/games.js`, and `preview.py` into the corresponding locations in your existing clone, then review `git diff`, commit and push. Remove the obsolete `js/form.js` from your existing clone as well, and copy the updated `README.md` if desired. Existing songs and all other files are unchanged. Confirm the Balladur URL on your live site and make sure any embedding page loads the updated player. Only publish audio you have permission to distribute.

## Verification

JavaScript syntax and HTML menu structure checks passed; the globe, contact form and messaging handler are absent. The byte-range handler passed an isolated unit test against the original MP3. Live HTTP and browser interaction were blocked in the build environment; the live Balladur destination was not verified, so preview locally before deploying.
