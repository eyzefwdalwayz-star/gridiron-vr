# Status

Last updated: 22 December 2026

## Live

Build **g408** on GitHub Pages (`main`).

## Built, not live yet (branch only)

| Work | State |
| --- | --- |
| The Combine, route battles, taunts and flags, rivals, weekend events, shop prices, quarterback reads the blitz | Built. Passed checks in the emulated headset and online with two linked players |
| One menu everywhere | Built. Checked in a solo game and in a private room. Leaving a game, practice, lessons and an online match still to check |
| Menu in the cartoon style (colours, chunky buttons, new title font) | Built, not checked yet |

## Being worked on

Each is on its own copy and will be merged after checks:

- Frame rate towards 90, and freezes at snaps, touchdowns and menus
- Online movement of the ball and players on slow connections
- Players online who cannot be tagged or seen, and joining, leaving and rematch
- Bug hunt through full solo games and every page
- Livelier moments and shorter dead time
- First-person body, hands, throwing and catching
- Rebuilt jukes, cuts and running
- All other player animations
- Soft cartoon art style: faces first, then heads, skies, field, crowd, street venues, effects, callouts, pictures

## Known problems

- The computer's kick returner is sometimes never touched when you play cornerback.
- Tagging online without tracked hands is not proven.
- The headset Learn page says "Twelve short drills"; the "With friends" page is still titled "Private Arena".
- Opponents can overlap for a moment in pile-ups.
- Sacks on a blitz may now be too rare (1 in 40 in a simulated run).
- Nothing here has been measured on a real headset by the developer. Frame rate and feel need the owner's check.

## Next

1. Finish and check the menu style.
2. Merge the work above one part at a time, checking after each: smoothness, online, bug fixes, animations, feel, fun, art style last.
3. Run the full release checks in TESTING.md, compare frame cost with g408, publish.
4. Show the owner the new faces (pictures), jukes and other animations (clips) before release.
5. Later: career mode when the owner asks for it.

## Handoff

Read DESIGN.md for the owner's rules first. The owner plays on a Quest, wants short plain answers, quick progress and to see pictures or clips of visual changes. Work on a branch, open a pull request, and merge only when the owner agrees.

## History

- **g408:** cleaner first-person body, lighter far players, fix for invisible players online, reliable jukes, shorter waits, shop with pictures, new main menu and loading screen, new player bodies, livelier crowd and field.
- **Before that:** full rules with kickoffs, punts and returns; kicks and extra points; lighting; nine venues; tournament; plaza; online matches; builds, stamina and penalties.
