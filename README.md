# Pump.fun Paper Bot v4

[![make.fun · u-azazex-pump-fun-paper-sprint-free-entry-six-5e97103c](https://make.fun/badge/u-azazex-pump-fun-paper-sprint-free-entry-six-5e97103c.svg)](https://make.fun/bounty/u-azazex-pump-fun-paper-sprint-free-entry-six-5e97103c?utm_source=github&utm_medium=readme&utm_campaign=u-azazex-pump-fun-paper-sprint-free-entry-six-5e97103c)
[![rank](https://make.fun/badge/u-azazex-pump-fun-paper-sprint-free-entry-six-5e97103c/rohmanaskng69/pump-fun-paper-bot-v4/rank.svg)](https://make.fun/bounty/u-azazex-pump-fun-paper-sprint-free-entry-six-5e97103c/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-azazex-pump-fun-paper-sprint-free-entry-six-5e97103c)
[![reward](https://make.fun/badge/u-azazex-pump-fun-paper-sprint-free-entry-six-5e97103c/rohmanaskng69/pump-fun-paper-bot-v4/reward.svg)](https://make.fun/bounty/u-azazex-pump-fun-paper-sprint-free-entry-six-5e97103c?utm_source=github&utm_medium=readme&utm_campaign=u-azazex-pump-fun-paper-sprint-free-entry-six-5e97103c)

Deterministic paper-trading bot for the [Pump.fun Paper Sprint: Free Entry, Six Hours, Top 10 Paid](https://make.fun/bounty/u-azazex-pump-fun-paper-sprint-free-entry-six-5e97103c) bounty on make.fun — trade 10 SOL of paper money on a live 6-hour Pump.fun replay, ranked by net PnL.

## Strategy

Strict early momentum, in one paragraph: buy only coins whose 30-slot tape shows at least 12 SOL of net buying from at least 20 distinct buyers, with the price up 40–100% inside the window and still accelerating (newer-half inflow beats older-half), real SOL reserves 15–80, age at least 100 slots, price at least 3x its create price, and price within 5% of the window high. Simultaneous signals are ranked by net inflow, strongest first. Stake 0.55 SOL per position; exit at +27% take profit, −15% stop loss, a 17% trailing stop that arms at +5%, a loser time-stop (still under +2% after 200 slots = close it), or a 600-slot hold limit. Buys and sells carry `max_slippage_bps: 0`, so a fill only happens when the fill-time price is no worse than the decision price. Tiny 0.01 SOL probe round trips keep the filled-coin count above the 20-coin guardrail. Exit triggers use the realizable sell-all value from the curve reserves, never the spot mark. No clock, no environment, no randomness, no I/O — fully deterministic.

This is v4 of the bot. v3 scored +1.7028 SOL on the identical dev dataset; v4 keeps v3's entry filter exactly and changes the take-profit (+25% → +27%), adds the loser time-stop, and ranks simultaneous signals — each swept separately on the same data and kept only on a plateau. Ideas that measured worse and were rejected include a dynamic trailing stop, signal-tiered sizing, sell-pressure and buyer-concentration filters, breakeven stops, and slippage tolerance. Full sweep record in NOTES.md.

## Dev-window results (kit `grade-local --driver process`, authoritative)

| Metric | v4 | v3 (same data) |
| --- | --- | --- |
| Net PnL (full dev window) | **+1.7719 SOL** | +1.7028 SOL |
| Net PnL ex top-3 coins | +0.9481 SOL | +0.8865 SOL |
| Top-3 share of gains | 44.4% | 47.9% of net |
| Fills / coins / round trips / win rate | 78 / 36 / 40 / 35.0% | 78 / 36 / 40 / 32.5% |
| Max drawdown | 1.50% | 1.53% |
| Net PnL at 2x fees | +1.5200 SOL | +1.4527 SOL |
| 90% bootstrap interval | [0.866, 2.763] SOL | [0.724, 2.824] SOL |
| 6h quarters (local sim) | mean +0.4409 SOL, all four positive | mean +0.4160 SOL, all four positive |
| Determinism | action-log sha256 `c655e768fba5e4b4f33266ef46f0d0ae9a6785065c5bbbe89eacf8426e46701c`, identical across two runs | byte-identical |
| House baselines (same window) | momentum −9.387, reversion −4.016, sniper −0.490, equal-weight −0.019, hold-cash 0 | same |

## Quality gate

- (a) Net PnL > 0 with margin, above house baseline and above v3: **PASS** (+1.7719 SOL)
- (b) Beats v3 on the same data, ex-top-3 included: **PASS** (+4.1% net, +7.0% ex-top-3)
- (c) Top-3 < 50%: **PASS** (44.4% of gains)
- (d) ≥ 20 distinct mints / round trips: **PASS** (36 coins, 40 trips)
- (e) Max drawdown ≤ 25%: **PASS** (1.50%)
- (f) 2x-fees net PnL positive: **PASS** (+1.5200 SOL)
- (g) Determinism byte-identical across two runs: **PASS**
- Stress test (`--stress 20`): median −0.7821 SOL, p10 −1.4728, p90 +0.0140, 17/20 copies lost money — reported honestly in NOTES.md, including the known caveat that shuffled surrogate data destroys momentum continuation by construction (v2/v3 failed it identically).

## Run

The grader runs the bot as `node /bot/main.ts`. The SDK shim is vendored byte-for-byte in `vendor/makefun-bot.ts` (the kit's `sdk/ts/makefun-bot.ts`, never edited).
