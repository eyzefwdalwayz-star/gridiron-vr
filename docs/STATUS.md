# Status

Last updated: 25 December 2026

## g517: longer stamina, fewer fights, hitting back is not starting it

- **Stamina** (`stamDur`): about 15 seconds of full sprint at a rating of 70 (it was 7), full again after about 7 seconds standing. You only slow down under 20%, and never below 88% of your speed.
- **A fight never holds the match up for longer than 8.5 seconds** (`FGTMAX`, `fgtHold`, `fgtOver`). Checked first thing in every frame of a wait. Shoving again and again after the whistle used to push the next play back every time, without end.
- **Fewer fights.** Computer players argue and shove far less, one real fight between them in a match at most. After the whistle it takes a second punch, a third hard shove or a knockdown to be a fight, and only one in three brings both teams running. Before the snap a punch is felt but the play goes on, unless the man goes down.
- **Who started it** (`FGT.hb`, `fgtHitBy`, `fgtOwed`): a real player who was hit can hit back for 20 seconds without a flag or a strike towards being thrown out. The same against a man who fouled or levelled him on that play, or when a fight is already on. The one who threw the first punch gets no such right.
- No network change.

## g516: touchdown effects are always seen in full

- **They used to be cut off.** The next play could start (or a button press could start it) while an effect was still going, and the big ones started at once, even behind your back.
- **The next play waits** until the effect is over (`tdsBusy`, `tdsUntil`), for a kickoff, an extra point, a two-point try and the end of the game. Alone, pressing A twice quickly skips it; online nobody can cut it short.
- **Big effects wait for your eyes** (`tdsAsk`, `tdsWait`): up to 2.5 seconds until you look at that end of the field, with a rumble from there. Each headset does this by itself, and the room maker's game allows time for it.
- **Small effects** (confetti, smoke, sparks and so on) go off three times over five seconds, a few steps in front of the scorer (`tdFxGo`, `tdFxAt`), not once under your feet.

## g515: night skies, grass up close, calmer crowd

- **Every place has its own night sky** (`STYSKY` keys ending in `_n`, picked by `skyKey`): northern lights on the mountain, city glow on the rooftop, last light of sunset and a milky way at the high school, teal at the cage, amber haze at the prison, pink at the street parade, deep blue at the college. The pro stadium keeps its purple. The skyline and the haze take the same colours. Painted into the sky picture, so no extra draws; only the last three skies stay in memory.
- **Grass up close** (`grassDetail`): darker roots and lighter tips, and painted lines and logos follow the blades with a clean edge instead of a blur.
- **Calmer far crowd** (`rowJitter`): people only a few dots wide melt into the colours of their section. 21% less sparkle when the head turns.
- No network change. Draw time measured against g514 on the test renderer, three views, three runs each: the same looking ahead and at the stands, about 5% quicker looking down. Not measured on a real headset.

## g514: night light, your own arm, night shadows

- **Softer glow at night** (`plyShade`): the bright edge from the floodlights only gets as much room as the colour under it leaves, so white jerseys and helmets keep their folds and dark ones still get their line.
- **Your own arm has shape** (`armForm`, `armSkin`, `armRip`): biceps, forearm, elbow crease and wrist tendons are painted softly in the skin colour, with a slight dent to match. Only the arm you see in the headset; no extra draws.
- **Shadows under floodlights** (`lshTick`): the nearest tower throws a clear shadow and the other three stay faint, so players stand on the ground.
- **Rolled up sleeves work again**: `yokeRings` threw an error on such a short sleeve, so the player's body could not be built. An armband over a full arm sleeve no longer sinks into it.
- No network change. Checked: 96 mixes of sleeves, bands and tape, four skin colours, five maps, two headsets. Not measured on a real headset.

## g513: route battles removed

- The one-on-one mode is gone from every menu and from the room settings; the mode choice is full match or street 3-on-3. `DU.on` is always false. Street 3-on-3 shares some of its functions, so those stay.

## g512: player of the game, and shoving a heavy man

- **Player of the game** (`PTG`, `ptg*`): after the final whistle a light comes down on a stand with the trophy, up to seven teammates gather round and the winner lifts it (celebration 11). If it is a real player he takes it with his own hand; lifting it over his head sets off the crowd and the confetti. The room maker picks him and the spot (`funPotg` now carries the list index and the place), every headset draws it. A real winner's headset sends where the stand is and which hand has the trophy: message `ptg`. The results come after it, about 10 seconds; A skips it alone. Online a finished match stays open 12.6 s instead of 6.
- **Shoving** (`shvNeed`, `shvGive`): what it takes to put a man down grows with his weight against yours, and shoves no longer add up to a knockdown. A lineman takes a step back and stays up; a receiver goes down from a hard two-handed shove at a run. The same for you, friends and the practice field. Punches are unchanged.

## g511: getting in the gear cart

- **A squeeze anywhere about the driver's seat or the wheel gets you in** (`gtReach`), also while you stand on the cart. It used to take a squeeze within 27 cm of the wheel's hub, from the ground.
- **A football in your hand no longer blocks it:** it goes down beside you (`gtBall`). In practice this quietly stopped every try.
- With another car out, walking back to the gear cart and squeezing puts that car away and gives you the cart.

## g510: only a real fight is a fight

- `spatHand` ignores brushes against teammates and officials (a fist under 4 m/s, an open hand under 4.6), and hands on each other before the snap. A friend's headset uses the same limits (`spatMine`).
- **During the play:** no flag for blockers, linemen, the runner or anything within 3 m of the ball. It takes two hard punches at somebody else in one play (`FGT.wn`), or a punch at an official.
- **Between plays:** nothing is flagged in the first moments after the whistle unless it is a very hard hit; light shoves don't count, three hard ones do. A flagged fight is still what counts towards being thrown out.

## g509: the game always goes on after a fight

- **Thrown out before ever playing defense:** the next defensive series had no job for him (`ME.a` was empty), `setupPlay` failed and the match waited forever. Fixed.
- **Safety net in `tick`:** if starting the next play fails, or a wait has no end time (outside the walkout, halftime, an injury or a conversion try), the match lines up again after a moment.
- A punch during the walkout is only a punch: no flag, and it leaves the timer alone.

## g508: smoother, and punches after a rematch

- **`G.now` never goes back.** It used to restart at 0 with every match, so anything marked "ready again at" in the last match (a hand after a punch, changing the play, the referees) stayed off until the new match had lasted as long. Compare against `G.now` freely, but never set it to 0 again.
- **In-between and very far shapes on the headset** (`vfGeo`): the same points with a shorter list of triangles, no extra copies of the points. Only the two nearest players are drawn in full and only within about 2 m; the next ones use a middle version (face, hands and shoes keep their detail); past 18 m players use a quarter-size body. Shadows use that one too past 6 m.
- **Sideline drinks tables** (`jcLod`) and **benches and props** (`bakedAdd`, `bakedLod`) are drawn with fewer triangles until you are near them.
- **The shadow picture is 2048 on every headset.** The world is built before VR starts, so it could come out at 4096.

## g507: walkouts for friends

- **A friend's headset threw the walkout away as it started** and again after any long loading freeze, because the "no news from the room maker" timer ran on the clock. It counts drawn frames since the last message now (`WO.q`).
- **The match waits for slow loaders:** a friend says when his field is up (`rdy`), and the opening waits for that, 30 seconds at most (it was 12, and an old position from the last game could end the wait early).
- Someone who still arrives late is put in his tunnel anyway.

## g506: call your own defense

- **The defense on the wrist map** (`holoBuild`, `defPack`): every zone (deep blue, short green, yours gold), who covers whom, orange arrows for the rush, the name of the call on top and your own job underneath.
- **Pick the call** (`DCL`, `defPick`, `defSet`, `defPicked`): Computer picks, Cover 1 man, Cover 1 robber, Cover 2, Cover 3, Cover 4, Man blitz, Zone blitz, All-out blitz. Right stick up or down, or touch the arrows on the map with the other hand. It also works between plays with the map open. The pick (`G.dcP`, one per team) stays on until somebody changes it. A computer quarterback waits up to 2.5 s more after a late change (`G.dcW`), and he learns what you keep calling. 5-on-5 has man and man blitz; 3-on-3 is always man to man.
- Any friend on the defending team can call it, and teammates are told.
- **Fixed:** a friend at quarterback could not change the play since g504, because the parachute message used the same name (`pc`). Parachutes are `pch` now.

## g505

- **Daily challenges** (`TASKP`, `daily`, `dayHit`, `dayTo`, `dayTick`, `dayPay`): three a day, one for your position, one for any match, one for fun. Counted live and paid the moment they are done, +200 for all three. A friend's headset keeps its own count.
- **Catching:** the second glove counts when the first one gets the ball, a longer moment to squeeze, and a plain reason for every drop (`dropWhy`).
- **Tackling:** palms count as well as grips, wrapping with both grips almost never fails (`TKF.wr`, `d.tkW`), one gripping hand held for half a second brings him down, and a miss says why (`tkWhy`).
- **Blocking:** `blkOn` reads the hands (0.68 m, a third of a second of memory), `blkDrive` lets you push the man where you walk. Hands off for 0.8 s and he is free.
- **Shoving and punching:** feel follows the power (`fistFelt`), friends feel their own hit at once, a hard shove sends a man into the one behind him (`shvInto`). A push while blocking is a push, not a shove.
- **Throwing:** soft flips from 1.6 m/s, a hint when the swing was too slow, a hiss for a clean spiral, and speed and spiral on the practice field.

## g504: friends in the helicopter, and parachutes

- **Back seats** (`HRD`, `hrIn`, `hrTick`, `hrOut`): squeeze at the back door of a friend's helicopter while it stands still. You get the full cabin with live screens. A gets you out on the ground, or lets you jump once you are 14 m up. If the pilot jumps you are told; if it crashes high up you are thrown clear under a canopy.
- Message `hr` carries the rider's head and hands **inside the cabin**, so on every screen he sits still in his seat however fast it flies (`hrR`, `hrSeat`).
- **Parachutes** (`PCH`, `pcGo`, `pcTick`, `pcLand`): pilots press A twice in the air. Free fall, A opens, and it opens by itself near the ground. Pull the yellow handles or use the right stick to turn, both handles or both triggers to slow down. Message `pc` carries the canopy.
- **Coins**: a target is painted on midfield while you come down. 100 on the bullseye, 50, 25 or 10 further out, 10 more for a soft landing, within the usual session limit (`funPay`).
- An aircraft left in the air flies on until it hits something (`flyGhost`), then a new one waits where you found it.
- The blimp no longer counts as ground in the height map.

## g503: real cockpits, and the gear cart is a work machine again

- **Jet and helicopter cockpits rebuilt** (`flyPit`, shared parts `pitSort`, `PTK`, `pitLegs`, `pitSeat`, `pitDash`, `pitHud`, `pitCons`): stitched leather, three screens with keys, dials, switches, knobs and guarded buttons, a pilot in a flight suit with boots on the pedals. The jet has padded walls, an ejector seat and mirrors. The helicopter has door cards, two seats in the back, a wide dash and an overhead panel. `pitMat` adds a little cabin light so the shade never goes black.
- **Stick and throttle** are shaped for a hand, and each one now has its own finger fit.
- The engine cover no longer hangs through the helicopter's roof (`hlIn`). The practice sign hides while you fly.
- **Gear cart** (`gtBuild_`): a lawn tractor pulling a wagon of gear. Plain paint, steel, rubber lug tires and one vinyl seat; no windshield, no wood. You sit in the middle. One friend rides on the cushion in the wagon.
- Only the pilot's own aircraft has the full cockpit (about 80,000 triangles). Not measured on a real headset.

## g502: red dragon, sounds for every touchdown effect, things that fly, better cars

- **Red dragon**: a new full-stadium effect with its own sky (`TDX.red`). It is a gift item: it only shows up for a profile that has it.
- **Dragons move smoothly**: `tdsPath` measures the path evenly, `tdsTurn` turns the head and wings the short way. Before, the head could spin round in one frame.
- **Recorded sounds for all touchdown effects** (`ENGS.fx_*`, `tdSnd`, `tdOne`). The files load one by one after the map is up. Until one is there, the old made sounds play. Sources: `assets/audio/LICENSE-effects.txt`.
- **Flying on practice fields**: a jet and a helicopter can be called to the field (`flyCall`, `flyMoveF`). `flyMap` reads the heights of the map once, so they land on roofs and crash into stands. Friends see them parked and in the air, and can shoot them down. Never in a match. Friends can ride in the helicopter (see g504).
- **Rocket launcher** (`rkShot`, `rkBang`) and a steel truck (`chTruck`).
- **Hands on the wheel** (`gtHold`), every car and the gear cart: the thumb lies over the rim and the fingers close behind it, and the hand turns the way your real wrist does. The wheel is steadied against shaky hands, clicks lightly as it turns, and the controller ticks when an open hand is close enough to grab.
- **Cabins rebuilt** (`chInside`, `luxCab`): grained leather, wood, carbon weave or brushed steel, stitching, new doors, new steering wheel, dials you can read over the rim, and a small football on the mirror that swings as you drive.
- **Gear cart remodelled** (`gtBuild`) to the same standard: rounded body, windshield, lights, leather seats, a real dash.
- An effect shown off on a private practice field is now seen by friends there too.
- Not measured on a real headset. A car you sit in is about 90,000 triangles; cabins are hidden past 14 m and the small parts of the cart past 26 m.

