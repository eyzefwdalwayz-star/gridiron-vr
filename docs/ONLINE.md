# Online play

Rooms run on Photon. A small server (its address is `LB_URL` in `js/game.js`) keeps leaderboards, connections and friends; its source is not in this repository.

## Who decides what

- The Photon master client is the **host**. `mpMaster()` tells you if that is you. The host runs the whole simulation: plays, clock, computer players, referee.
- Everyone else (`NET.client`) receives frames of every body and the ball, draws them smoothly between frames, and sends their head and hands. The host moves that player's body and judges catches, tags and picks.
- If the host leaves, another player takes over with the score kept.

## State

- `NET`: connection, room code, kind (`game`, `practice`), `NET.match` when a match is running, `NET.spec` for spectators
- `MATCH`: room settings and teams (`red`/`blue`), sent with `mpSetCfg()` as message `cfg`. `MATCH.du`: 1 = route battle, 2 = street 3-on-3; drawn plays travel as `mpl` (friend to room maker) and `cpl` (the full list back)
- `NM`: frames received, the local player's assignment (`NM.mine`), each guest's input (`NM.in`)
- Messages are small objects with a type `t`, sent by `mpSend()`; search for `d.t==='name'` to find where one is handled
- The plaza has its own room (`PZ.c`) and sender (`pzSend`)

## Rules for new features

- Anything that reads `ctrls`, `headPos()`, `isUser`, `USR`, `ME` or `badge()` in the host's simulation needs a twin for friends that uses `NM.in[nr]`, `netHd(nr)`, `p.net`, `prR()` and `nBadge()`. Keep reach and chances the same in both.
- `tick()` returns early on a friend's headset (`netClientTick`), so help shown to the player has to be called there too.
- `QB.ai` is true for a friend at quarterback, because the host's own hands aren't throwing. Write `QB.ai&&!QB.net` when you mean the computer's quarterback, and use `qbTip` to tell the thrower something.
- Anything paid or saved at the end of a match must go through `menusRecord`, which `netEarn` runs for friends.
- A new message type must be added to the two lists at the top of `mpRecv`, or it is dropped.

## What has gone wrong before

- Players nobody could see, or nobody could tag, usually came from a flag left on a body (`ghost`, `down`, `tkCd`, `stun`) or a hand that is not tracked.
- Anything decorative added to a match must also work, or stay quiet, for guests: they do not run the simulation.
- Test with two linked pages and added delay (TESTING.md), as host and as guest.

## Things in the locker room
Message `toy`, sent by whoever touches the thing; nobody has to be host. `n` is its number, the same on every headset. `h,p,q` (or `y` for hanging things) is how it sits in a hand, `p,q,v,s` where and how fast it was let go, `g` put back in its place, `w` a trophy held high, `d,o` a locker door. The room maker sends `a` (things that were moved) and `o` (open doors) to a newcomer.

## Walkout and ejection messages

- `wo` (host to all): seconds left in the walkout and who carries the flags. `wov` (friend to host): vote to skip. `rdy` (friend to host): his field is up; `n` is the match number from `mstart`.
- `ej` (host to all): number and name of an ejected player. His headset switches to watching. An ejected host keeps running the match with a stand-in in his spots.

## Aircraft and rockets on practice fields

- `tip` can carry `f`: `c` catch, `h` hand on the runner, `t` tackle, `b` the push of a block (0 to 100), `y` something that counts for that player's daily challenges. Older builds ignore the ones they do not know.
- `hr` (about 12 a second) is somebody in the back of a helicopter: whose, which seat, and his head and hands measured inside the cabin. `s` -1 is out. `pch` is somebody falling or under a parachute: open or not, heading and how far each handle is pulled. His height is the jump height in the normal pose.
- `jt` carries the place, turn and speed of a jet or helicopter, which one it is, and whether anybody sits in it. A parked one is sent again every 1.5 s so late joiners see it.
- `bl` with `k:4` is a rocket. Each headset flies it itself; `rkx` says where it went off, `rkj` that it hit an aircraft. The person who was hit decides what happens to them.
- `dc` is a call for the defense (`i`, an index into `DCL`) from anybody on that team. `pl` brings defenders the call, whether the linebacker blitzes (`mb`), the team's pick (`cp`) and everybody's job (`a`). The offense never gets those. A new message type also has to be added to the list of types allowed in a match (`mpRecv`).
