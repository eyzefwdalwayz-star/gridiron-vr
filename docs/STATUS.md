# Status

Last updated: 22 December 2026

## Live

Build **g415** on GitHub Pages (`main`).

## In build g416 (this release)

| Work | State |
| --- | --- |
| Smoothness | In the headset, players more than 14 m away are posed every other frame (they still move every frame), taking turns (`AMF`, `p.amD`). The flat-screen scoreboard, pylons and carts do less. Memory thrown away per frame in simulation: 183 KB to 76 KB |
| Catching | Leather crack, thump and a second squeeze (`feelCatch`); light ticks in your hands as the pass arrives (`incomingTick`); fewer random drops and bobbles when you grab it cleanly; catches in a row called out |
| A job on every play | When a teammate has the ball a gold marker sits over the defender to block (`jobTick`); you're told when you were wide open |
| Coverage feedback | One line on why your man got 8 yards or more (`covSnap`, `covWhy`) |
| Defender habits | Solo games: the man covering you bites on cuts, plays up close, or gives too much room, and you're told once you've seen it (`HAB`, `HABS`) |
| Big moments | Up to four teammates run over after your touchdown or takeaway |
| Stadium style | Everything using the cheap material gets the players' two-tone light (Lambert shader chunk) |
| Coming back | Day streak with growing coins and two balls that can't be bought: Ember (3 days), Night gold (7 days) (`dayPlayed`, `PROF.dstrk`) |
| Game nights | Online matches pay double coins Friday and Saturday, 6 to 11 PM on the player's own clock (`gameNight`) |

## Known problems

- The computer's kick returner is sometimes never touched when you play cornerback.
- A corner who leaves his man alone still gives up long catches (over half go 20+ yards).
- The headset Learn page says "Twelve short drills"; the "With friends" page is still titled "Private Arena".
- Runs average about 7 to 9 yards when the owner plays cornerback. Tune with `BLKT` and the `freeT` beside it.
- The skyline stays as it is (owner's choice).
- Nothing here has been measured on a real headset by the developer. Frame rate and feel need the owner's check.

## Next

1. Owner plays g416 on the headset; fix what they report first.
2. Keep working on frame rate towards 90 on the headset.
3. More small fun moments, remaining animations (tackle entries, celebrations), flat-screen menus in the new style.
4. Feet of computer players on a friend's screen still slide about 10 cm a step.
5. Later: career mode when the owner asks for it.

## Handoff

Read DESIGN.md for the owner's rules first. The owner plays on a Quest, wants short plain answers, quick progress and to see pictures of visual changes (no videos). Work on a branch, open a pull request, and merge only when the owner agrees.

## History

- **g416:** see the table above.
- **g415:** smooth legs and elbows in the headset, two-tone players, gloves, route line, grass, crowd, soft shadows, heavier hits, tougher defense.
- **g414:** everyone-vanishing fix, blocking, high school rebuild, stadium lights, fewer triangles.
- **g413:** Combine, route battles, one menu, cartoon style, seven body types, planted feet, falls, spoken voices removed.
- **g408:** cleaner first-person body, lighter far players, fix for invisible players online, reliable jukes, shorter waits, shop with pictures, new main menu and loading screen, new player bodies, livelier crowd and field.
- **Before that:** full rules with kickoffs, punts and returns; kicks and extra points; lighting; nine venues; tournament; plaza; online matches; builds, stamina and penalties.