## g501: meteors that land on the field, a whale that glides

- **Meteor storm**: each one starts as a spark far up in the sky, grows into a fireball and lands on the grass in front of the end zone (`tdsLand` picks the spot when it sets off: never on a person, on you, on the scorer or on another crater). It leaves a rock in a burnt, glowing crater (`tdsScorch`) that cools and sinks away when the scene ends. Before, they popped in at full size and came down behind the stands.
- **Deep sea**: the whale's heading comes from the slope of its own path. Before, it was worked out wrong, so it swam backwards for half the flight and flipped round in the middle. It fades in and out of the water, and the tail and fins move slower.
- Works on every map (dome and indoor hall start under the roof) and shows for everybody in the match. The exact landing spots are each headset's own.

## g500: better player models, arms that stay joined, new cleats

- **Arms no longer come loose.** Reaching, throwing or lifting an arm used to show air between sleeve and chest. Sleeves and bare arms now run on, bend in at the shoulder and end inside the chest as one skin. `yokeRings` / `yokeGeo` shape it, `yokeSkin` sets the weights, `yokeJoint` works out two helper joints per shoulder just before drawing (hooked into `skeleton.update` in `skinParts`). Same for your own body, the mirror, friends, computer players and the far-away models, in every kind of clothing. Your own forearms are part of that skin too.
- Any new sleeve shape is written the old way inside `slv0`; `sculpt` there passes it through `yokeRings`.
- **Bodies**: rounder shoulder pads, a neck that widens into the shoulders, biceps, forearms and calves with shape. Thigh and knee pads are pressed up under the cloth (`padUp`, `padEdge`), with creases at hip and knee. Your own body wears the same long pants everybody else sees.
- **Helmet**: thicker round facemask bars (`maskFat`), a smooth stripe.
- **Ball carriers** near you close their fingers round the ball (`aiGrip`, reuses `pHandSet`).
- **Cleats remodelled** (`cleatParts`): six different cuts, each with its own height and side mark, toe cap, heel counter, eyestay, tongue, laces or strap, pull tab, plate and studs. `sheet` lays a panel on the surface given by `surf(t, angle, offset)`.
- Shop pictures redrawn (all sheets except `cfx`).
- Measured on a computer against g499: same step time and draws, about 1% more triangles. Not measured on a real headset.

## g499: alien ship beam

- The ship now hangs right over its beam, and the beam reaches the glowing middle of its belly. Before, the ship was parked off to the side and the beam faded out below it. The footballs and the light on the grass line up too.

## g498: touchdown effects

- **Eight big ones that take over the whole stadium** (`TDSK`, `tdsStart`, `tdsTick`, `TDX`): Meteor storm, Black hole, Thunderstorm, Neon night, Deep sea, Alien ship, Kraken, Fire dragon. Each runs 7 to 8 seconds with its own sky, sound and crowd light, and ends early if play resumes. Under a roof the sky is left out and everything is smaller.
- **The seven older ones are rebuilt** (`TDK`): paper that flutters, rolling smoke, spark fountains, a wave across the turf, ice crystals, fire with a real shape, forked lightning. Fireworks got the same treatment.
- Particles move on the graphics chip (`fxq`: streaks, paper, puffs). Shaders and the dragon are made while the map loads (`fxWarm`).
- The room maker's game waits for the effect to finish before the kickoff (`tdsHold`). **It is the scorer's own effect, seen by everybody**, host or friend.
- No camera movement and no strobing. Lightning swells and fades.
- Shop pictures of the effects are taken in the game itself. `tools/shop-pictures.cjs` would replace them with studio pictures; leave out `cfx` when running it.
- No change to the online version number.
- Checked: pro stadium at night, high school by day, beach, dome; two headsets with the friend and then the host scoring. The big ones add 7 to 33 draws while they run and leave nothing behind. Not measured on a real headset.

## g497: lighting

- **Every map has its own light** (`VLOOK`, `venueLight`, `litSet`): colour of the lit side, the shade and the edge light on players, a tint for the ground, how bright the stands are, and where the sun is. Yellow floodlights in the prison yard, pink and purple on the roof, a low sun on the beach, warm lamps at the high school.
- **Night games look like night**: stands are darker, the field has bright pools under the towers, and floodlights from both sides draw a bright edge on helmets, shoulders and arms (`uRk` in `plyShade`).
- **Everybody has a real-looking shadow** (`lshTick`): it runs from the feet to where the light puts the head, so it crouches, leans and jumps with the player. One in daylight, four faint ones under floodlights that turn as he runs. All in one draw. The sharp real shadow still takes over close to you by day.
- **Big moments throw light** (`litGlow`): fireworks, flames, hits and the big screen colour the players and grass near them. It swells and fades, never strobes. No real lamps are added. Friends see it too.
- When a headset struggles the four shadows become two, then the old soft spots.
- No network change.
- Checked: twelve maps, rain and snow, touchdown, two headsets. Same number of draws and the same frame time as before on the test renderer. Not measured on a real headset.

## g496: walkouts, ejections, steadier players

- **Team walkouts** before the kickoff of every full match, alone or with friends (`wo*` functions, `WO`). 27 seconds: tunnels in both end zones, a paper banner everybody bursts through, smoke, flame jets, spotlights on dark maps, a flag carrier, teammates to slap hands with, names on the big screen. The visitors come out first to boos, then the home team. Friends stand in their own team's tunnel. A twice skips it; online everybody has to vote (messages `wo`, `wov`).
- **Start two fights and you're out** (`EJ`, `ejCount`, `ejNow`). The first flagged fight is a warning. After the second the computer takes your spot and you watch from the sideline until the match ends. The same for the host, friends (message `ej`) and playing alone; alone, A twice goes to the final score. Leaving and coming back does not undo it. **In the prison yard nobody is ever thrown out.**
- **Foot jitter**: in a headset, players more than 14 m away are posed every other frame but moved every frame, so planted feet shook on 70 to 80 of 100 frames. `anmHold` keeps the feet down in between: now 2 to 6 of 100, about the same as players close by.
- **Body jitter**: a receiver in motion was pulled back to his old spot while the motion pushed him the other way, and shook until the snap. His spot now moves with him. Blockers no longer get random nudges every frame, and no longer jump through the man they are blocking when the ball is thrown.
- **Linemen**: in a hurry-up the defensive line could start behind the offense. It now always lines up on its own side.
- No change to the online version number.
- Checked: solo as quarterback, receiver and linebacker, two headsets (host and friend ejected, walkout in step, skip vote), five maps, over 200 line-ups. Not measured on a real headset.

## g495: hands that fit what they hold

- Everything you can pick up is gripped properly. The hand is measured against the thing: it is set against the palm, then each finger closes joint by joint until it touches, and the thumb goes round the other side (`hgFit`, `hgKeep`). The result is kept per thing and hand, so it is worked out once.
- Helmets hang by the facemask, pads by the neck arch, cleats by the heel, backpacks and shirts by the handle or hook. Towels, bags and chips are held by the edge, bottles and trophy stems like a handle.
- Food used to float above the fingers (donut, cookie, croissant, pretzel, pizza). It now sits between the fingers and thumb (`fdSeat`).
- Steering wheels, the jet's stick and throttle and the handheld camera: the glove is laid on the rim, stick or edge itself (`hgLay`).
- Guns: the front hand closes round the front handle, or wraps the wood on the PUMP.
- Friends see the same. Their fingers close on what they hold and make a fist when they squeeze an empty hand (`pHands`), bent only when the grip changes.
- A thing put down tilted settles on the bench or shelf instead of being pushed off.
- No network change.
- Checked: all 221 locker room things (grab, hold, throw, rest), both hands in pictures, two headsets both ways, food, guns, cart, jet. Not measured on a real headset.

## g494: pick up anything in the locker room
- **Every loose thing can be grabbed, held, thrown and put down**: helmets, pads, cleats, jerseys, hoodies, backpacks, towels, bottles, snacks, socks, footballs and trophies (`it*` functions above `buildRoom`, kinds and sizes in `ITK`). Let go on a shelf and it stays there (`itShelf`); let go where it belongs and it goes back on its hook.
- **How it stays cheap**: things are part of the shared meshes until a hand takes them. `itWake` hides that piece and gives it a mesh of its own, `itSleep` puts it back.
- **New trophies** (`lkCup`, `lkStarT`, `lkRunner`, `lkArms`, `lkBallG`): cups with handles, stars in a wreath, players, footballs on a stand, on stepped bases with plates. The case has no glass. Hold one over your head for confetti.
- **Friends see it all** (message `toy`): what you hold, where it lands, which lockers are open. A newcomer gets the room as it was left (`tySync`).
- **The one who opened the room had a football in his hand**, which kept him from picking anything up. Hands now start empty there for everybody.

## g493: real things in the lockers
- **Everything in the lockers is properly modelled** (`lk*` functions above `buildRoom`): cleats with laces, tongues and studs, jerseys that are round with sleeves (`lkShirt`), hoodies on hangers, backpacks, folded towels, gloves, bottles, tape, soda, cans, chip bags, bars, socks, posters. Shoulder pads (`lkPads`) are layered shells with flaps, straps and laces.
- Each of the seven lockers that open has its own contents; your own stall and the standing open lockers are filled too. The laundry bin, benches and shelves use the same pieces, and so do the loose towel and duck.
- **Cost**: the loose things of the room are one mesh (`ROOM.stuff`), printed things one more with one shared picture (`lkArt`). A locker's contents are at most two meshes and only drawn while its door is open.

## g492: friends get paid and play quarterback like the host
- **Match pay is the same for everybody** (`netEarn`): coins, XP, daily tasks, recruiting points, the first-match bonus and the final card. Friends only got XP before. The host sends team and personal numbers after every play (`pbx` with `ps` and `st`) and with `mend`; they also feed the XP line during play (`xpSrc`) and carry over when the host leaves.
- **A friend at quarterback is no longer treated as the computer's**: computer receivers don't drop his deep balls more, he gets the same time on a free blitzer and at the handoff, the pass clock ticks and thumps in his hands, and he is told about his throws and catches (`qbTip`).
- **Hands go before the chest** (`chestIn`), for the host and friends. A ball at chest height could count as a chest catch before it reached the hands.

## g491: fair for far-away players, steady throws, friends get everything the host has
- **Throws at a far friend** are aimed where he will be when his own headset shows the ball arriving (`netExtra`, used by `aimAhead` and `humanAhead`). They used to come down behind him. The host shares these delays with friends (message `xl`) so a friend at quarterback leads other friends the same way.
- **Far friends and the ball**: whether he can reach it is measured from where he will be at that moment (`netMeet`, `netReach`). The call waits up to 0.85 s (`NWAIT`).
- **A friend's own throw keeps its speed.** On a long connection it used to slow by up to 40% in the air. Now it slows by a tenth at most, and the field is moved on (`NM.adv`) to meet it.
- **Same tools for friends as for the host**: reach on defense 0.46 m (was 0.30), chest catches and body break-ups (`netBody`), the same catch chances (`netPc`), bobbles, one hand slowing a runner, a wrap with both arms, badges (`nBadge`), the feel of a catch or hit (`netFelt`), and for a quarterback the defense labels, the numbered receivers and moving the defense with his eyes (`netQbHelp`, `qbEyesTick`).

## g490: living faces
- Kids and the café lady have drawn faces (`paint` and `face` in `tools/bake-figures.mjs`) like the players: smooth outlines laid on the head, a small closed smile. The sculpted eyes and the fixed open grin are gone. Parts named `x-blink` and `x-talk` are separate meshes the game shows for a moment (`figFace`). The workers no longer stare: their eyes wander when they aren't serving.
- **Everybody blinks and talks** (`FCE`, `faceLive`, every frame in every mode). `faceLevel` measures each incoming voice (`frAudio…` in rooms and matches, `pzAudio…` in the plaza) against how loud that person usually is; `faceMouth` opens the mouth joint (`fx.talk`) by it. Each headset measures for itself, so nothing is sent and nobody is host. Your own mouth and eyelids (`userData.own`) show in the mirror. Computer players' mouths move while their speech bubble is up and when the quarterback calls.
- The far-away version of a player has no eyelids or talking mouth.

