# Gridlock

**7-on-7 football in virtual reality.** Play quarterback, receiver, running back, center or defense in fast 7-on-7 games against computer opponents or with friends online, right in your headset's browser.

**Play now:** https://eyzefwdalwayz-star.github.io/gridiron-vr/

Open the link in the Meta Quest Browser and press **VR Mode**. It also runs in a desktop browser with mouse and keyboard.

## Features

- **Every position:** throw, catch, run routes, take handoffs, block, rush the passer and cover receivers with your own hands.
- **Online play:** public practice fields, the Plaza hub, and private matches with friends using a 4-digit room code.
- **Player builds:** pick a position, archetype and body type, then level up your ratings, including stamina.
- **Career mode:** create a player with a hometown, pick one of three high school offers, earn your stars, get recruited, play college ball, enter the GFL Draft and build a pro career in a world that keeps moving without you. Career ratings and stats are kept apart from your online build.
- **Real football rules:** four downs, penalties, two-point tries, a play clock and an 8-second pocket clock.
- **Smart opponents:** quarterbacks read coverage, defenses rush, spy and adjust to your tendencies.
- **Stadiums:** pro stadium, dome, college, Friday night lights, practice facility, rooftop, street cage, backyard and beach, with weather and night games.
- **Customization:** gear, names, celebrations and ball trails such as Fire and Magma.

## Controls (VR)

| Action | Control |
| --- | --- |
| Snap the ball | Trigger |
| Throw | Swing your arm and let go of grip |
| Catch / take a handoff | Reach out and squeeze grip |
| Move | Left thumbstick |
| Menu | Menu button |

## Running locally

The game is a static web page with no build step. Serve the folder over HTTP and open it in a browser:

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000`. WebXR needs HTTPS (or `localhost`) to enter VR.

## Project layout

- `index.html` – page shell and loading screen
- `js/game.js` – the game
- `js/career.js` – career mode world and simulation
- `js/career-ui.js` – career mode screens
- `css/game.css` – menus and HUD
- `assets/` – audio, sky images and other media

Built with [three.js](https://threejs.org) and WebXR. Online play uses Photon.
