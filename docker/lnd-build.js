// LIJOX Adapter for StartOS — which LND build is this? Read from LND's own version line.
//
// LND (Terminus) stamps its build into the version line (lncli getinfo → "version"):
//   "0.21.8-beta commit=v0.21.8-beta"              Start9's stock build                     → 0 patches
//   "0.21.8-beta commit=v0.21.8-beta-terminus"     LND (Terminus), the first patch alone    → 1
//   "0.21.8-beta commit=v0.21.8-beta-terminus-2"   LND (Terminus) from 0.21.8-beta:8.2 on   → 2
//   "0.21.8-beta commit=v0.21.8-beta-terminus-3"   LND (Terminus) from 0.21.8-beta:10.3 on  → 3
// The number after "-terminus-" is the count of patches. The second patch hands the two async payments onion
// messages ("a payment is waiting", "send it now") to the programs that listen for onion messages; without it LND
// refuses them, and a payment held for a closed payee would wait its whole time and come back. The third patch
// (0.152.2:1 reads it) sends a held payment on when it is let go while the paying wallet is closed; without it LND
// fails such a payment back to the payer, so the hold stays off on an LND with fewer than 3 patches.
//
//   patchesOf(version)  → 0, 1, 2, …
//   asyncOk(version)    → true when the build has the second patch
//   holdOk(version)     → true when the build has the third patch
//
// As a program:
//   node lnd-build.js async <lnd-build.json>   prints LND's version line as the prepare step wrote it; exit 0 when
//                                              that build has the second patch, exit 2 when not or when unknown
//   node lnd-build.js hold <lnd-build.json>    the same for the third patch
//   node lnd-build.js selftest                 checks the reading against the lines above (run at image build)
'use strict'
const fs = require('fs')

function patchesOf(version) {
  const m = /-terminus(?:-(\d{1,3}))?(?![0-9A-Za-z_-])/.exec(String(version || ''))
  if (!m) return 0
  return m[1] === undefined ? 1 : Number(m[1])
}
const asyncOk = (version) => patchesOf(version) >= 2
const holdOk = (version) => patchesOf(version) >= 3

module.exports = { patchesOf, asyncOk, holdOk }

if (require.main === module) {
  const mode = process.argv[2]
  if (mode === 'selftest') {
    const rows = [
      ['0.21.8-beta commit=v0.21.8-beta', 0],
      ['0.21.8-beta commit=v0.21.8-beta-terminus', 1],
      ['0.21.8-beta commit=v0.21.8-beta-terminus-2', 2],
      ['0.21.8-beta commit=v0.21.8-beta-terminus-3', 3],
      ['0.21.9-beta commit=v0.21.9-beta-terminus-3', 3],
      ['0.22.0-beta commit=v0.22.0-beta-terminus-4', 4],
      ['0.22.0-beta commit=v0.22.0-beta-terminus-2 extra', 2],
      ['0.21.8-beta commit=v0.21.8-beta-terminusx', 0],
      ['0.21.8-beta commit=v0.21.8-beta-terminus-2a', 0],
      ['', 0],
      [undefined, 0],
    ]
    for (const [line, want] of rows) {
      const got = patchesOf(line)
      if (got !== want) {
        console.error(`lnd-build selftest: ${JSON.stringify(line)} read as ${got}, expected ${want}`)
        process.exit(1)
      }
    }
    if (asyncOk(rows[1][0]) || !asyncOk(rows[2][0])) process.exit(1)
    // the hold: not on the build with two patches, on the build with three and on a later one
    if (holdOk(rows[0][0]) || holdOk(rows[1][0]) || holdOk(rows[2][0]) || !holdOk(rows[3][0]) || !holdOk(rows[5][0])) {
      console.error('lnd-build selftest: holdOk does not read the builds as expected')
      process.exit(1)
    }
    console.log('lnd-build selftest: ' + rows.length + ' lines read as expected')
    process.exit(0)
  }
  if (mode === 'async' || mode === 'hold') {
    let version = ''
    try { version = String(JSON.parse(fs.readFileSync(process.argv[3], 'utf8')).version || '') } catch (_) {}
    console.log(version || 'unknown')
    process.exit((mode === 'hold' ? holdOk(version) : asyncOk(version)) ? 0 : 2)
  }
  console.error('usage: lnd-build.js async <lnd-build.json> | hold <lnd-build.json> | selftest')
  process.exit(1)
}