## g489: fly a jet, a real café and food cart, training gear on or off
- **Jets on the carrier** (`FLY`, `fly*`, looks in `flyShape`): practice rooms and solo practice only. Two rings behind the far end zone put you in the cockpit. Right trigger launches and is the burner, left trigger slows, the centre stick (grabbed) or right thumbstick steers, throttle or left thumbstick is power, B smoke, A get out. Crashing fast into the sea, an island, the ship, a parked jet or a friend's jet explodes (`flyCrash`, `flyBoom`); slow bumps don't. You watch the blast from a fixed spot, then sit in a new jet. Message `jt`. The sea (`SEA_`) follows the jet.
- **Food you buy, eat and throw** (`FDS`, `fd*`): squeeze an item on the café counter, the plaza cart or the practice field cart; it costs 4 to 10 coins. One bite each time it reaches your mouth, five at most. Drinks go down in gulps and pour out when tipped. Let go and it is a loose object (`fdFly`): bounces, rolls, can be caught, and splatters on anybody it hits. Messages `fd` (in a hand) and `thf` (thrown, or `g`: picked up). `fx` was already taken by match effects.
- Food models are smooth surfaces coloured point by point (`fdGr`, `fdTb`, `fdLt`, `fdMerge`), with one shader for crumb, shine and bites (`fdMt`). `FDD` sets the detail: 1 in a hand, 0.6 on a counter, 0.34 behind it. Counter food is hidden beyond 15 m.
- **Workers** (`FD.wk`, `wk*`): two kids at every food cart, a lady in the café who follows you along the counter. Figures `kid` (parts `w-...` are the uniform) and `lady` in `tools/bake-figures.mjs`. Each headset runs its own.
- **Training gear on or off** (`trnSet`, message `trn`): in the lobby before opening a practice room and in the room's menu, by anybody in the room.
- New recorded gulps, bites and pouring; the café has a walk-in counter (`fdWalk`).
- `loftGeo` turns its rows round when they run back to front; those shapes used to come out inside out.

## g488: no more boxy scenery
- Snow Mountain: a real lift station (curved roof, big wheel, cabin, sign), rounder chairs, riders and skiers, light towers with round lamps (also on the carrier)
- Beach: lifeguard tower, beach bar with a thatched roof, panelled umbrellas, rounded people and chairs, a see-through volleyball net, proper surfboards
- Parade Street: shop windows with goods, doors and signs (`shopTex`), striped curved awnings (`awning`, `awnAt`), columns and flower pots. The ground-floor windows of every `styleFacade` building now show shelves
- Street Cage: rounded parked cars, awnings, benches, hydrants, bins and street lamps
- Carrier: smooth islands, new tugs, crates and helicopter. Canyon: smooth rock, cliffs and ground
- Practice Facility: new racks, benches, dumbbells, tyres and hurdles. Friday Night Lights: round gate columns, bulbs, snack bar awning; shirt numbers of the people in line are no longer mirrored
- Rounded prop helper: `RP_(parts,x,y,z,ry)` with `.r` rounded box, `.t` round bar, `.g` any shape. Write lathe outlines bottom to top, or use `latheD`
- Load (headset settings): same number of draw calls; far pines use a lighter model (`TREEGEOL`), which pays for the new detail on the mountain

## g487: new camera, new ball launcher, catchable rockets
- **Camera rebuilt** (`CAMH`, `cam*`): grab it with either hand (`camInput`, straight after `readXR`), let go and it hangs in the air where you left it. Its own buttons (point and trigger, or a finger): zoom .5× 1× 2× 4× 8×, FLIP, quality LOW/MEDIUM/HIGH (360p, 540p, 720p; 1080p off the headset), FOCUS (locks on to you from either lens, held or floating), TIMER (3-2-1), photo, record, GALLERY (newest 24, IndexedDB `trucked-camera`). The carrying hand's trigger: tap photo, hold video. A trigger or grip the camera used never reaches the game. Your real body with its head is in the shot; menus, tips and the camera are not.
- Video frames are flipped on the GPU and read back with a fence (`camRead`/`camPoll`), so recording never waits for the GPU. Targets keep finished colours (`camRT`).
- **Replays**: a Free roam angle (fly with the off-hand stick) and a Camera button, so a replay can be filmed from anywhere.
- **Ball launcher rebuilt** (`LN`, `ln*`): one machine for the solo Ball launcher drill, practice rooms and the home field (alone and with friends). Speed, arc, spread, routes, one ball, a cornerback when alone. Three lights count down. Its balls are world balls (`WB`), so everybody sees them and anybody can catch them and throw them back; it waits while you hold one. State goes out as `lnc`.
- **Football rockets can be caught** by a squeezed free hand (`chCatch`). The headset of whoever it flies at decides: `blc` caught, `blx` went off. The shooter's copy waits up to 0.7 s for that answer.

## g486: friends in your locker room, clothes that stop switching
- **Invite friends from your locker room** (`LRI`, `lrInv`, `lrOpen`, page `x:inv`): the board has an INVITE FRIENDS button. Picking a friend opens your locker room as a private game room and sends the invite once it is up. Everybody in the room can invite more, and the page shows the room code. When somebody invites you, the button turns into JOIN and their name.
- Several invites can go out at once (`INV.wm`), and a slow connection to the invite service is retried instead of failing.
- With friends in the room, your locker, the speaker and the locker doors work now, and the field doors take everybody out to practice.
- **Clothes switching between street wear and uniform fixed** (`lookSettings`): drawing a player card or a friend's body used to read every setting again, which put your saved stadium back in the middle of a game. Clothes follow the stadium, so they changed too (and so did weather and quarter length). Never call `readSettings` from code that only needs a look.

## g485
- **Passengers** (`RDE`, `rdTick`, `rdSeats`): squeeze inside a friend's car or the gear cart to take the nearest free seat; A gets out. Message `rd` (`o` whose car, 0 = the shared cart, `s` seat, -1 out), repeated every 1.2 s so late joiners see it.
- **Running friends over** (`ranTick`, `selfDrop`): the one who is hit decides on his own headset and sends `kd` with `k` -1 and the car's speed.
- **A still jumps with a blaster in hand** (`chBtnA`): the blaster only takes the press when it is empty or needs racking.
- **Blood on blaster hits** (`gxBlood`, `bldSpot`): red mist, drops and spots on the ground that dry up after 25 s. Players and friends, seen by everyone. Not for the football launcher.

## g484
- **Friends fall when a blaster hits them** (`chHitMe`, `peerDrop`, `peerDown`): the one who was hit decides and tells everybody with message `kd`, so it works the same for host and friends. His body is a loose body on every other headset for `KD_T` seconds and gets up where he really stands. His own camera never moves; he can't walk or shoot while down, and can't be knocked down again for two seconds after. Nobody falls out of a seat.

## g483
- **Vehicle sounds** (`gtSnd`, `ENGS`, `tools/bake-engines.py`): each car has its own engine recorded at three speeds and blended by revs, an automatic gearbox, starter, horn, door, tyres, wind and crash. Every headset plays every car itself. Horn and crash go to friends as message `cs`.
- **Blaster sounds** come from the same tool (`chBoom`, `chMet`).
- **Fire, smoke, sparks and dirt** (`GX`, `gxAdd`, `chFlash`, `gxHit`): one instanced mesh, one draw. Shots spark on metal and throw dirt on grass.
- **Hands on blasters** (`GUNH`, `ghPut`): each glove is placed and turned onto the grip, the trigger finger moves, and the front hand steers the gun. The arm follows because `vrbArm` reads the glove's own place and turn.
- **Loading by hand** (`chReload`): magazines, shells and footballs sit on both hips. `t.mo` = magazine out, `t.rk` = needs racking. Friends see it through message `bg` (`o` = empty, `k` 4 to 7 = a magazine in the hand).

## g482
- The garage (`chMake`, `CHC`, `CHG`): four cars and four blasters behind a hidden keypad. Only the scrambled form of the code is in the source; never write the code itself in this repository. Practice, home field and private rooms only (`chOK`), never in a match or a public room.
  - Cars are one smooth skin (`chSec`, `chBody`) with pieces laid on it (`chPatch`, `chLine`), so nothing is a plain box. The cabin is a separate mesh, drawn within 14 m.
  - Every car and the gear cart is solid, can be stood on (`chTop`, `chGround`) and carries you along. `chLegs` seats the driver's legs, for you and for friends.
  - Blasters (`chGunParts`) have a magazine, a slide, bolt or pump that cycles, brass, kick and a two-handed hold (`chGrip`). They only knock people over.
  - `assets/garage.jpg` is the panel's picture sheet: cars on top, blasters below, 320 by 200 each. Render it again after changing a model.
- A private room can go to the practice field together and back (`frField`, message `fld`). Anybody in the room can do it, and the field door does it too.
- Punches are softer (`hitPower`): a single punch needs real speed to put a man down.
- Officials break up fights (`refStop`): two run in, whistle, and hits stop counting.
- A substitute could stay hidden for a whole play when the injury scene ended early (`injDone`). `snap` now also shows anyone left hidden.
- Someone standing on a car is sent at that height, not only while jumping.

## g481
- Punch detection redone (`handPeak`, `handAim`), after tests that swing like a person does: jabs, hooks, overhands, uppercuts and shoves, off-target, while running and turning. g480 landed 24 of 40, hooks 1 of 8.
  - The hand is measured inside the player's own space, so turning, running or being moved never hides a swing. All three directions count.
  - The whole path of the hand is checked against each man, not only its furthest point.
  - A fast swing counts without squeezing the grip.
  - Running arms, a guard, waving, reaching and pointing must not hit: check both ways when the limits in `handAim` change.
- A man who is getting up can be hit again and goes back down (`gu` used to swallow the hit). A real player getting up can't be knocked straight back down.
- Officials (`refPut`, `looksRef`): one behind the quarterback and 8 yards to the side, one on each sideline. Nobody stands in the middle of the field any more. On field goals one waits beside the posts.
- The practice field and friends in a room outside a match use the same detection and power (`pracHands`, `pun` carries power and direction, and can be blocked).

