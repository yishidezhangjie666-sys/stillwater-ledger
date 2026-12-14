# Stillwater Ledger

[![Make the best fishing game](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/competitions/best-fishing-game-20261213-1200)
[![Rank](https://make.fun/badge/best-fishing-game-20261213-1200/yishidezhangjie666-sys/stillwater-ledger/rank.svg)](https://make.fun/competitions/best-fishing-game-20261213-1200)
[![Reward](https://make.fun/badge/best-fishing-game-20261213-1200/yishidezhangjie666-sys/stillwater-ledger/reward.svg)](https://make.fun/competitions/best-fishing-game-20261213-1200)

Fish a lake from dawn to night. Find all 13 species, beat your best weights and build up a tackle box over successive days. Each catch sells immediately. The ledger tracks gross proceeds while the gold balance reflects purchases.

## Play locally

Use Node 24 or a recent Node 22 with built-in TypeScript support. Run `node serve.ts` and open http://127.0.0.1:8080 in desktop Chrome. No install or build step is needed. Any static server rooted at `game/` works.

- Hold Space or press and hold the lake. Release inside green to cast deep.
- Wait for the splash and red exclamation mark. Press again to hook.
- Hold to reel, releasing as the line turns red. Keep tension in green to tire the fish. Too much tension snaps the line. Prolonged slack lets the fish escape.
- Press Space or tap to acknowledge a catch or loss. Each cast costs bait and four seconds. Each loss costs six more seconds.
- Between casts use W to switch waters, 1–3 to select bait and S to shop. A stronger rod widens the deep zone. Try pearl roe in deep water at dusk or night for the two legends.
- J or Tab opens the journal. P pauses and M toggles sound. The on-screen buttons also work with touch.
- Each day has 120 seconds of lake time. Menus and result prompts pause the clock. Gold, rods, premium bait and journal records carry into the next day in the current session. Grubs replenish at dawn.

Use `?seed=1` for a repeatable day. The four frozen views in `shots.json` are for capture at 1280×800.

## Checks and packaging

Run `node tests/smoke.mjs`. After capture, put the four JPEGs in `screenshots/` and run `MAKEFUN_OUTPUT_DIR=out node main.ts` with an empty output directory. The kit builder requires images to produce a dossier.
