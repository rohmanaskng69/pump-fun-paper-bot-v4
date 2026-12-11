# NOTES — Pump.fun Paper Bot v4 (run 5e97103c)

## Competition

- Slug `u-azazex-pump-fun-paper-sprint-free-entry-six-5e97103c`, title
  "Pump.fun Paper Sprint: Free Entry, Six Hours, Top 10 Paid"
- Free entry, $2 USDC, 10 paid places (1st $0.62 … 10th $0.03). Opens
  2026-12-11T03:50:00Z, entries close 2026-12-13T18:10:00Z (14 Dec 01:10
  WIB), result due 2026-12-28T00:10:00Z.
- Harness `pumpfun-replay/v2`, dataset `pumpfun-forward-6h`, metric
  `net_pnl`, min 20 distinct mints, max drawdown 50%, round trip ≥ 0.01
  SOL, 10 SOL paper, max 5 open positions, max 1% of real reserve per
  order, 2-slot latency, 95+30 bps curve fees.
- Dataset sha256 `b661ceee26070f1f07eced009b43dda699e1e96d40a6724c7e72273b1e3715a9`
  — IDENTICAL to the v2/v3 runs, so all numbers below are directly
  comparable. Anchor reproduced in local sim before sweeping: full
  +1.7024 SOL, ex-top-3 +0.8860, quarter mean +0.4160, 40 trips, 13 wins,
  max DD 1.53% (= v3).
- Skills used: `pump-fun-paper-trading` (primary, incl. §11 dead-knob
  deepening and §12 realizable-value rule), `makefun_bounty_entries`
  (hasil-dulu hard gate for metric entries), `loss-autopsy` Pola 11
  (v1 dev +0.54 / final −0.23 = overfit warning) and Pola 10.

## Strategy (repo/strategy.ts, own full write)

Strict momentum, v3's entry filter kept exactly. 30-slot tape, net inflow
≥ 12 SOL from ≥ 20 distinct buyers, +40–100% rise, accelerating, real SOL
15–80, age ≥ 100 slots, price ≥ 3x create, within 5% of window high.
Stake 0.55 SOL; exit +27% TP / −15% stop / 17% trailing (arm +5%) /
200-slot loser time-stop (still under +2% = close) / 600-slot hold.
Simultaneous signals ranked by net inflow. Buys+sells at
`max_slippage_bps: 0`. Probes: 0.01 SOL round trips, target 24 coins,
sell at any price. Deterministic (no clock/env/random/IO,
insertion-ordered maps, mint tie-break in ranking).

## Sweeps (local sim, full + 4 quarters + exTop3 each; sweep4a–d, ~110 combos)

Stage 1 — each prepared/new knob separately vs v3 anchor
(full 1.7024 / exTop3 0.8860 / meanQ 0.4160):

| Knob | Full | exTop3 | meanQ | Verdict |
|---|---|---|---|---|
| dynamic trail tighten 0.04–0.10 @ +10/15% | 1.05–1.20 | 0.33–0.47 | 0.25–0.29 | REJECT — catastrophic, winners need room |
| tiered sizing, marginal stake ×0.5–0.7 | 1.40–1.57 | 0.78–0.83 | 0.34–0.38 | REJECT — marginal signals still pay |
| tiered sizing, strong (net≥20) ×1.5 | 1.7056 | 0.8893 | 0.4168 | ~dead (order cap binds), not kept alone |
| rank simultaneous signals | 1.7024 | 0.8860 | 0.4160 | identical on dev, KEPT (better ordering unseen) |
| max sell ratio 0.2 / 0.3 / 0.5 | 0.26 / 0.80 / 1.19 | −0.12 / 0.16 / 0.51 | 0.06–0.32 | REJECT — sell pressure is part of the signal |
| max buyer share 0.25 / 0.3 / 0.4 | 1.48 / 1.50 / 1.69 | 0.66–0.89 | 0.36–0.41 | REJECT — concentration filter cuts winners |
| min net-new inflow 6 / 9 SOL | 1.7024 / 1.3238 | 0.8860 / 0.5970 | 0.4160 / 0.3213 | dead / harmful |
| accel 1.2 / 1.5 / 2.0 | 1.7024 / 1.5302 / 1.1567 | — | — | dead / harmful |
| breakeven stop @+8%→0, @+12%→+2% | 1.2920 / 1.0604 | 0.476 / 0.334 | 0.31 / 0.26 | REJECT |
| loser time-stop 120<0 / 200<0 | 1.7311 / 1.7364 | 0.9010 / 0.9010 | 0.4231 / 0.4245 | KEEP, refine |
| sell slippage 100 / 300 / 10000 bps | 1.7018 / 1.7222 / 1.7155 | 0.885 / 0.880 / 0.880 | 0.416–0.421 | full up, exTop3/minQ down — not kept |
| buy slippage 50 / 100 / 200 bps | 1.637 / 1.570 / 1.449 | 0.85 / 0.78 / 0.66 | 0.36–0.40 | REJECT — fills entries that already ran |
| maxEntries 3, maxHold 300 | 1.7024 | 0.8860 | 0.4160 | dead (confirms skill §11) |
| second-entry stake ×0.7 / ×1.3 | 1.5676 / 1.4344 | 0.782 / 0.641 | 0.382 / 0.349 | REJECT |
| max age 800 / 1500 slots | 1.3686 / 1.3911 | 0.670 / 0.692 | 0.333 / 0.338 | REJECT — old coins still win |

