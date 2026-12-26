# Architecture

A static web page with no build step. three.js r160 (from a CDN import map) draws everything, WebXR runs it in the headset.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | page shell, loading screen, flat-screen menus, settings fields. The build string `gNNN` appears in several places (`var B='gNNN'` and `?v=gNNN`) |
| `js/game.js` | the whole game, one ES module of about 12,000 long lines |
| `js/career.js`, `js/career-ui.js` | career mode. Complete code, hidden from players |
| `js/photon.*.js` | Photon client library for online play |
| `css/game.css` | flat-screen menus and HUD. Also holds the menu pictures (`hb-i-*`, `lv-*`, `mp-a-*` classes) that the headset menu reads with `cssImg()` |
| `assets/` | audio, skies, pictures, helmet model, ready-made shop pictures, fonts |
| `tools/testing/` | test tools (see TESTING.md) |

`js/game.js` is divided by comments that start with `// ----------`. List them with `grep -n "^// ----------" js/game.js`.

## Main objects

| Name | Holds |
| --- | --- |
| `S` | settings chosen by the player |
| `G` | state of the current game: `mode` (`match`, `tut`, `lobby`), `state` (`presnap`, `live`, `final`, …), possession `poss` (`home`/`away`), `down`, `los` (ball spot in yards), `clock`, scores |
| `O`, `D`, `ALL` | offense, defense and all players on the field; `P` finds a player by role; `USR` is the local player's body |
| `ball` | the football: `state` (`held`, `air`, `carried`, …), position, velocity, `carrier` |
| `PROF` | saved profile: name, build, look, owned items, coins, stats, rivals |
| `VM`, `GMP` | headset menu (middle panel) and its side panels |
| `TUT`, `PLZ`, `PZ` | tutorial/practice, plaza objects, plaza's online room |
| `NET`, `MATCH`, `NM` | online connection, room settings, online match state (see ONLINE.md) |
| `FUN` | heat, drive goals, chatter between plays |
| `DU`, `ST3`, `EV`, `TNT`, `CBM` | old one-on-one mode (always off), street 3-on-3, weekend event, taunts, Combine |
| `PD`, `FRSH` | drawn plays, fans on the field |
| `PERF` | automatic quality level |

Coordinates: metres. `yOf(z)`/`zOf(yard)` convert between field yards and world z; `YD` is a yard in metres. `rig` is the player's play space, `camera` is inside it.

## Flow

- `boot()` → loading screen → `startLobby()`, which in a headset goes to the locker room (`startHome()`; the practice field is `startField()`).
- `startGame()` starts a solo match. `buildWorld()` builds a venue. `setupPlay()` lines up a play, `snap()` starts it, `endPlay(res)` ends it, `advance()` works out the next down.
- `tick(dt)` runs the simulation. The frame function also calls `detailTick(dt)`, which runs details, route battles and taunts. **A test that only calls `tick()` skips those.**
- `curtain(fn)` / `switchTo(fn)` fade to the logo, run heavy work, then fade back. Use them for anything that builds a world.
- `animModel(p,dt)` poses a player (`animPose`), then `armClear` keeps his arms out of every body. Code that sets arm joints anywhere else must call `armClear` or `figClear` afterwards. All animation is code, there are no animation files.
- `fpBodyTick(dt)` draws the player's own body in first person.

## Headset menu

One menu everywhere. `vmShow(true)` always opens page `home`.
- `homeRows()` gives the normal tiles; `vmCtx()` is true in a match, room or lesson, and then `gameRows()` puts that game's controls on top and `gameLayout()` places them.
- `vmDrawHome()` draws tiles; pages named `x:something` are drawn by the shared page drawer and opened with `vmGo('something')`; the shop is drawn by `shopVmDraw()`.
- `vmDo(row)` runs a row. Colours are in `UIK`; `gmBg`, `gmCard`, `gmCap`, `gmChunk` draw panels and buttons.

## Saved data (browser local storage)

The profile is saved by `profSave()`. Never drop or rename saved fields; convert old saves instead.

## Rules that prevent known failures

- `root.rotation.x` is only driven while a player is down, getting up or staggering. Every other frame must ease it back to 0, or a cut-short get-up leaves him running while tipped over.
- Use `latheG` or `lathe`, never `THREE.LatheGeometry`: it leaves zero-length normals on the last ring, which can turn pixels black.
- Body shape: `frameGeo()` thickens each part of a body from `FRAMES` when the model is made. It is not applied to the player's own headset body.
- A duplicate top-level name stops the whole game loading, and `node --check` on the `.js` file does not catch it. Copy to `.mjs` and check that.
- A `const` used by code that runs early must be declared early in the file.
- Raise the build string in `index.html` on every release, or players keep the old files.
- No memory allocation every frame, no new lights, no extra shadow casters: each one costs frame rate on Quest. For a flash of coloured light use `litGlow`; for the look of a map add a line to `VLOOK`.
- Career ratings must never reach normal or online play.

## Drawing other real players (`peerPose`)

`peerFilt` smooths the head in field coordinates and each hand as an offset from the head. `peerPose` then plays the running animation (`animModel`), keeps those arms in `p.aq`, bends for a real crouch only when the player is not running (`p.mv`, `p.low`), and aims the arms at the real hands with `armIK`. `p.w7` / `p.w14` fade each arm between the real hand and the running swing. `R[7..9]` and `R[14..16]` end up as the drawn hand positions, which is also where a carried ball is put.

## Street wear

`makeModel(o)` runs `street(o)` when `streetOn()` is true (a street venue in a match, or the Plaza). It returns a new look with `o.cz` = {top, bot, hat, chain, shoe, sock, sk, tb}. `o.cas` (set in `applyProf`) holds a real player's picks; without it the outfit is worked out from the number and looks. A look that already has `cz` is left alone, so looks sent by the room maker arrive unchanged. `mannParts0` builds the shapes (`CZ`), `streetShoe` the footwear, `streetTop` the print. The player's own headset body (`vrbBuild`) and lobby bodies (`peerModel`) rebuild when `streetOn()` changes. Below `MLO` 0.95 (players on the field) shoes use fewer slices than in the shop.

## Fair calls across regions

Every `in` message carries `vt`, the match time that player was looking at. A catch or pick near an opponent whose `vt` is behind sets `G.nH`; the ball stays with the catcher until that opponent's messages reach the same moment, then his hands are checked against the ball's history up to it. 600 ms is the limit. The room maker's own catch counts from when the ball first hit his hands (`CW.tl`).