## g480
- **Rule: nothing is for the room maker only.** Every new feature has to work for a friend through his own headset, and is tested there with moving controllers (not by setting the hand's position in code).
- Punches and shoves rebuilt, one path for everybody (`handPeak`, `handLand`, `handAim`, `spatHand`, `punHit`):
  - The hand's own path is read unsmoothed; the best speed of the swing counts, and a touch gets up to 85 ms to finish the swing.
  - A friend's headset names the man he hit (`sv.i`); the room maker's takes that man, wherever he is by then.
  - The man hit is really moved (`knT` in `accel`), let go of his block and staggers or falls as a rag doll, in every moment of the game. Open-hand shoves work during plays without a flag; a hard one on the ball carrier is a tackle.
  - Power 0 to 100 (`hitPower`): hand speed, length of the swing, both hands, run-up, weight, head or back. Shown to whoever threw it. 50 for a punch or 42 for a shove knocks down; smaller ones add up (`dmg`).
  - Blocking (`guardOf`): hands up in front of the face, one hand stops 45%, two 80%. The computer covers up in fights.
- Private rooms: everybody can change the match, start it and end it (`rq` message). Teams: the room maker still plays for Red. Removing somebody: the room maker directly, others by vote.

## g479
- Fair for friends in a room: checked everything a player can do online for things only the room maker could do.
  - Stiff arm: a friend whose stiff arm is fought off can keep the arm out and hold the man off for about a second (`netStiffTick`, `p.saN`), as the room maker could.
  - Punching the ball out: the `swing` move carries where the hand was next to the ball on the friend's own headset (`b`), so delay no longer makes it miss.
  - A quarterback friend who flicks the ball sideways or back on the run with nobody there keeps it; it used to end the play.
  - Keyboard pitch (X) works for friends too.
- Punch or shove anyone at any time (`spatHand`, `pracHands`). The old limits (only after a tackle, three flags a game, very close range, never with the ball hand) are gone.
  - Before the snap: the play is stopped, 15 yards, everybody lines up again. After the whistle: as before, with a team fight.
  - During a play or a kick: a closed fist only, so blocking and tackling never draw a flag. A side never gains from it: the offense's play comes back 15 yards, a defender's gives the offense the down again (`G.offP`) or its gain, plus 15.
  - Teammates and officials too; an official is always a flag. Kickoffs waiting to start, celebrations, flag football, 1 on 1 and after the final whistle: it lands, no flag.
  - Practice field: the players there. In a room outside a match: your friends (`pun` message). Online the room maker can punch on defense as well.
- Room maker only, on purpose: match settings, starting the match, removing people in a private room (anyone can start a vote).

## g478: injuries, substitutes and a live sideline

- **Injuries** (`INJ`, `injMaybe`, `injTick`): after a tackle or sack a computer player may stay down, more likely on a big hit, two a game at most. Never you, a real player or a quarterback. The clock stops, the crowd goes quiet, players near by take a knee. Three endings: helped off under two trainers' arms, carried off on the stretcher, or driven off on the injury cart with a thumbs up. Offline, A (Space) skips it.
- **Substitutes** (`injSwap`): a backup with his own face, name and number runs on and keeps the spot for the rest of the game, a touch below the man he replaces.
- **Sidelines** (`SDL`, `sdBuild`, `sdTick`, `sdPose`): each side has a coach who walks with the ball, two backups and two trainers, plus the cart with its driver. They drink, clap, shout, cheer their own touchdowns, hang their heads at the other side's, and step back when the play or you come at them. Hidden past 58 m on the headset (34 m on Low); far ones move every other frame. Big fields only: the five-a-side maps have no crew and no injuries.
- **Your own punches and shoves** (`spatHand`, `fgtBrawl`, `fgtTick`): between the whistle and the next line-up, a closed fist swung at an opponent is a punch and an open hand is a shove. One soft shove is a warning. A punch, a hard shove or a second one is 15 yards on you, the clock stops, and both teams come running (five a side); two of them come for you and swing. Three flags a game, then your hands do nothing more. Teammates only tell you off. Arms swinging past, high fives and helping hands never count. Online the room maker judges it (`sv` now carries hand height and fist) and `felt` lets a real player feel a hit.
- **Running people over** (`SQD`, `sqdTick`, `gtBump`, `gtKnock`): eight players work out on the practice field, four jogging laps. Hit one with the gear cart and he flies, gets up and shouts at you. A friend hit by it feels a bump; his view never moves. The cart is still not in real games.
- **Cart wheel**: a hand holds on until you let go of the grip, even if it drifts off the rim or the headset loses the controller for a moment; a squeeze near the wheel never picks up something else. Steering is softer in the middle and calmer at speed, brakes are stronger.
- **Online**: the room maker decides (`injGo`, `injPh`, message `injsub` with the new man's look). Every headset moves its own crew. Tested with two connected players, stretcher and cart.

## g477: fair calls online, mirror, cart steering, solo practice door

- Online, slower connections get a fair shot. When two players go for the same ball, the call waits (0.6 s at most) for the slower player's hands and goes to whoever got there first on his own screen (`fairHold`, `fairTick`). Touchdowns wait the same way for a defender who may have made the tackle first (`fairGoal`).
- Mirror: sharper, drawn from the real body you wear, with your face, hair and hat (`roomMirror`). You wear your street clothes in the locker room.
- The locker room's field door opens solo practice on the empty high school field. Matches start from the board.
- You can walk nearly everywhere in the locker room (`roomWalk`): benches, bags and the laundry cart no longer block you, and lockers, tables and walls only stop your face from going into them.
- The gear cart is only on the practice and home fields, never in a match.
- Cart steering: hold the rim and turn it. The wheel moves exactly with your hands, the gloves stay on the rim, it straightens when you let go, and the stick only steers with both hands off. Hands are measured from seat height (they used to be read 26 cm too high).

## g476: big moments in the game's own style, ball and menu buttons

- **Cards** (`bigDraw`, kit `ckPlate`, `ckText`, `ckTeam`, `ckRays`, `ckWatch`): touchdown, return touchdowns, conversions, kicks, halftime, two-minute warning, first down, flags and the final score. `bigFor` says which message gets which card. The flat screen shows the same card (`flatCard`). They pop in.
- **Stadium screen**: same style. Full-screen moments are in `boardMoment` (`boardFx` kinds, any words, or `*number*name*what`); lettering is painted once (`boardWord`). Halftime and the two-minute warning now show there too.
- **Buttons**: Y is always the menu and B is always the ball, whichever hand you throw with. They used to swap with the throwing hand, which was stored in two places that could disagree; `menusHand` is now the only place that sets it.
- **B never turns or moves your view** in practice, the locker room or the Plaza (`ballBtn`). A new ball also works while your last pass is in the air, after your receiver caught it, and in the locker room.

## g475: rounded props and ball nets

- **Ball nets** behind both goalposts on every map with goalposts (`kickNets`, `KN`). Kicks and thrown balls are caught and the net gives where they hit (`netBulge`, `kickNetTick`). `netCovers` says whether a ball is inside the net; one that is too wide or too high flies past. The net stands 7 m behind the posts, 4.3 m on the small fields (`KN.off()`).
- **Sideline gear rebuilt** in `propParts`: benches with team names (`benchNames`), fan heaters, medical tent and table, camera, bottle carriers, equipment cases. Chain crew sticks and the down marker, goalposts with a curved neck and padded post, practice sled, ball bin and cones.
- **Food trucks** on Parade Street and the sideline cones on the small fields.
- Helpers for new props: `softBox` (box with round edges), `tube` (pipe between two points), `lathe` (round shape from a profile). They use fewer sides on a headset.
- Sideline gear is four meshes, not one, so gear out of view is not drawn. Headset cost is about 8% more triangles than g474, same number of draws.

## g474: drink tables, cups, pylons, yard markers
- `sqTube(rings, ...)` makes rounded-square shapes with one picture wrapped round them. The pylons, the tablecloth and the yard markers use it.
- **Drink table** (`jcTableMesh`): folding legs under a team cloth with the name and logo. Same size and height as before, so cups, balls and breaking it work the same.
- **Cups** (`jcCupParts`): wavy print in the team colour and a rolled rim. The inside shape did not change, so the water fits. **Jug**: `jcJugParts`.
- **Pylons** (`pylonsBuild`): rounded foam with team logo and name, one draw instead of two. They glow a little so they stay orange in the shade.
- **Yard markers** (`yardMark`, `yardMarkNums`): numbers and an arrow to the nearer goal line, on the pro sidelines.

## g473: halftime in the locker room, last-play drama, hard count, hands in the argument, friends' room
- **Halftime** (`HT`, `htGo`, `htBuild`, `htTick`, `htBack`): the stadium is set aside (`HT.sv`), not rebuilt. The locker room goes up in its place with 7 or 8 real teammates sitting, kneeling and standing (`p.htP`, `htPose`) and a coach whose talk, voice, face and gestures come from the score (`htTier`: fury, mad, close, good, hype; words in `HTL`) and from your own first half (`htYou`). About 30 s; A or the field doors end it early offline. Online the room maker keeps time (message `half`, once a second, with the seed for the words), each side goes to its own room, and headsets give up after 6 s without word. Skipped in duels, 3-on-3, flags and the demo.
- Anything that leaves the game mid-talk goes through `buildWorld`, which calls `htDrop`.
- **Last play** (`FUN.lp`): under 9 s in a one-score game. Crowd up, faster and louder heartbeat, LAST PLAY on the board. If somebody wins it, fans always storm the field.
- **Hard count** (`HC`, `hcTry`, `hcDo`): the quarterback claps, shouts (only if the microphone is already on in a room) or presses H. First try draws a jump about 39, 28, 18, 13 times in 100 by difficulty, less each time, and overdoing it can make your own lineman false start. Message `hc`. CPU quarterbacks try it on you when you play defense.
- **Motion**: the CPU offense now sends a receiver across before about one snap in four (`motionTick`). Yours is still point, hold the trigger, squeeze grip.
- **Hands in an argument** (`spatHand`, `spatMine`, message `sv`): push an opponent with your hands while one is going on. Third push, or one really hard one, is 15 yards on you; it cancels out with a flag on them.
- **Mascots** (`MSX`, `mscStart`, `mscMis`, `mscRun`): now and then one runs round to the other sideline for a shoving match, they race after halftime, and one whose team is down 10 sulks. Host decides, sent as an `sx` event.
- **Friends' room** (`frRoomOK`, `roomNet`, `frLock`, `roomBall`): a private game room waits in the locker room. Each friend's shirt and name hang on a locker next to yours, the ball bounces off walls and lockers, and the board or the field doors start the match (room maker only). Private practice rooms and public games still use a field.

## g470: things to play with, and the utility cart
All of it sits in one block of `js/game.js` (`XT`, `xtTick`, called from `detailTick`). `xtRoom` fills the locker room, `xtField` a full-size field; `xtReset` clears both when a new place is built.
- **Toys** (`tyAdd`, `tyTick`): balls, tape, towels, markers, the wiper, the duck, the shirt cannon. Grip to pick up, let go to throw. In the locker room they bounce off `ROOM.box` (fifth number = height).
- **Locker room**: speaker on the bench (hit it: four made-up tunes, then off), laundry bin that counts shots (1, 2 or 3 by distance, best in `PROF.binBest`), seven lockers that open (`ROOM.swd`, one hides the golden ball), markers that draw on the board, and a sign over the field door (slap it: 25 s of fresh legs at the start of the next game, `XT.luck`).
- **Utility cart** (`GT`): on every full field except Rooftop and Cage, and on the practice field. Squeeze the wheel to get in, trigger or stick to go, left trigger to brake and reverse, turn with your hands or the stick, A to get out, tap the hub for the horn. It stays off the field while a play is on, and `setupPlay` puts you back on your feet. Offline it knocks players over. Online the driver sends `t:'gt'` ten times a second. The bed carries balls, helmets, cones and the shirt cannon.
- **Stadiums with a crowd**: both teams' mascots, one on each sideline, in full plush suits, each with its own outfit in team colours. Five dances, high fives, can be tackled, goes wild when his team scores (`MSCS` holds the two, `MSC` is the one being worked on); four kids at the wall who hold up something to sign and throw it in the air when you do (`kidsTick`, `kidPose`); a blimp (`BLP`) with a painted hull, fins, a cabin, spinning fans and a curved score screen on each side, on open-air fields.
- **The mascot and the kids are sculpted models** in `assets/models`, one file each (only the two mascots in the game are loaded), made by `node tools/bake-figures.mjs <path to meshoptimizer> [names]`. Change the shapes there, run it, and raise the `?v=` number in `figLoad`. One skinned mesh each with 11 bones, about 23k triangles close up and 3k from 10 m away. `figAim` points an arm or a leg, `figReach` puts a hand on a point. Colours are chosen when the figure is made (`mscCols`, the list in `kidsBuild`). The spare mascot head sits in a locker.
- **Which mascot**: `mscKind(name)` goes by the team name. Titans titan, Vipers snake, Bulldogs bulldog, Mariners sea captain, Storm cloud, Kings lion, Wolves wolf, Sharks shark, Hawks hawk. A team name the player typed is matched on words (`MSCK`), and anything else gets the bull. All ten share the bare body and the moves. Heads are in `X`, clothes in `FIT` (pilot, gladiator armour, biker, gym kit, captain's coat, hero suit, royal robe, football uniform, surf shorts, overalls). Arms and sleeves are separate pieces that turn with the arm (`arm:1`), the body's clothes ignore the arms (`noarm:1`), so nothing stretches at the armpit.
- The water jug can be picked up and poured (`jugPour`). Over a teammate it soaks him, over your own head it runs down your view (`XT.wet`). After an offline win a table and a teammate are put next to you, and the result menu waits up to 16 s (`dunkStart`).
- Tap a teammate's helmet between plays and his stamina is full again (`patTick`, offline).
- Eight new secrets in `JCS`.
- Cost at worst about 17 more draws when the cart, mascot, kids and blimp are all in view.

## g469: drink tables and the mirror
- New paper cups (real water inside), jug, table and spare ball (`jcCartsBuild`, `jcCupParts`). What you hold is a mesh on the controller itself (`jcHold`), with its own glove grip (`GLV.CUP`, `s.jc`).
- Water is a level, `o.lv` 0 to 1. Tilt decides how much a cup can hold (`jcPour`): tip it and it runs out over the low side, flip it and it empties. A knocked-over jug gushes for 2.6 s. Puddles (`jcPool`) spread on the table or grass and dry up.
- Lift a cup to your mouth to drink. A whole cup gives 35% stamina back over 1.3 s, then `STAM.bf` runs for 30 s: you tire half as fast, recover twice as fast and never slow down. The stamina bar is blue meanwhile.
- Tables are solid (`jcTab`, `jcRest`): cups and the ball can be put down or dropped on them and stay. Things on the table make room for each other.
- The locker room mirror now shows your real VR body with your helmet on it (`roomMirror`, `roomHead`). It used to be empty because `selfTick` only ran in matches. With the VR body turned off it shows the stand-in body.

## g468: the locker room is home
- In a headset you now start in a high school locker room (`buildRoom`, `ROOM`, step object `ROOMH`, flag `TUT.room`) instead of on the practice field. The menu does not open by itself.
- The whiteboard starts a game and shows stadium and difficulty (`roomBoard`, `ROOMB`, `roomAct`). Point and pull the trigger. "More" opens the full menu.
- Your own stall opens the gear page. The mirror beside it shows your player (`lkMirror`, `roomMirror`).
- Doors: walk up to one or point at it. "To the field" starts a game, "Plaza" goes to the Football Plaza. The practice field is a menu card, "Home field" (`startField`).
- Nobody else is in the room. Walls, benches and lockers stop you (`ROOM.box`, `roomWalk`). Sound: tube hum, a far crowd and drumline through the field doors (`roomSound`).
- Colours, name and logo come from the player's own team. Cost: about 30 to 40 draws and 100 to 125k triangles, doubled at most while the mirror is in view.
- On a flat screen the home menu is unchanged.
- Not built yet: friends in the lockers, a TV, trophies you earn, the room changing after a win or loss.

## g468: fights with weight behind them
- A shoving match (`SPAT`, `spatTick`) is now a run-up, a two-hand shove that lands (`spatShove`, `spatLand`) and sends a man back about two metres, a shove back, and then either a wrestle by the jersey or a man put on his back (a simulated fall). Up to three teammates a side pile in (`spatCrew`, `spatMob`), two officials get between them, and friends haul the two apart.
- Poses: `grab`, `reel`, `bump` in `looksGest`. An argument that stays an argument now has a chest bump. Half of arguments turn into a shoving match (was a third), still at most two a game, with the same penalty and stopped clock.
- Bad blood (`beef`, `G.beef`, `SPATK`): the play remembers the worst thing one man did to another (big hit, ball jarred loose, holding, pass interference, facemask, sack, truck) and `spatMaybe` may start the argument between those two; the wronged man runs over (`spatRun`), or a teammate goes for him if he can't. Never two plays running (`SPAT.since`). Random arguments remain, but rarer than these.
- Players swear in arguments, starred out in the bubble (`f***`); the talking noise uses an angry mood for those lines (`voxStar`). Never write the full words.
- New flag: unnecessary roughness, 15 yards and a first down, on one in ten huge hits by a computer tackler.

## g467: the snowball at midfield
- Moving scenery (`VEN.fx`) runs once when a map is built (`worldTail`). At performance level 4 it never runs, and the lodge's chimney smoke stayed stacked at the centre of the field.
- Falling snow and rain follow the eye each time they are drawn (`precipMesh`), so they no longer hang over midfield in the walk-out, replays and the tutorial.

## g466: simulated tackles and three reworked maps
- **Tackles and knockdowns are simulated.** A computer player who goes down becomes sixteen weighted points (`RAG`, `ragStart`, `ragStep`, `ragPose`, `ragEnd` in `js/game.js`) with gravity, gripping turf, joint limits and muscles that brace, then let go. Bodies hit each other, pile up, trip over standing players' legs, and a tackler holds on until both have landed. The bones only use the angles already sent online, so everybody in a room sees the room maker's fall. Diving catches and the lift of a form tackle keep their own animation; real players' own bodies are not simulated.
- **Online falls**: a tackled real player's body falls for everyone else, slides back to where he is standing in his room (`ragHome`) and tacklers hold it (`p.ragO` is the room maker's own fall). Other headsets follow a tumbling body by its hips (`netHip`), and `lyingB` tells a body on the ground at any angle.
- `p.x`/`p.z` follow the feet while he is down; getting up starts from exactly how he landed. `RAG.on=false` brings back the older falls.
- **Snow Mountain**: `mtnH` is the height of the land: a ski hill with a lift, two marked runs and skiers, a frozen lake, a lodge village and sharp peaks (`alpMat` puts snow on gentle ground and rock on steep). Groomed white field with navy lines.
- **Aircraft Carrier**: blue field on a darker deck, islands, clouds, escort ships, signal flags, team boards (`bannerWall`), two-tone jets and a launch from the left track every 38 seconds.
- **Desert Canyon**: green field, pale sand, cream, rose and brown rock layers, trees along the river.

## g465: five new maps, 5-on-5, map touch-ups

- **Big maps (9-on-9)**: Snow Mountain, Aircraft Carrier, Desert Canyon. **5-on-5 maps**: Prison Yard, Parade Street. All are full length with two end zones. Each has its own ambience (`AUD.amb`, `AMBV.G`) and menu picture (`assets/map-*.webp`). Only the parade has a crowd (`NOCROWD`).
- **5-on-5** (`ST3.five`, `ST5R`, `FIVEV`, `FSIZE.five`). Quarterback, two receivers, a back and a center against a rusher, a linebacker, two corners and a safety. Normal clock, touchdowns are 7, no kicks. It starts by itself whenever one of the two maps is picked, solo or online; street 3-on-3 on the same map still plays 3-on-3.
- **Canyon ground** is one height function, `canyonH(x,z)`: flat inside the rope, a dry river with a stream and a bridge on the left, stepped benches and a shelf with a mine on the right, hills past both ends. Anything placed outside the rope must stand on `canyonH`.
- **Carrier tower** (`carrierTower`): ring-shaped tiers with slanted glass, a lattice mast, a turning radar and a rounded funnel. The hull outline is `CVDK`.
- **Midfield marks** (`midMark`): yard lines and hash marks now stop at the edge of the logo instead of running over it.
- Beach yard lines are easier to see. Long team names no longer run into the score on the big screen. The light bounced off the ground matches the ground.
- Load measured from a player's eyes with the usual far-player swap, worst direction: 100 to 246 draw calls and under 390k triangles on every map. The new maps are no heavier than the stadiums.
- Matchmaking version is 11: everyone has to reload to play together.

## g464: full-length street maps

- **The Backyard is gone** (map, sounds, picture). A saved choice of it falls back to the main stadium.
- The rooftop, street cage and beach are now 100 yards with two end zones, goalposts at both ends, and the full rules: kickoffs, punts, field goals, safeties (`FSIZE.street`). They stay narrower than the stadiums (`hw` 22, flag `FS.st`). There is no short field any more.
- These maps turn round with the ball like the stadiums do, so they must stay symmetric about the middle (`vWall`), and anything animated has to work in the map's own coordinates.
- Street 3-on-3 starts its drives at midfield. A sack can cost yards.
- Matchmaking version is 10: headsets on an older version can't join a room with a different field.

## g463: street 3-on-3, your own plays, blocked kicks, timed trucking

- **Street 3-on-3** (`ST3`, `st3In`, `st3Park`, `st3Tick`). Quarterback and two receivers against two corners and a rusher who has to count first; nobody can sack before `G.rushAt`. Every touchdown is 7, first to 21, one eight-minute period, no kicks. Always on a street court (`ST3V`). Everyone else is a `ghost`, the same way empty spots are. Online it is the third room mode (`MATCH.du===2`), up to three a side.
- **Draw your own plays** (`PD`, `pd*`). Up to eight, in `PROF.plays`, as yards from each man's spot. `pdClean` limits anything read from a save or a friend. They sit after the built-in plays in `PLAYS` (from `PDB`) and carry `my` (the owner). Online, friends send theirs (`mpl`), the room maker orders them and sends one list to all (`cpl`), so play numbers match; each side only calls its own. The computer never calls them against you.
- **Blocked kicks** (`kickBlkTry`, `kickBlocked`, `kickBlkTick`). Hands or a jump under a field goal, extra point or punt. The ball is live: the defense can run it back.
- **Timed trucking** (`truckTry`, `TRKW`, `truckCue`). A short buzz comes just before contact; lower the shoulder then and he goes flying. Too early and you get stood up, or fumble.
- **Defense that learns** (`seenK`, `seenRead`). It remembers the last eight snaps. A play called a third time gets sat on; mix it up and it forgets.
- **Touchdowns**: the team mobs the scorer (`tdMob`), his number and name fill the big screen (`boardFx('*num*NAME*TOUCHDOWN!')`), more fireworks.
- **Fans on the field** (`FRSH`, `frsh_*`). Rare: after a big home touchdown or a close home win. Instanced figures, one seed for every headset, and they keep two metres from you.

## g462: goal-line defense, smarter quarterback decisions, puffers and shoes

- **Goal line** (`goalK`, `goalRoom`, `goalFit`). Inside the twelve the defense tightens up: linebackers in the gaps, strong safety over the tight end, free safety on the goal line, corners pressed. Zones stop at the back of the end zone, runs are read quickly and filled in front of the back, and a quarterback keeping it is met before the line. Routes shorten to fit the end zone (`buildRoute`), and plays with no room are rarely called there. A team that keeps running brings the linebackers and safety up anywhere on the field (`runHeavy`).
- **Quarterback decisions** (`qbRisk`, `pullDown`). The computer no longer forces throws into coverage as the clock runs. He pulls the ball down if a defender jumps the route, runs when there is grass, and throws it away as a last resort. He takes more chances when behind late or on the last down. Defenders' hands are unchanged.
- **Clock plays** (`clockWant`, `clockPlay`). Drop to a knee behind the line and the clock keeps running; throw it into the turf right after the snap and it stops. The computer does both late in a game.
- **Double Pass** only goes up to somebody who is open; otherwise he keeps it and runs.
- **Holder** (`holdOn`) gets up once the kick is away. He used to stay on his knee through the next kick.
- **New host** taking over a match no longer announces a kickoff.
- **Street wear**: four puffer jackets (`pjak`) and ten pairs of shoes, with panels, side flash and checks laid on as geometry (`streetShoe`).
- **Polos** (`po`, `pr:'polo'`): folded collar, placket, crest, a quarterback emblem, city name and sleeve numbers taken from your own number (`patchGeo('d0'..'d9')`).
- **Hair** is a shop shelf (`COS.hair`, 27 styles, 16 colours; the look itself still lives in `PROF.look`). Every style is built from overlapping locks over a shell (`walk`, `wisp`, `curl`, `tone`). `hairMine` lists what the look menus may switch to. The first six styles come with every player.
- **Headwear**: skull caps, durags, bandana, sweatband, ski mask (`wrapHead`, `tieTails`). Under a helmet a durag shows its ties at the back.
- **Baggy sweatpants** (`sw`, `cu`): open, cuffed and side-stripe.
- **Tattoos** (`tatTex`, `tatSkin`) follow the arm's real outline and blend into the skin. Old designs redrawn; snake, flames, mandala and web added.
- **Gloves at quarterback**: bare until you put a pair on. `Bare hands` is on the glove shelf for every position (`bareQB`, `equip.glS`).

## g461: the computer quarterback leads real players

- **`humanAhead`, `demoHuman`, `flyTo`.** Throws to a real player drop into his hands at full speed. The quarterback knows the route painted on the field, counts a cut at once, learns how fast you really run (`vTop`) and solves the real flight, air drag included. A long ball that misses, misses long. Computer receivers are thrown to as before.
- **Handoffs to a real back.** The computer quarterback runs along at his side and holds the ball out; he only tosses it when the back has really left him. `realBack()`: blocks last a little longer and the defense reads the run a beat later. A defender locked up in a block only gets an arm on a real ball carrier.
- **Who gets the ball.** The quarterback notices a real player who has been open (`openFor`), waits a beat for his route after two passes to others, throws him the screens drawn up for him, and counts a back's short routes as real targets.

## g460: voices, arguments, snow, new clothes, straighter throws

- **Talking noise** (`voxTalk`, `voxWork`). Speech bubbles come with a talking noise, not spoken words: one soft round voice gliding from note to note, a note per syllable, made on the spot in a worker so it never costs a frame. Every line has a mood (`VOXM`: hyped, angry, urgent, frustrated, sad, cold, cocky, joking, friendly, calm) and `VOXF` says how that mood sounds. A new line without a mood goes by its punctuation.
- **Shoving is a foul** (`spatFoul`, `spatCall`). The first shove stops the clock until the next snap and draws a flag: 15 yards on the man who started it, sometimes on the one who hit back, now and then offsetting. Arguing alone costs nothing. At most two a match.
- **Spirals** (`spiralQ`, `wobA`). Judged on the release alone, the top of the swing. The wind-up and the natural bend of an arm are free; a hand that hooks hard as the ball leaves still wobbles. A rusher close by costs very little, one hitting the arm still ruins the throw.
- **Snap calls** (`qbCall`, `QCALL`) use the same talking noise, but follow the real rhythm, pitch and loudness of a shouted set, hut, blue eighty and red eighteen (`QCALL`), so the snap can be told by ear. Voices need no sound files.
- **Snap count** (`qbCadence`, `qbCall`). The quarterback calls "Set!" about a second before a computer snap, sometimes a colour first, and "Hut!" when the ball is snapped.
- **Arguments** (`SPAT`, `spatMaybe`, `spatTick`). After some plays two computer opponents near each other argue. About one in three turns into shoving (twice a game at most) until teammates pull them apart and the whistle goes. No punches. Real players are never picked.
- **TACKLED!** fills your view when you are brought down (`tackledBig`), online too.
- **Throws no longer pull across the body** (`throwLine`). The heading is taken from before the hand swings across, the look is measured before the swing, and the usual miss of each player's arm is learned (`PROF.arm`, 10 degrees at most). On simulated swings the average miss went from 3 to 5 degrees down to about 1.
- **Two-point tries and made kicks** get the touchdown party (`scoreParty`, `kickParty`).
- **A quarterback who runs** tucks the ball, faces where he runs and picks the open lane (`qbRuns`).
- **Snow**: a white field with swept lines, drifts, sparkle, tracks, bigger flakes and snow on uniforms.
- **Clothes**: 12 new tops and 9 new bottoms with raised flowers, crosses, stars, webs, prints and paint (`PATCHS`, `street`). New items go at the end of `COS.ctop` and `COS.cbot`, because the first one is the default.
- **Everything in the shop is free** for now (`FREE_SHOP`).
- Checked with emulated headsets, not on real ones.

## g458: 9 on 9, and a line that blocks

- **Nine a side.** Two guards (`LG`, `RG`) next to the center and two pass rushers (`LE`, `RE`) across from them. They sit at the end of `OFF` and `DEF`, so roster order for everyone else is unchanged. The center is a lineman now: he snaps and blocks, and no play sends him out. "Center Seam" became "Tight End Seam". Online match sizes go from 1v1 to 9v9.
- **Pass protection** (`olPlan`, `olSpot`, `olPass`). The three linemen work together: the rusher who would reach the quarterback first is picked up first, by whoever has the shortest way to cut him off. Spare blockers double-team or hold the middle. Real rushers are picked up every time (`rushing`), are held for up to 3.4 s, and get 0.6 s before the next block instead of 1.2.
- **Pass rush moves** still work on linemen, about 45 to 60% of the time, better the longer he has been fighting the block, worse when repeated.
- **Run blocking** (`olRun`). Each guard takes the man over him, the center goes up to the linebacker nearest the hole. Before the handoff they already block for the back.
- **Rush.** The two ends come every snap (wide, straight or inside, picked per play). The middle linebacker blitzes on every zero blitz and about 4 in 10 other calls (`G.mlbB`); otherwise he covers the middle. He sometimes walks up and backs out.
- A real player on offense can hold off a rusher near the line with both hands.
- **Bodies a frame behind.** On frames that skip the shadow pass, far players' arms and legs were drawn from the previous frame while the shirt had moved on. The render count now moves on after each shadow pass (see the wrapper round `shadowMap.render`).
- Online rooms of older builds are kept apart (the version passed in `phNew` is `'9'`), because both headsets must agree on the roster list.

## g457: running, throwing, handoffs and tackles
- Running (`animPose`): big lean while getting up to speed, tall at full speed, elbows driving back, hands up to the chin in front, higher knees. Stride length and knee lift differ from player to player (`u.stK`).
- Runners cover the ball with both arms in traffic and just after a handoff (`cvT`, `cvW`).
- Throws (`qbWind`, `qbThrow`, keys in `QTK` and `QFK`): the hands break, the ball drops and loops behind the ear, hips open before shoulders, and he finishes across his body. `QB.thS`: normal, deep, side-arm, or falling away from pressure, jump throw (4) or diving throw (5). `qbAir` runs the jump, the dive and the landing. The wind-up is longer than before, but less so with a rusher close.
- The quarterback drops back side-on, tucks the ball when he scrambles, and hides an empty hand on his hip after a handoff.
- Defenders sink and widen as they close on the runner (`bdW`). New tackle (`fmT`, set in `looksTackle`): shoulder in the waist, legs driving, one of the runner's legs lifted, then down on his back.
- Computer players' joints follow their poses on springs (`sprJ`, speeds in `u.jv`), so no move starts or stops dead. Jukes, catches, tackles, stiff arms, hurdles and getting up all take a little longer.
- Handoffs are taken with both arms round the ball (`WRAP`). Forearms can now turn inward (`T.elLz`, `T.elRz`).
- Spins (`ANJ.spin`, `ANJ.whirl`) turn the runner's back into the defender, pivot on the far foot and keep going upfield.
- Fixed: a player could stay floating after a lift tackle was cut short.
- Real players are never posed by any of this. Checked with emulated headsets, not on real ones.

## g456: catches, jukes and footwork
- Computer players plan each ball in the air (`airPlan`): look back over a shoulder, turn round, jump for high contested balls, drop to the knees or dive for low ones, and catch one-handed with either hand. Beaten defenders play the receiver's hands.
- New runner's moves in `ANJ`: dead leg, in-and-out, crossover, foot fire, fake spin and low spin. Plants are wider and lower. Runners start a move from up to 2.9 m away, never repeat the last one, and the shifty ones link two or three (`carrierMoves`).
- A fooled defender bites as the runner plants (`jukeBite`) and can now get his feet crossed (`trip`).
- Receivers work a man in their face off the line (`rel`); route breaks have a gather step, a wide plant and an arm swing.
- Hurdles: front leg kicks through, back leg folds to the side. Each player has his own running style.
- The room maker works all of this out, so friends see it with nothing extra sent. Checked with emulated headsets, not on real ones.

## g455: Ambience setting
- "Crowd noise" is now "Ambience" (Sound settings). It turns off the crowd, map loops, park, plaza and weather sounds together.

## g454: flat drawn crowd, cleaner light
- The whole crowd is flat drawn people now, in every stadium, on headset and computer. `crowdAtlas` draws 32 people whole (sitting and standing, with an ink line); everything round them is see-through, so rows overlap like cut-outs. The bowl uses one strip per row (`rowJitter`), the high school bleachers and the crowd outside use instances (`flatFans`). The old block people (`liteFans`) are gone.
- Every other row sits half a seat along; aisles and doorways are left clear; seats are dark grey so shirts stand out. Crowd Off now really empties the seats.
- Crowd brightness is one colour per time of day (`CRWT`), so stands are never left in the dark. Stand concrete is grey, not purple.
- Sunset: whiter sun, so lines and white uniforms stay close to white. Night: brighter middle, darker edges, bigger glow on the lights.
- The soft spot under a player fades in only where the real shadow runs out (`blobRender`).
- Hands: palm and back smoothed (`HANDG`).
- Every map has its own recorded background loop (`AMBV`, `assets/audio/amb-*`, built by `tools/audio/make-ambience.py`). Maps with no people have no crowd noise or reactions at all (`CRW.vs` 0): practice facility, rooftop, cage, beach and the empty practice field.
- Cost in a software renderer: whole-field view 3 to 4% more, a view filled with stands up to 16% more. Not measured on a real headset.

## g453: better picture, and one uniform for everybody
- Real players wear exactly their team's uniform online (`teamKit`: same trousers, stripe and face mask as the computer players). Gear in 'team colour' uses the colour of the team you play for (`inTeamCol`); a player on Blue used to get Red's. A quarterback whose look arrives late is dressed when it does.
- Light (`LITU`, `litSet`): the edge light and shade on players follow the time of day, and floodlights pool on the grass at night (`gLit`).
- Cloth: creases in shirts and trousers drawn by the shader (`SHIRTF`, `PANTF`), and shirts move more at speed.
- Grass: tufts round your feet in one draw (`tuftBuild`), and a wear map (`WEARS`) that turns the field to dirt where people run, cut and fall. Tufts switch off first when frame rate drops (`PERF.lvl` 2) and on the low graphics setting.
- Crowd: faces, shirt patterns, sizes, hair, clapping and phones, all in the shader (`liteFans`). No more skin-coloured shirts (`shirtC`).
- Cost in a software renderer: about 5 to 8% more per frame before the last trims, no extra draws worth counting. Not measured on a real headset. Hands were not remodelled.

## g452: smarter computer players
- A computer quarterback's pass now belongs to the man he threw it to (`QB.pick` becomes `G.target`); it used to go to whoever stood closest. Receivers sprint to the ball (`goBall`), throws lead a man through his cut (`leadPt`), long throws miss less, and he doesn't settle for a throw to you at the line.
- He hikes about 2.5 seconds after you line up, about 4 online (`funSet`, `netHikeAt`), steps away from pressure and sees open deep men earlier.
- Most drops and knocked-down passes fall; some pop up (`dropBall`, `tipBall`), and then the closest man from each side goes for it (`rebound`, `rebGo`). Defenders hold on to far more interceptions (about 8% of throws).
- Runners go upfield instead of drifting sideways; back screens get a wall (`scrWall`).
- Defenders chase pitches and picked-up fumbles, both teams go for a ball knocked loose on a return, Cover 4 has somebody in the middle, and everybody runs to the throw.
- Known: `G.runPlay` is never true, so the code behind it does nothing. There is no spike or kneel.

## g452: friends can do what the room maker can
- A friend can run or catch out of bounds (`sideX`; `boundGuard` no longer holds real players inside the lines), slide as a quarterback, pick up a bad snap and play on, and juke or truck on returns and quarterback runs. No runner's moves from the pocket.
- After a ball pops off a real player's hands he gets another try at it (`nRe`, set in `rebound`). A real player who fumbles stays on his feet (`fumUp`).
- Match stats are kept per real player (`G.nps`), whatever spots he played.
- The computer plays a joining player's man until his headset is sending, and takes over when a quarterback leaves mid-play instead of ending the down.
- Checked in a simulated room and with emulated headsets, not on real ones.

## g451: no more slowdown after a few matches, and tackles that land
- Painted shirts and back plates were kept for good, and every match brings new names and numbers: about 30 MB more per match on a friend's headset. `shirtTrim` (run by `gpuFree`) drops the ones nobody is wearing. Memory now stays level from match to match.
- Friends' headsets only tidy graphics memory between plays (`netLive`), quality can climb back between their plays, and every match gets a fresh try at full quality. A look that is sent again without changes no longer rebuilds the whole body (`lookSame`).
- Tackled real players go down and stay where they fell. The room maker's fall was never sent at all; now a stand-in body (`NM.fallM`, `netFallTick`) takes it for the others to see. The stick lets go for about two seconds (`dnHold`, `dnK`). Real tacklers stay on their feet.
- Not measured on a real headset.

## g450: friends play by the same rules as the room maker
- **Snapping online:** only the quarterback can hike, and not in the first 3 seconds (`hikeSet`, `hikeMine`). The room maker's trigger or A used to snap the ball whoever was quarterback. A real quarterback gets a 35-second play clock (`G.lineAt` = when the teams lined up). Skipping the wait between plays needs 2.5 s online.
- **Running speed:** `stickRun` reads the play state from the room maker's frames on a friend's headset. He ran a third slower because his own `G.state` is always `net`.
- Trick plays no longer throw the ball out of a friend's hands. Friends no longer draw random push-off flags. Friends get the running back's pitch, their own elusiveness and route ratings, their jump rating, and the buzz of a pass on its way.
- The onside kick hint only goes to whoever is kicking.

## g449: nobody missing when a player is quarterback
- Changing the play (`netChangePlay`) sent a friend at quarterback back out to his receiver spot. He now stays put.
- A real player at quarterback used to leave his receiver spot empty. `netFill` puts a computer player there and `netUnfill` gives the spot back. With computer players off it stays empty. `p.fill` = whose spot it is, `NM.fillU` = the room maker's own.

## g448: catching online
- The host's copy of the ball bounced off a friend's chest before his hands arrived over the network. `bodyBounce` now lets it through while `nPass` is fresh, and friends on offense have the host's catch reach (0.42 m).
- A pass near a real receiver belongs to him (`throwBall`). Computer teammates don't pick off a pass meant for somebody else (`catchCheck`).
- The computer quarterback reads every real receiver the way he reads the host (`demoRead`, `hums`), even when the play doesn't list his spot. `G.dryH` counts passes since each one's last ball.

## g447: online fixes for friends' headsets
- **One body per person.** Friends keep the body list they were sent (`NM.list`); a fresh list pointed at a discarded quarterback body and drew the host twice. When a friend is quarterback, a quarterback host gets a receiver spot (`netSubOn`) and is moved to it.
- **Same look on both sides of the ball.** The host sends his real outfit (`netHostLook`) and everyone keeps one number and skin on offense and defense. `createTeams` clears `ME.mesh`, which used to carry street clothes into the next match.
- **Throwing.** A friend's headset applies aim help and arm ratings itself (`netRcvrs`, `netArm`); the host no longer adds computer-quarterback scatter.
- **Ball in hand.** `netHold` places and turns the ball with the same code as the host. It runs last in the frame, in `netBallEnd`.
- **Choices.** A friend leading Blue picks punt, fake, or go, going for two, and onside kicks (`netFourth`, messages `ch` and `chs`).
- **Wrist map and minimap.** The host sends ball position, line-ups and routes before each play (`netPlaySend`, message `pl`); the defensive call only goes to the defense. `netSides` keeps `O` and `D` right on clients.

## g446: grunts and stronger hits
- `grunt` sounds are cut from a recording the owner has permission to use (keep that permission on file). `tools/audio/cut-recording.py` does the cutting; the talking in it was left out.
- `tap`, `hit` and `truck` layer recorded punches (thump) and body hits (weight) from `tools/audio/source` (CC0, no credit needed) with a short smack from the recording. Shaped noise sounded like ripping and slowed leather sounded like wood, so neither is used for hits any more.
- Catches (`grab`, and the short `snag`) are the leather catch with some body and smack behind it. `catchSnd` now goes through the hit mix, so it is quieter than a tackle and dulls with distance.
- Throws (`throw`) are a soft, short swish, picked by ear. Rushing air from the recording sounded like static. The ball in flight is a softer, uneven rush instead of a clean whir.
- `gruntSnd` runs inside `padSnd`, so everyone online hears it. Tackles grunt often, trucks nearly always, blocks never. At most one every 0.7 seconds.

## Live

Build **g455** on GitHub Pages (`main`).

## In build g445

- **Hit sounds** (`HITS`, `hitSnd`, 19 files `assets/audio/hit-*`, built by `tools/audio/make-hits.py`). Five kinds: tap (hands, blocks meeting), hit (pads), truck (the big one), land (a body on the turf), helm. `padSnd(at,k)` picks the kind from how hard it was: under 0.45 tap, up to 1.3 hit, above that truck. `gndSnd(at,v)` and `helmetSnd(at,k)` play the other two. When one collision asks for several, the biggest wins. The crowd dips for a moment under a truck. The mix (`hitBus`, `hitOut`, levels in `HITS.V`): one limiter, distance makes a hit quieter, duller and slightly late, and an echo only in bowls and closed buildings. Order of loudness: truck, catch, tackle, landing, bump. Tuned for headset speakers, which play almost nothing under 80 Hz. No voices. Built from shaped noise and the leather slap only: tuned rings sound like wood.
- **No more wood knocks elsewhere**: `thud` (jumps, pickups, handoffs, loose balls), the kick, the ball bounce and the slap were held tones. The kick and ball sounds are now mostly soft noise with a quick pitch drop. `thud` and the body landing are the game's leather catch slowed down (`bump`, `land`), picked by ear.

## In build g444

- The logo has clear space around it on the Plaza gate (taller beam) and the practice wall (smaller).

## In build g443

- **New logo** (`GLG`, `glDraw`, `GLSVG`). Letters drawn for this word only: the orange T lowers its shoulder and runs through the cream letters, which buckle around it, on one dark block. Three colours: `#ff5a2c`, `#fff3d6`, `#14202e`. It is on the loading screens, the black transition screen, the VR menu, the Plaza gate, the practice wall and stamped on the ball (one colour). `index.html` holds its own copy because it shows before the game file arrives, so change both together.
- **Icon**: the T alone on yellow (`assets/icon.svg`, `assets/icon-512.png`, and the `icLogo` symbol on the start page).

## In build g442

- **Loading inside the headset** (`LDV`, `ldvRun`, `ldvDraw`, `ldvBeat`). On a headset the start page shows its buttons as soon as the game file is in, and `boot` waits for the press. VR mode opens the session at once and the stadium is built while you stand in front of the filling logo, then it fades into the field. "Play on this screen" builds on the page as before, and so does any browser without a headset. Leaving VR while it loads returns to the start page. Tests that emulate a headset must press a start button before the world exists.

## In build g441

- **The game is now called Trucked** (it was Gridlock). New lettering in the logo path (`GLPATH`, same 581x100 box, football in the D), used on the loading screen, the ball, the plaza sign and the practice wall. The web address and the repository name are unchanged so old links work. Internal lowercase ids that start with `gridlock` (saves, replays, room names, the leaderboard server) are kept on purpose: changing them would lose people's data.

## In build g440

- **Offside** (`lineFolk`, `presnapFouls`, `snapOffside`, `offsideRes`), for you and friends in headsets. Defense: stepping over the line early gives a warning and you can get back. Being over it at the snap is offside: a flag drops and the play goes on as a free play, then the offense keeps the result or takes 5 yards, whichever is better. Turnovers on a free play don't count. Bumping a set player or running more than 2.3 m past the line before the snap is blown dead.
- Offense: crossing the line before the snap is a false start (0.35 m past, was 1 m).
- The computer quarterback varies when he snaps (`G.snPc`), so a defender can't time the count.
- Computer defenders are still offside now and then, and that is a free play too.

## In build g439

- **Throwing.** The same arm swing now gives the same throw. `vrRelease` works out the moment your hand is fastest from the whole top of the swing instead of from one frame, which cuts the random up-and-down from about 5 degrees to 1 or 2 (simulated swings). `relReady` keeps the ball with your hand until the swing has topped out, at most 46 ms, so letting go slightly early no longer sails it; letting go well early still lofts it. Friends' headsets use the same code.
- Aim help (`aimAssist`, `aimAhead`) follows a receiver round the corner of his route, prefers the man you are looking at, adds up to 10% speed to a throw that would come up a little short, and fades out toward its edge. The random miss added to a real player's throw is smaller.
- **Hits** (`tacklePhys`, `looksTackle`) depend on the weight gap, speed and angle. A heavy tackler launches a light runner; a light tackler can bounce off a heavy runner, who falls forward; equal head-on hits sometimes put both down.
- **Carrying a tackler** (`dragOK`, `dragStart`, `dragTick`, state in `c.drg`): a heavier computer runner caught by a lighter man keeps going for about two yards with him hanging on. The play stays live and he can score; anyone else arriving ends it. Real runners are never carried, and a real tackler is never moved. Big runners can also run over a man whose tackle they break (`tackleCheck`).
- **Scramble drill** (`scrOn`, `scrDrill`): once the quarterback has been outside the pocket for a quarter second, routes are off. The deepest man stays deep on his side, the others come back toward him at different depths.
- **Blocking**: `screenFor` picks the defender who will reach the runner first and that the blocker can actually cut off, and also blocks for a quarterback past the line. `passBlock` leaves its man only for a free rusher about to reach the quarterback.

## In build g438

- **Fixed:** the high school crowd disappeared when the headset lagged, and switching Crowd off and on did not bring it back. `perfSet` hides the 3D fans at step 3, which is fine where painted fans sit behind them, but the high school bleachers have none. Its crowd meshes now carry `userData.keep` and are thinned instead (75%, 55%, 40% at steps 2, 3, 4), never hidden.
- The performance graphics setting uses the same light fans there, about 60% as many.
- **New: padded caps**, a soft foam cover worn over the helmet (`COS.hcap`, one colour each: team, black, white, gold, pink; all free, in the shop with the head gear). Fat blocks on the crown and brow, a dark band and edge, a smooth side panel with the team mark (`capLogo`), and no chin strap or chin cup. `capGeo` reads its shape off the helmet's shell, and `helmGeoMann` merges it into the helmet, so it adds no draw call (about 4,100 triangles up close on the headset, 780 far away). Some computer players wear one, mostly linemen, linebackers and tight ends. Friends see yours, since it travels with the rest of the gear.
- **Removed the band at the wrist.** The coloured cuff on your own gloves, the ball over the joint and the ring on every player's wrist are gone. Your own forearm (`wEnd` in `mannParts0`) carries on into the glove and ends round inside it, and the open rim of the hand model is evened out onto a smooth oval (`HANDG`). Wristbands, wrist tape and the wrist coach still show when someone picks them.
- `ONLY=hcap,mask node tools/shop-pictures.cjs ...` redraws only the named shop sheets.

## In build g437

- **Arms no longer go through bodies** (`armClear`, `armOut`, `armFit`). After any player is posed, six points down each arm are tested against his own chest, hips, thighs, head and other arm, and against the chests of players he is touching. The shoulder and elbow turn just enough to bring them out. Sizes are measured from each body's real mesh, so every build and outfit gets its own.
- It runs at the end of `animModel` (computer players), at the end of `peerPose` (friends' real hands) and in `figClear` (menu and shop figures). Small overlaps are ignored on players far from the camera.
- **Your own body:** the hand stays on the controller, so the elbow swings round the chest and the other forearm (`vrbSwing`), and the drawn chest gives way to a hand held close to it (`vrbYield`).
- Measured on the final pose in simulated games: arms more than 1.5 cm inside a body went from about a third or more of all arm frames to about 0.2%, for players near the camera.

## In build g436

- **Pitching the ball** (`PIT`, `pitchTry`, `pitchGo`, `pitFly`, `pitGot`). Any runner can toss it to a teammate beside or behind him (up to 10 m, not more than 1.3 m ahead), as often as he likes: runs, catches, quarterback keepers, kick and turnover returns. Headset: swing the ball at him and let go of grip (`pitHands`). Keyboard: X. No phone button yet.
- In flight it is `ball.state='loose'` with `G.pit` set. If it touches the grass it is a normal live ball. A defender in its path can take it. Teammates catch about 85 to 90%.
- One computer teammate trails a real runner, a step behind and about 3 m to the side (`pitTick`, `pitTrail`, `G.pitM`).
- The computer pitches to a real teammate who holds a hand up (headset only) when a tackler is close, and keeps pitching on a last play it is losing (`pitLast`).
- Friends send `mv` with `pitch` and the hand's direction; the room maker decides.
- **Fixed:** friends without a headset could never pick up a loose ball (`humanPick`).

## Next, when the owner asks

- **Quest store version:** package the web game as a store app. The owner wants to do this later and will need a Meta developer account.
- Dropped by the owner: spin move, 2-on-2, recorded touchdown dances, weather that changes mid-game.

## In build g435

- **Pass rush moves** (`RMV`, `rushMove`, `rushHands`). When a real player rushes the quarterback on a pass play, the line picks him up (see g458), and the back or tight end stays in if no lineman is free (`protTick`). While blocked: one hand up above head height then down past him is a swim, both hands driven out together is a shove. A swim works about 3 in 4 and is best on heavy blockers; a shove is about strength and a running start and can put him on his back. Repeating the same move is 20 points worse. 0.75 s between tries.
- Friends' headsets read the same gestures and send `mv` with `swim` or `shove`; the room maker decides. A real blocker loses the block but is never moved or knocked down.
- The computer quarterback trusts the block (`protOn`, `protHold`): he keeps reading while you are held up, for 0.7 s, and takes 0.65 s to notice you beat it. A real rusher is held for 2.1 s at most on a pass play (1.1 s otherwise, or for a friend without a headset).
- Keyboard: Q or E swims, F shoves (not in online matches). No blocking in flag football.

## In build g434

- **No buzz before a low tackle.** The owner asked for it out: the defender dropping his shoulders is the only cue.

## In build g433

- **Hurdles.** A computer defender in the runner's path sometimes goes low (`LOW`, `lowTick`): he drops his shoulders for 0.42 s (`p.lowT`, sent online as `SXO.low`), then launches at the legs, aimed once. About 0.7 s from cue to contact. Feet higher than 0.28 m when he arrives: hurdled (`lowHurdle`). Barely off the ground: flipped. On the ground: usually tackled. A sharp cut beats it too. Button jump only (A in the headset); the owner does not want physical jumps to count. The runner gets a tip the first four times. Computer runners hurdle too. At most two per play, never in flag. Jumping also beats the last-ditch dive from behind (`cpuDive`).
- **Dives.** `dive` and `dcatch` falls now push off one leg, fly level (`R.fl`), land chest first with the feet kicking up, and slide (`dvSlow`) tearing up grass. Some reach with one arm; a diving catch is pulled in under the body.

- **Loose gear is rarer** (`hardHit`): on a huge hit a mouthpiece flies about 1 time in 4, a helmet about 1 in 10 to 20 and never twice within 10 plays. It used to be something every time.

## In build g432

- **Plain hoodie** (`ct_phood`, 350 coins): no print, any of the 16 colours. The one with the team name is now called Team hoodie.

## In build g431

- **Better frame in street wear.** Wider shoulders and chest, a tapered waist, fuller upper arms, about 6% more width for normal builds (2% for big ones), and a hem that covers the shorts. All in the `CZ` parts of `mannParts0`, `armS` in `frameGeo` and the `root.scale` line in `makeModelMann`. Football kit is unchanged. Shop pictures redrawn.

## In build g430

- **Fake punt.** 4th-down choice `fake` (B or P cycles Go / Punt / Fake punt / Field goal). It lines up as a punt (`kickR.fake`), then `fakeGo` starts a normal pass play; defenders react 0.45-1.05 s late (`fkT`). The computer does it now and then in midfield with 9 or less to go, more when behind (`aiFake`).
- **Onside kick.** B or P before your team's kickoff (`koCycle`, `koCan`). `onsideGo`/`onsideTick`/`onsideEnd`: short kick, high hop, the kicking team may take it after 10 yards, dead where it is recovered. It is aimed near a real player on the kicking team. Computer teams get about 3 or 4 in 10 back; they try it when behind late (`aiOnside`). The room maker's game runs it online.
- **Bigger hits.** Over 6.5 m/s closing speed a mouthpiece flies, and sometimes a helmet comes off (`gearFly`, at most once every 4 plays, computer players only, back on by the next play, sent online as `SXO.gear`). Two teammates come over, two opponents put their hands on their heads, the crowd reacts. The camera never moves.
- **Computer rivals.** `foe*` functions, saved per opposing team in `PROF.foes`. The man who keeps stopping you (or beating you, on defense) becomes your rival: he points at you before the snap, defensive backs swap places to line up across from you, and the count shows when it changes. Beating him pays 15 coins. Games against the computer only. (`PROF.riv` is a different thing: your record against real people.)
- **Street wear shoulders.** They looked like pads. Shoulders now slope (`slope`, the `sl` table in `mannParts0`), and a big build thickens the upper arm instead of the top of the shoulder (`armS` in `frameGeo`). Shop pictures redrawn.
- **Quarterbacks start with bare hands** (`bareQB`) and can put gloves on in the shop. The computer's go without.

## In build g429

- **Computer quarterback.** He looks at his first read on the drop (`QB.eyeR`), then turns his feet and shoulders to each man he reads (`qbSet`, `faceTarget`), takes a small step that way, and whips his body round as the arm comes up. (Do not make him wait to turn: a 0.16 s pause cut computer scoring drives by half.) Head aim now counts the hips (`root.rotation.y`): it used to point about 40 degrees off for anybody standing side on.
- **Computer stiff arm.** `saTick`/`SAT`: load at the shoulder, punch to the chest, hold the man at arm's length for a few steps, push off. Only with the free arm, at a man on that side. The defender turns to him and grabs at the arm. Real players are never moved by it. On returns the timer never ran down, so the arm stayed out for good: fixed.
- **Your own body in the headset.** It no longer casts a real shadow: those are only redrawn every third or fourth frame, so it stuttered round your feet. A soft pool follows you every frame instead. Elbow and shoulder jumps while pumping your arms are down to about a third and a fifth. Without calibration your body no longer grows and shrinks as your head bobs (`VRBE`). In the headset the game's clock follows the display's frame times, so running is steadier.
- Test note: `ctrl.g` has `matrixAutoUpdate` off. A script that moves the hands must call `g.updateMatrix()`, or they stay still.

## In build g428

- **Sharper picture.** The owner said g427 looked so soft it hurt their eyes. The headset draws at full resolution by default (was 85%), high quality at 112% (was 100%), low at 88% (was 72%), and the edges are blurred much less (foveation 0.45, was 1).
  When the game lags it now thins the crowd, clouds and shadows first; resolution only drops to 94% at step 3 and 85% at step 4 (was 87% and 75%). The settled level is no longer remembered between sessions, because it could leave a headset blurry for good.

## In build g427

- **Frame rate pass (goal: 90 on a headset; not measured on a real one).** Triangles in view fell about 13-45% and draws 15-25% (cage 217k to 169k, backyard 404k to 270k, stadium 231k to 196k).
  Near players use detail 0.41 on the headset (`MLO0`; looks the same as 0.7), far copies are thinned by `thinGeo`, full helmets only within 6 m (`FAR2`).
  The shadow pass uses plain helmets and skips towels, plates and prints. Goalposts and cones are one mesh each (`oneMesh`), pylons are instanced (`PYM`, `pylonPut`).
  Trees away from the fence are lighter (`treeMid`). While you wait on defense the line-up runs 3 steps a frame instead of 4.
- **Your own body in the headset.** Head bob used to go straight into the hips and knees (1 cm of bob swung the thighs about 10 degrees), and footsteps locked to the grass made the knees jump at a run. Now only a real crouch folds you, the chest hangs steady under your head, and moving legs follow one continuous swing (`vrbStride`). Feet lock to the grass only when you stand. Other players' animation is unchanged.

## In build g426

- **Shop lag in the headset.** Every small picture used to build a whole player live (up to 43 ms each on a desktop, up to 20 per page), and every finished picture and every hover redrew the whole menu. Pictures now come ready-made: one sheet per category in `assets/shop-*.webp`, listed in `SHOPA` in `js/game.js`, looked up by `shopSheet`. **After adding or changing a shop item run `node tools/shop-pictures.cjs [three@0.160.0 folder]`**; items missing from the sheets still draw live, slowly. Tiles show an item's own colour; the big preview shows your colour, skin and hair. The hover outline is its own mesh (`shopHov`), and the preview is drawn every third frame.
- **New football.** Built from numbers in the game's own style (`BALLR`, `BYC`; laces are the separate mesh `BLO.lc`): about 5,400 triangles instead of 36,000, and no model file to download. All ball designs still work.

## In build g425

- **Standing players drawn sitting (online).** The crouch was measured against a height saved at set-up, so a headset whose floor was off, or that somebody else had set up, showed a person standing straight as if on a chair. `peerPose` now takes the height a player turns up at as standing (`p.low`, settled over `p.lowT`), bends only for going lower than that, and accepts a new height as standing once it has been held still for about 3 s (`p.lowH`). Trade-off: a crouch held for more than about 4 s is drawn standing up.
- **More street wear:** jorts, cargo shorts, baggy mesh shorts, baggy jeans, cargo pants, camo cargos; plain, boxy, washed and star tees, baggy jersey, rugby shirt, zip hoodie, puffer vest, varsity jacket; puffy skate shoes, trucker hat, ice chain. Baggy bottoms are `cz.bot.bag` (`dn` denim, `cg` pockets), wide tees `cz.top.box`. `loud:1` items are worn less often by computer players.
- **Better shoes and cloth.** Street shoes are about a third taller and a sixth wider (one rescale at the end of `streetShoe`), and the front of a shoe follows the foot bone completely, so a lifted toe is no longer squashed flat. `sculpt` takes `rip(a,y)` (a ripple in the radius) and `fs` (forced rows): shirts hang in folds, the puffer has real quilted rolls, trousers bunch at the shoe. Tees have a ribbed collar and stitched hem, hoodies a hood down the back, cargos raised pockets, denim back pockets and stitching.

## In build g424

How other real players look when they run online (owner: "it looked like a Naruto run while sliding"):

- A head a little below standing height (slouching, or playing from a chair) used to fold the whole body forward by up to 64 degrees. On the run that is now almost ignored, and staying low for a while counts as that player's normal height. Standing still, a crouch is still a crouch.
- Hands are smoothed and drawn as an offset from that player's own head, so they no longer drift away from a moving body.
- When a player runs with the stick and just lets their hands rest, the arms pump with the stride. Reaching, lifting, gripping or swinging a hand makes it their real hand again.
- Running one way while looking another (back for the ball) keeps the hips and shoulders on the run; only the head looks back.

Street wear at the Beach, Street Cage, Rooftop and Plaza (the stadiums stay in full uniform):

- Shop group "Street wear": tops, shorts and joggers, shoes (sneakers, slides, strap sandals, foam clogs), socks, hats, chains. Tops, bottoms, shoes, socks and most hats come in any of 16 colours, picked with the colour buttons before or after buying (`SHOPCOL`, saved as `PROF.equip.<category>C`, sent to other players with the rest of `equip`).
- Sides are told apart by a team-colour band on both arms, and by the computer's players wearing dark tops on one side and light tops on the other. Clothes themselves are not locked to team colours (owner's decision).
- Computer players' socks are black or white everywhere, uniforms included. Real players can pick any colour.
- Shoes are their own models (`streetShoe`), not cleats without studs.
- Cost: about 12% more triangles per near player than a uniform, same number of draw calls; these venues draw no crowd.

## In build g422

| Work | State |
| --- | --- |
| Player noises | The synthesized grunt when a man went down and the heavy breathing when tired are gone. The crowd is unchanged. Only real recordings may be used if grunts ever come back |
| Defense adapts | Keep completing passes to one man and they sit on him: tighter underneath, quicker break, deep ball open (`SIT`, `sitK`, `sitPlay`). You are told when it happens. General tightness grows a little with difficulty |
| Without the ball | A hard cut can shake any man covering you (`fakeTick`); a running block puts a defender on his back (`flatten`); calling for the ball, key blocks and drawing defenders pay coins (`funOff`) |
| On defense | Jam a receiver at the line with your hands (`jamTick`); leave room and look away to tempt the throw (`baitK`); swats reach a little further |
| Tackles | Shoestring grabs, spin-downs and pile-ons of up to three join wrap-ups and launches (`looksTackle`) |
| Returns | Measured over about 630 kicks brought back: average about 20 yards on kickoffs, 12 on punts, 3 touchdowns. No fix was needed |

Next: casual clothes for the street venues and the Plaza.

## In build g421

| Work | State |
| --- | --- |
| Sidelines | Live people since g478 (see the top). Before that, from g421, nobody stood there: the frozen bench players, staff, camera and chain crews and the cheerleaders are gone (they looked wrong up close). Benches, coolers, tents, pylons and the moving down markers stay |
| Smoothness | Less to draw and animate in every stadium that had them. Distant woods use lighter trees on the headset (`treeFar`) |

## In build g420

| Work | State |
| --- | --- |
| Match setup | Play Now opens a setup page: your team, the other team, stadium, time, weather, difficulty, half length, tackle or flag (`XPG.setup`, `setupTeams`, `setupSet`, `setupGo`). The flat screen's Match setup has the same team choices (`sTeam`, `sOpp`). Choices are saved |
| Teams | Any of the eight clubs or your own team can be yours or the opponent (`teamOf`, `TEAMK`, `TEAMD`). The computer players on your side call plays and coverages in that club's style (`HOMT`). Tournaments, online and career keep their own teams |
| Your arms | Skin and sleeves in the headset are always the ones you picked; every position but quarterback used to get random ones. Gloves follow the team colour when it changes |

## In build g419

| Work | State |
| --- | --- |
| Clouds and the skyline | A second ring of soft clouds drifts in front of the buildings and fades them (`cloudMesh(k,true)`, `cityClouds`); one draw. The buildings themselves are unchanged |
| High school | Real games have no track: tall packed bleachers right behind the sidelines, a student section in white, marching band behind the far end zone, snack bar with a line, tents, gate with a painted arch, strings of bulbs, warm light on the grass (`hsNight`, `buildHS`). The tutorial keeps the open field with the track |
| College | "<team> University" on the board, white student section, striped stands, 65-piece band in the stands, big team flags (`collegeExtras`, `marchBand`, `bigFlags`) |
| Dome | Dark roof with team-colour light strips, a big four-sided board over midfield showing the live game (`BRD.b3`), light beams that sweep faster when the crowd is loud (`domeBeams`) |
| Practice Facility | Weight area at one end, tackling rings, hurdles and a ladder at the other, three wall paintings, lettering on the pads (`indoorGym`) |
| Crowds | Fans fill their seats, sections share a colour (`secMode`), waving towels and signs (`fanTowels`, `fanSigns`). Meshes with `userData.still` don't bob with the crowd |
| Fields | Each stadium has its own midfield logo and end zones (`fieldPaint`), worn grass is easier to see |
| Cost | Draw calls and triangles stay about level with g418 on every stadium, measured with the lighter far-away players on |

## In build g418

| Work | State |
| --- | --- |
| Clouds | Puffy lit clouds and thin high streaks replace the flat oval ones. Eight clouds are drawn once into a texture on the headset (`cloudBake`), then lit with each sky's own colours and sun (`cloudMesh`) and drift slowly. One texture, one draw. Stars, sun and moon are still shapes (`skyShapes`); `skyDeck` swaps both when the sky changes |

## In build g417

| Work | State |
| --- | --- |
| Gold markers | Gone: the blocking marker and the tutorial arrows. The only gold guide on the field in a match is your route line. Route drills keep their start and break rings |
| Route line | Fades in before the snap, disappears behind you as you run it, dims away over about 4.5 seconds, fades out when the ball is thrown (`routeFade`, `RTF`) |
| Throwing | Click when the ball is back by your ear, a snap off the fingers that grows with the throw, crisp tick for a clean spiral; a slightly crooked arm swing wobbles less; the game names a dime, a perfect lead or a bomb (`feelThrow`, `cockTick`, `throwTold`) |
| Tackling | Closing both hands around the runner reaches further; one hand on him slows him and buzzes; the hit and the landing are felt separately and grow with speed (`feelTackle`) |
| Popups in the headset | The messages at the bottom left are comic stickers now: round, plum outline, the game's lettering (`vtDraw`) |
| Play hologram | Replaces the black play card on the off hand, the downs on the wrist and the printed wrist coach sheet. Turn your wrist toward your face like checking a watch and a small glowing field opens over it: routes with running light, yours in gold, read numbers for the quarterback, your spot and your man on defense, your speed in the tutorial. Stays shut when your fingers point up or a pass is in the air (`HOLO`, `holoBuild`, `holoTick`) |
| Sky | Stars, sun and moon are shapes instead of a stretched picture, so they stay sharp in the headset (`skyShapes`, `skyDeck`); the painted picture only holds the soft fades. The skyline is unchanged |
| "TOUCHDOWN" over the scorer | Small, about shoulder width, just above his head |
| Your touchdowns | Flames, a second wave of fireworks over you, your name on the board, yards in the call-out (`myTdBig`) |

## In build g416

| Work | State |
| --- | --- |
| Smoothness | In the headset, players more than 14 m away are posed every other frame (they still move every frame), taking turns (`AMF`, `p.amD`). The flat-screen scoreboard, pylons and carts do less. Memory thrown away per frame in simulation: 183 KB to 76 KB |
| Catching | Leather crack, thump and a second squeeze (`feelCatch`); light ticks in your hands as the pass arrives (`incomingTick`); fewer random drops and bobbles when you grab it cleanly; catches in a row called out |
| A job on every play | When a teammate has the ball your hands buzz when a defender you can block is closing on him (`jobTick`; its marker was removed in g417); you're told when you were wide open |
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
- The skyline's buildings stay as they are (owner's choice); only the clouds in front of them were asked for.
- Nothing here has been measured on a real headset by the developer. Frame rate and feel need the owner's check.

## Next

1. Owner plays g429 on the headset; fix what they report first.
2. Keep working on frame rate towards 90 on the headset.
3. More small fun moments, remaining animations (tackle entries, celebrations), flat-screen menus in the new style.
4. Feet of computer players on a friend's screen still slide about 10 cm a step.
5. Later: career mode when the owner asks for it.

## Handoff

Read DESIGN.md for the owner's rules first. The owner plays on a Quest, wants short plain answers, quick progress and to see pictures of visual changes (no videos). Work on a branch, open a pull request, and merge only when the owner agrees.

## History

- **g424:** how real players look running online; street wear.
- **g425:** standing players no longer drawn sitting; jorts, cargos, plain tees and more.
- **g426:** shop no longer stutters; new football.
- **g427:** frame rate pass; steady first-person body.
- **g428:** full resolution in the headset.
- **g429:** quarterback reads with his body, new stiff arm, steadier first-person body.
- **g423:** bug hunt, "5th down" fixed.
- **g422:** adapting defense, jams, bait, fakes, flattening blocks, more tackles, player noises removed.
- **g421:** people removed from the sidelines.
- **g420:** match setup with team choice.
- **g419:** stadiums, crowds, clouds in front of the skyline.
- **g418:** new clouds.
- **g417:** see the table above.
- **g416:** smoother frames, catch feel, coverage feedback, defender habits, day streak, game nights.
- **g415:** smooth legs and elbows in the headset, two-tone players, gloves, route line, grass, crowd, soft shadows, heavier hits, tougher defense.
- **g414:** everyone-vanishing fix, blocking, high school rebuild, stadium lights, fewer triangles.
- **g413:** Combine, route battles, one menu, cartoon style, seven body types, planted feet, falls, spoken voices removed.
- **g408:** cleaner first-person body, lighter far players, fix for invisible players online, reliable jukes, shorter waits, shop with pictures, new main menu and loading screen, new player bodies, livelier crowd and field.
- **Before that:** full rules with kickoffs, punts and returns; kicks and extra points; lighting; nine venues; tournament; plaza; online matches; builds, stamina and penalties.
