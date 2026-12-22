# Gridlock documentation

Start here if you are new to the project. Read in this order:

1. [STATUS.md](STATUS.md) – what is live, what is being built, known bugs, next tasks, and the handoff notes
2. [DESIGN.md](DESIGN.md) – what the game should feel and look like, decisions already made, and the owner's rules
3. [ARCHITECTURE.md](ARCHITECTURE.md) – how the code is put together
4. [GAMEPLAY.md](GAMEPLAY.md) – modes, rules, controls and mechanics
5. [ONLINE.md](ONLINE.md) – multiplayer
6. [TESTING.md](TESTING.md) – how to run and check the game, including a simulated headset, and how to publish

## Keeping these files current

- Any change a player would notice, or that changes how the code works, updates the matching file in the same commit.
- `STATUS.md` is updated with every release and whenever work starts, stops or a bug is found or fixed.
- Write facts checked against the code. Mark anything untested as untested.
- Decisions go in `DESIGN.md` with a short reason, so they are not argued again.
- Before pausing for a long time, rewrite the "Handoff" part of `STATUS.md` so somebody with no background can carry on.
- No passwords, private keys, e-mail addresses or personal details in here. The repository is public.
