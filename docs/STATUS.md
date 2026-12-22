# Status

Last updated: 22 December 2026

## Live

Build **g408** on GitHub Pages (`main`).

## In build g413 (this release)

| Work | State |
| --- | --- |
| The Combine in the plaza, route battles, taunts and flags, rivals, weekend events, shop prices, quarterback reads the blitz | Checked in the emulated headset and online with two linked players |
| One menu everywhere, in the cartoon style, with new menu pictures | Checked: home, solo, private room, practice, lessons, leaving a game |
| Soft cartoon art style, bigger heads, new faces with bigger eyes | Checked in pictures and in play |
| Seven body types mixed across both teams | Checked front, side and in line-up |
| Jukes, cuts, running and backpedal with planted feet | Measured: feet slide about 2 cm a step, was about 50 to 80 |
| Falls and getting up | Fixed: players no longer run while tipped over, sink into the turf, hover while getting up, or kick their legs up when they rise off their back. Sprinting feet stay within about 9 cm of the turf |
| Online: ball and player movement, tagging | Simulated: 209 of 209 tagger and runner pairs work, no ball or player jumps on a stuttering connection |
| Flag pulls | The room maker now has the same reach as everyone else |
| Spoken voices | Removed (owner's request). Whistles, hits, crowd and grunts stay |

## Known problems

- The computer's kick returner is sometimes never touched when you play cornerback.
- The headset Learn page says "Twelve short drills"; the "With friends" page is still titled "Private Arena".
- Opponents can overlap for a moment in pile-ups.
- Sacks on a blitz may now be too rare (1 in 40 in a simulated run).
- Nothing here has been measured on a real headset by the developer. Frame rate and feel need the owner's check.

## Next

1. Owner plays g413 on the headset; fix what they report first.
2. Keep working on frame rate towards 90 on the headset.
3. More small fun moments, remaining animations (tackle entries, celebrations), flat-screen menus in the new style.
4. Feet of computer players on a friend's screen still slide about 10 cm a step.
5. Later: career mode when the owner asks for it.

## Handoff

Read DESIGN.md for the owner's rules first. The owner plays on a Quest, wants short plain answers, quick progress and to see pictures of visual changes (no videos). Work on a branch, open a pull request, and merge only when the owner agrees.

## History

- **g413:** see the table above.
- **g408:** cleaner first-person body, lighter far players, fix for invisible players online, reliable jukes, shorter waits, shop with pictures, new main menu and loading screen, new player bodies, livelier crowd and field.
- **Before that:** full rules with kickoffs, punts and returns; kicks and extra points; lighting; nine venues; tournament; plaza; online matches; builds, stamina and penalties.
