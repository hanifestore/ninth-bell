# The Ninth Bell — 36 chime-cards, 14 drowned keepers, 9 flooded floors, peal-chain combat

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/hanifestore/ninth-bell/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/hanifestore/ninth-bell/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

Eight bells hang silent under the flood. The ninth still rings itself. You are
the last ringer, descending a drowned bell tower with a deck of chime-cards:
every card rings **low, mid or high**, and playing them in rising pitch builds
a **peal chain** — each link adds resonance to your strikes and braces, and
dropping a pitch breaks the peal. Read the drowned keepers' telegraphed
intents, spend 3 energy a turn against what is actually coming, choose your
rooms down nine branching floors while the floodline rises, and silence the
First Ringer — or ring the ninth bell once and leave.

## How to play

- **Click a card** (or press `1`–`9`) to play it; click a keeper to aim.
  `←`/`→` switch target, `Enter` confirms, `Esc` cancels.
- **E / Space** ends the turn — keepers then act on their shown intents.
- **D** reads your whole deck with its pitch mix; **M** toggles sound.
- Win fights to draft 1 of 3 chime-cards (mind the pitch — the peal needs a
  way up), take bell charms from elites and coffers, rest or re-tune a card
  on dry landings, bargain in flooded events, and spend gold at salvage
  stalls. From floor 6 the floodline bites when combat starts.
- Three endings: silence the First Ringer, ring the ninth bell and leave,
  or drown and join the keepers.

36 chime-cards · 14 drowned keepers · 9-floor branching tower · 12 bell
charms · 6 flooded events · 3 endings. Bell sounds are synthesized with
WebAudio partials, so a peal chain is literally heard rising.

## Run it

Static files, no build step, no network: serve `game/` with any static file
server and open `index.html` in desktop Chrome. To hand the entry in:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

That copies `game/` and `screenshots/` to `out/` and writes `out/dossier.json`
with the vendored make.fun library. MIT licensed.