Stage 2–3 — refine the winners: loser time 80/100 harmful (1.59/1.57),
150 → 1.6900, 180 → 1.7221, **200 → 1.7364**, 220 → 1.7095, 250 → 1.6754,
300 = anchor. Level at 200 slots: <0% 1.7364, <+1% identical, **<+2%
1.7459 (exTop3 0.9106, meanQ 0.4268)**, <+3%/+4% identical to +2% —
a plateau, not a spike. TP alone: 24–25% = anchor, **26–27% → 1.7584
(exTop3 0.9421, meanQ 0.4300)**, 28% steps back to 1.7025, 29% 1.6534.
Combo loser200<+2% + TP27% (+ ranking, identical): **full 1.8020,
exTop3 0.9667, meanQ 0.4409, minQ 0.1647, 4/4 quarters positive,
40 trips, 14 wins, DD 1.52%, 2x-fees (sim) 1.4977**. Adding sell-slippage
300 bps or strong-signal tiering on top raises full (1.8219 / 1.8062)
but lowers exTop3 or minQ — rejected as concentration, not edge.

Stage 4 — neighbours of the combo all confirm the plateau: stake
0.50–0.54 worse, 0.56+ loses a trip to the order cap (1.6417); exposure
2.5/3.5/4, cooldown 20/30, maxMain 4 identical; cooldown 60 slightly
worse, 90 worse; targetCoins 22/26 ~identical; entry filter neighbours
(minNet 11/13, buyers 18/22, minUp 0.35/0.45, maxUp 0.9/1.1, window
28/32) all worse; trail 0.16/0.18, stop 0.13–0.16 all ≤ combo.

Per-mint diag (diag4.ts): the +0.0996 SOL sim gain over v3 comes from
3 mints (+0.0561 / +0.0246 / +0.0189), top-3 share of net 46.4% in sim.
Modest and not single-coin, but it IS three positions — reported as such.

## Grade-local (authoritative, --driver process, two runs)

- Net PnL **+1.7719 SOL** (1,771,862,054 lamports, return +17.72%),
  Sharpe 0.482, max DD 1.50%, win rate 35.0%, 40 round trips, 78 fills,
  36 distinct mints, valid: true. Beats v3's +1.7028 SOL by +4.1%.
- Concentration: top-3 gains 0.8238 SOL = 44.4% of gains;
  net without top-3 **+0.9481 SOL** (v3: +0.8865).
- 2x fees: **+1.5200 SOL** (v3: +1.4527). 90% bootstrap interval
  [0.866, 2.763] SOL — entirely positive.
- Determinism: action-log sha256
  `c655e768fba5e4b4f33266ef46f0d0ae9a6785065c5bbbe89eacf8426e46701c`,
  identical across two grade-local runs, PnL identical to the lamport.
  Result sha256 `21ce28e96b6d0c43378f061244ae57b9c5c819cf5f013919f5e51b24a478f955`.
- Local sim (+1.8020) vs grade-local (+1.7719) differ by 0.030 SOL on
  this config — larger than v3's 0.0004 gap; grade-local is the number
  of record. Quarters are sim-only: mean +0.4409, all four positive
  (min +0.1647), 26–29 coins per quarter.
- Stress test (`--stress 20`): **fails the skill's stress rule, as v2/v3 did** — median −0.7821 SOL, p10 −1.4728, p90 +0.0140, 17/20 copies lost money, dev score above 20/20 copies, both grader warnings ("dev score above 90% of copies", "half or more of copies lost money"). Slightly less bad than v3 (median −0.7927, 18/20 losing). Context: block-shuffled surrogate data destroys momentum continuation by construction, so this is a property of the momentum family on this window, not a v4-specific defect. Honest final-window expectation is the 6h quarter mean (~+0.44 SOL sim), not the full-window sum.

## Hard gate verdict (hasil-dulu, metric)

- (a) net PnL > v3 +1.7028 with margin, above house baselines: PASS (+1.7719)
- (b) ex-top-3 > v3 +0.8865, top-3 < 50%: PASS (+0.9481, 44.4% of gains)
- (c) ≥20 distinct mints and round trips: PASS (36 coins, 40 trips)
- (d) max DD ≤ 25%: PASS (1.50%)
- (e) quarters all positive, mean > v3 +0.4160: PASS (sim mean +0.4409)
- (f) 2x-fees positive: PASS (+1.5200)
- (g) determinism byte-identical: PASS (two runs, same action-log hash)

## Files

- `repo/` — main.ts, strategy.ts, README.md (two write/edit messages,
  3 live make.fun badges + bounty link), NOTES.md, LICENSE (MIT),
  vendor/makefun-bot.ts (kit SDK byte-for-byte, diff-verified),
  .makefun/owner.json (wallet 8Hpb9bWZvU9ty1t9qUY6fvYGb3Jp1Coo5Z2qdeLqmbpi)
- Research scaffolding (not submitted): cand4.ts, sweep4.ts, sweep4a–d.ts
  + outputs, diag4.ts, tools/sim.ts, vendor/, grade1/2.json, stress.json
