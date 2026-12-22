# Status

Last updated: 22 December 2026

## Live

Build **g414** on GitHub Pages (`main`).

## In build g415 (this release)

| Work | State |
| --- | --- |
| Legs in the headset | Fixed. Knees jumped 8 to 12 cm in one frame at every step while moving; now 1 to 3 cm. `vrbSoft` puts your own legs on a soft spring after the footwork is worked out |
| Arm bends | Elbows and knees on every player now bend as one smooth skin (`userData.hinge` in `skinParts`) instead of two stiff tubes. Your elbow stays within a natural range and eases there (`VRB.sw`, `VRB.dn`, `VRB.ts`) |
| Players | Two-tone shading with a sky edge light and a dark contour (`plyShade`) |
| Gloves | Seams, grip, knit and an accent strap (`gloveFx`) |
| Route line | Thin glowing line with moving pulses and an arrowhead (`ROUTEM`, `routeLine`) |
| Grass | Blades within about 8 m (`grassBlades`) |
| Crowd | Bigger, clearer fans, more home colours, a stadium wave |
| Tunnels in the stands | Lit, framed doorways instead of black boxes |
| Shadows | Soft edges, with the extra work done only at the edges |
| Headset display | Smaller mini map, low on the right, clear of the other panels; long messages no longer squashed |
| Hits | Everyday tackles have a burst, dust and a thump (`hitPop`); big hits throw the runner further; bodies on the ground no longer lie inside each other |
| Defense | Blitzes come sooner, safeties play deeper, beaten defenders chase harder. Sacks about 5 to 6% of passes; about a quarter of catches by covered receivers go 20+ yards, was about a third |

## Known problems

- The computer's kick returner is sometimes never touched when you play cornerback.
- A corner who leaves his man alone still gives up long catches (over half go 20+ yards).
- The headset Learn page says "Twelve short drills"; the "With friends" page is still titled "Private Arena".
- Runs average about 7 to 9 yards when the owner plays cornerback. Tune with `BLKT` and the `freeT` beside it.
- Still to do from the owner's list: catches that feel better, more frame rate savings, more cartoon treatment of stadium props. The skyline stays as it is.
- Nothing here has been measured on a real headset by the developer. Frame rate and feel need the owner's check.

## Next

1. Owner plays g415 on the headset; fix what they report first.
2. Keep working on frame rate towards 90 on the headset.
3. More small fun moments, remaining animations (tackle entries, celebrations), flat-screen menus in the new style.
4. Feet of computer players on a friend's screen still slide about 10 cm a step.
5. Later: career mode when the owner asks for it.

## Handoff

Read DESIGN.md for the owner's rules first. The owner plays on a Quest, wants short plain answers, quick progress and to see pictures of visual changes (no videos). Work on a branch, open a pull request, and merge only when the owner agrees.

## History

- **g415:** see the table above.
- **g414:** everyone-vanishing fix, blocking, high school rebuild, stadium lights, fewer triangles.
- **g413:** Combine, route battles, one menu, cartoon style, seven body types, planted feet, falls, spoken voices removed.
- **g408:** cleaner first-person body, lighter far players, fix for invisible players online, reliable jukes, shorter waits, shop with pictures, new main menu and loading screen, new player bodies, livelier crowd and field.
- **Before that:** full rules with kickoffs, punts and returns; kicks and extra points; lighting; nine venues; tournament; plaza; online matches; builds, stamina and penalties.
