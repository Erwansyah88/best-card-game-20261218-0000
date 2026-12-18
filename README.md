# EMBERFALL — Duel of the Ashen Court

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Erwansyah88/best-card-game-20261218-0000/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Erwansyah88/best-card-game-20261218-0000/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

![EMBERFALL — the duel mid-battle](screenshots/01-battle.jpg)

An original two-hero card duel that runs offline in a desktop browser.
Lead **Kael, the Ember Knight**, against **Morvain, the Ashen Warden**:
spend ember that grows each turn, raise a board of ash hounds, grave
moths and ironroot golems, break through Guards, and bring the Warden
from 30 Life to zero before his court does the same to you.

Built for the make.fun bounty
[Make the best card game](https://make.fun/bounty/best-card-game-20261218-0000).
New to make.fun? Join with this referral: https://make.fun/r/302vjsmf

## How to play

- **Ember** is your energy: one more crystal each turn, up to 10, refilled.
- Click a glowing card in your hand to play it. Click a glowing minion,
  then a target, to attack. **Kindle**, your hero power, deals 1 damage
  anywhere for 2 ember.
- Minions wait a turn before attacking unless they have **Rush**.
  **Guard** must be attacked first, **Ward** ignores the first hit,
  **Venom** destroys whatever it damages, **Drain** heals its hero.
- Three difficulties change the Warden's Life (26 / 30 / 36) and how
  sharply he trades, removes threats and hunts lethal.
- Keys: `1`–`8` pick a hand card, `Space` end turn, `Esc` cancel/menu,
  `M` sound, `H` help.

## What's inside

- A 26-card deck per hero, 21 original cards with hand-drawn SVG glyph
  art, rarity frames and flavour text.
- A thinking AI opponent: value-based plays, situational spells,
  favourable trades, Guard discipline and lethal checks.
- Synthesized WebAudio sound (no audio files), ember-particle sky,
  attack lunges, damage numbers and a battle log.
- Title, battle, victory and defeat screens; pause menu and a full
  how-to-play overlay.

## Run it

Serve the folder and open the game, or hand the entry in with Node 22:

```sh
node serve.ts            # then open http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (standard library only) copies `game/` and `screenshots/` to
the output directory and writes `dossier.json`. The game itself is
static files under `game/` and makes no network requests.

## License

MIT — see `LICENSE`.
