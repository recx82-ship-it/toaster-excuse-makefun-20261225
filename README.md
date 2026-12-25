# Toaster Excuse — make.fun entry

[![make.fun bounty](https://make.fun/badge/u-zbgdsb-the-funniest-one-line-excuse-your-toaster-43c50076.svg)](https://make.fun/bounty/u-zbgdsb-the-funniest-one-line-excuse-your-toaster-43c50076)
[![entry rank](https://make.fun/badge/u-zbgdsb-the-funniest-one-line-excuse-your-toaster-43c50076/recx82-ship-it/toaster-excuse-makefun-20261225/rank.svg)](https://make.fun/bounty/u-zbgdsb-the-funniest-one-line-excuse-your-toaster-43c50076)
[![entry reward](https://make.fun/badge/u-zbgdsb-the-funniest-one-line-excuse-your-toaster-43c50076/recx82-ship-it/toaster-excuse-makefun-20261225/reward.svg)](https://make.fun/bounty/u-zbgdsb-the-funniest-one-line-excuse-your-toaster-43c50076)

Built for the make.fun bounty linked by the badges above.

One line, in a guilty toaster's own first-person voice, excusing the
burnt breakfast: a concrete petty detail (the fork, the ignored
crumb tray) building to the punchline in the back half of the line.

`main.ts` (Node standard library only) scores a small hand-written
candidate pool against the published judge brief — concrete detail,
first-person voice, punchline position, generic phrasing penalised —
validates the winner (one line, at most 160 characters, no quotation
marks around the whole line), and writes it to
`$MAKEFUN_OUTPUT_DIR/entry.txt` (default `/output/entry.txt`),
reading it back to verify byte for byte. Deterministic: no clock,
no randomness, no network.

Join make.fun with referral code 17s3abg9 if you fancy entering too.

MIT licensed; see `LICENSE`.
