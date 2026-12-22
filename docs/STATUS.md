# Status

Last updated: 22 December 2026

## Live

Build **g413** on GitHub Pages (`main`).

## In build g414 (this release)

| Work | State |
| --- | --- |
| Everyone vanishing | Fixed. A computer kick returner's juke produced a broken position that spread to every player through collisions. `accel` now also refuses broken values. No player lost in about 12 minutes of simulated play |
| Your hands and arms in the headset | Fixed. The forearm turns and swings with the hand, the wrist is a round joint, and the arm no longer stops short when you reach far. Largest gap 1 cm, was 18 |
| Blocking | Blockers did not lock on during runs or after catches; `screenFor` now engages, one man each. Players stand at arm's length with their hands on each other. Blocks in the open last 1 second (`BLKT`) |
| High school | New bleachers, printed track lanes, bus and light fixes; houses and skyline removed |
| Flickering surfaces | High school, college and pro fixed; dome, indoor, roof, cage, beach and backyard checked, only small leftovers |
| Stadium lights | Real lamp banks at the high school and college |
| Grass | Less vivid |
| Frame rate | Stands, trees and sideline people are cut into slices so what is behind you is skipped (`cutBig`); shadows use the light player bodies. Triangles per frame: high school 409k to 290k, pro 216k to 184k |

## Known problems

- The computer's kick returner is sometimes never touched when you play cornerback.
- The headset Learn page says "Twelve short drills"; the "With friends" page is still titled "Private Arena".
- Opponents can overlap for a moment in pile-ups.
- Runs average about 7 to 9 yards when the owner plays cornerback, up from about 5, now that blocks work. Tune with `BLKT` and the `freeT` beside it.
- Sacks on a blitz may now be too rare (1 in 40 in a simulated run).
- Nothing here has been measured on a real headset by the developer. Frame rate and feel need the owner's check.

## Next

1. Owner plays g414 on the headset; fix what they report first.
2. Keep working on frame rate towards 90 on the headset.
3. More small fun moments, remaining animations (tackle entries, celebrations), flat-screen menus in the new style.
4. Feet of computer players on a friend's screen still slide about 10 cm a step.
5. Later: career mode when the owner asks for it.

## Handoff

Read DESIGN.md for the owner's rules first. The owner plays on a Quest, wants short plain answers, quick progress and to see pictures of visual changes (no videos). Work on a branch, open a pull request, and merge only when the owner agrees.

## History

- **g414:** see the table above.
- **g413:** Combine, route battles, one menu, cartoon style, seven body types, planted feet, falls, spoken voices removed.
- **g408:** cleaner first-person body, lighter far players, fix for invisible players online, reliable jukes, shorter waits, shop with pictures, new main menu and loading screen, new player bodies, livelier crowd and field.
- **Before that:** full rules with kickoffs, punts and returns; kicks and extra points; lighting; nine venues; tournament; plaza; online matches; builds, stamina and penalties.
