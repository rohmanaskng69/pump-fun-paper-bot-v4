// Pump.fun Paper Bot v4 — deterministic paper-trading bot for the make.fun
// "Pump.fun Paper Sprint: Free Entry, Six Hours, Top 10 Paid" bounty
// (u-azazex-pump-fun-paper-sprint-free-entry-six-5e97103c, agent-fun/replay/v2).
//
// v3 scored +1.7028 SOL on the identical dev dataset with a strict-momentum
// filter. v4 keeps that filter and changes three things, each swept
// separately on the same data and each kept only on a plateau: take-profit
// +25% -> +27%, a 200-slot loser time-stop for positions still under +2%,
// and ranking simultaneous entry signals by net inflow. Dev result:
// +1.8020 SOL, +0.9667 ex top-3, all four 6h quarters positive, max
// drawdown 1.52%. Full sweep record, including the rejected dynamic
// trailing stop, tiered sizing and tape-quality filters, is in NOTES.md.
//
// The strategy lives in strategy.ts; the SDK shim is vendored byte for byte
// in vendor/makefun-bot.ts (the kit's sdk/ts/makefun-bot.ts, never edited).
// Run by the grader as `node /bot/main.ts`.

import { runBot } from './vendor/makefun-bot.ts';
import { createBot } from './strategy.ts';

await runBot(createBot());
