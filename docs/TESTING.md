# Testing and releasing

## Tools (`tools/testing/`)

Needs Node with Playwright and Chromium available, and Python 3.

```sh
cd tools/testing
npm install            # three.js and the headset emulator, for tests only
./serve.sh &           # test copy of the game on http://127.0.0.1:8790
export URL=http://127.0.0.1:8790/index.html
node cost.js           # frame cost
node vr-menu.js        # menu in the emulated headset
node online-menu.js    # two linked players in a private room
```

- `boot.js` opens the page and collects errors. `online.js` links several pages with a stand-in for the Photon server and adjustable delay.
- In the test copy `window.__T('code')` runs code inside the game module, for example `__T('G.state')`. A test must not define a `window` name the game already uses.
- `window.__xr` is the emulated headset: set `controllers.right.position`, call `updateButtonValue('squeeze',1)`.
- To run plays quickly call `tick(1/60)` **and** `detailTick(1/60)` in a loop.
- Rendering here is done in software, so it is slow. Use it for draw calls, triangles and script time. **It cannot tell you the real frame rate on a headset.**

## Before a release

1. The game loads with no errors, on a flat screen and in the emulated headset.
2. A full solo match on offense and on defense: kickoff, downs, scoring, halftime, final.
3. Online with two players, as host and as guest, including leaving and a rematch.
4. Menu, shop, plaza and any new mode.
5. Frame cost no worse than the last release.
6. Look at screenshots; passing checks do not prove it looks right.

## Releasing

1. Raise the build string `gNNN` everywhere in `index.html`.
2. Update these docs, `STATUS.md` first.
3. Commit on a branch, open a pull request into `main`, merge after the owner agrees.
4. GitHub Pages publishes `main` within a few minutes. Players may need to reload once.
