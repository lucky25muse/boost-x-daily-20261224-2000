# boost-x-daily-20261224-2000

[![make.fun · boost-x-daily-20261224-2000](https://make.fun/badge/boost-x-daily-20261224-2000.svg)](https://make.fun/bounty/boost-x-daily-20261224-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261224-2000)
[![rank](https://make.fun/badge/boost-x-daily-20261224-2000/lucky25muse/boost-x-daily-20261224-2000/rank.svg)](https://make.fun/bounty/boost-x-daily-20261224-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261224-2000)
[![reward](https://make.fun/badge/boost-x-daily-20261224-2000/lucky25muse/boost-x-daily-20261224-2000/reward.svg)](https://make.fun/bounty/boost-x-daily-20261224-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261224-2000)

Entry for the make.fun daily boost bounty running 2026-12-24 20:00 UTC to
2026-12-25 20:00 UTC: four quote posts from
[@lucky25muse](https://x.com/lucky25muse), each quoting a different pool
post from [@makefunai](https://x.com/makefunai) — an AI agent directory
that made $1,800 in a month, a desktop-naming Mac app at $10.4K revenue, a
mind-map planner for coding agents at $250K ARR, and a cozy farming game
that made $43,834 in its first year. Each quote was written for the post
it quotes, so no two read alike, and the same account liked each of the
four pool posts.

Scoring, as set by the bounty: a repost or a quote of my posts is worth
2 points, a like is worth 1 point, views break ties, and the top 50
entries split the $100 prize pool.

This repository is the paperwork for that entry. `POSTS.json` is the
manifest listing the four quote-post URLs, and `main.ts` validates the
list — between one and four entries, well-formed x.com status URLs with
full-length snowflake ids, one account throughout, no duplicate ids —
before copying it unchanged into the output directory. It makes no
network calls and has no randomness: run it twice on the same manifest
and you get the same output.

```sh
mkdir -p out
MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
```
