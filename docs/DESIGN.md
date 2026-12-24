# Design

## Goal

A football game that is fun with friends in a headset: quick, physical, full of personality, and smooth.

## Priorities, in order

1. **Smooth:** target a steady 90 frames a second on Quest.
2. **Multiplayer without bugs:** nobody invisible, nobody who cannot be tagged, no lagging ball.
3. **Fun and feel:** hits, catches, jukes and touchdowns that feel good.
4. **Looks and animation.**
5. Statistics and balance come last.

## Art style (decided)

Soft cartoon. Smooth matte characters with big heads (about 1.38× normal), big drawn eyes and thick angled brows, small nose, clear mouth. No black outlines. Bold team colours, purple-tinted shadows, warm light. Painted skies (sunset is purple, pink and orange) with a flat city skyline. Matte painted ground, simple crowd in mixed colours, never stripes. Strong glowing effects for big plays and chunky callout lettering with a small line under it.

Tried and dropped: realistic cloth and skin, comic book look with ink outlines.

## Body types (decided)

Players must not all look thin. Seven builds (lean, norm, cut, tall, stock, big, heavy) are dealt out by position so every team is a mix. The numbers are in `FRAMES`, the mix per position in `FRPOOL`, both in `js/game.js`.

## Sound (decided)

Nobody speaks real words. Player comments, arguments and the quarterback's snap calls are a smooth, wordless talking noise that carries the mood of the line, never spoken lines. No generated voices and no announcer. Player grunts are only allowed as real recordings with a license that permits it. The crowd stays.

## Menu (decided)

- One menu everywhere. No separate pause, room or main-menu lists.
- Matches the art style: deep teal panels (`#17495a` to `#0e3040`), cream borders and text (`#fff0d0`, `#fff6e3`), orange-red for what you point at (`#ff683a`), gold for the main action (`#ffc52e`), chunky buttons with a darker lower edge.
- Titles use Lilita One, stored in `assets/` so it shows on every device; small text uses Barlow.
- Things you can buy are always shown as pictures.

## Cards and the stadium screen (decided)

Stickers: round plates, plum outline (`#26123a`) with a block edge, cream (`#fff3d6`), gold (`#ffc52e`), teal and team colours, fat round Lilita One letters, turning rays behind big words. No slanted grey bars and no narrow type.

## Animation

Feet must not slide while planted. A juke is short steps, a hard plant, a fake and a push off the outside foot, in several versions. The owner likes most other animations; improve them without replacing what works. Ragdolls show for everyone except the person who was tackled.

## The owner's rules

- Never move or shake the player's camera. No freezes; heavy work goes behind the logo screen.
- Handoffs are real: hold the ball out, the runner grips it.
- Transitions are never rushed; kicks and 4th downs are announced first.
- Career mode stays hidden until asked for, and its ratings stay out of normal and online play.
- No text in the game that explains itself or says where an idea came from.
- No real leagues, teams, players or brands, and no copying another game's names, logos or places.
- The repository, commits and pull requests are about the game only: no tool credits, badges or session links.
- Do not delete, restart or restructure the project. Keep existing features and saves.
- Small cool details can be added without asking. Big modes are agreed first.
- Not wanted: laterals, trick plays, a two-minute drill, kicker and lineman builds.
