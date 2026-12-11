// LIJOX Adapter for StartOS — which LND build is this? Read from LND's own version line.
//
// LND (Terminus) stamps its build into the version line (lncli getinfo → "version"):
//   "0.21.8-beta commit=v0.21.8-beta"              Start9's stock build                     → 0 patches
//   "0.21.8-beta commit=v0.21.8-beta-terminus"     LND (Terminus), the first patch alone    → 1
//   "0.21.8-beta commit=v0.21.8-beta-terminus-2"   LND (Terminus) from 0.21.8-beta:8.2 on   → 2
// The number after "-terminus-" is the count of patches. The second patch hands the two async payments onion
// messages ("a payment is waiting", "send it now") to the programs that listen for onion messages; without it LND
// refuses them, and a payment held for a closed payee would wait its whole time and come back.
//
//   patchesOf(version)  → 0, 1, 2, …
//   asyncOk(version)    → true when the build has the second patch
//
// As a program:
//   node lnd-build.js async <lnd-build.json>   prints LND's version line as the prepare step wrote it; exit 0 when
//                                              that build has the second patch, exit 2 when not or when unknown
//   node lnd-build.js selftest                 checks the reading against the lines above (run at image build)
'use strict'
const fs = require('fs')

function patchesOf(version) {
  const m = /-terminus(?:-(\d{1,3}))?(?![0-9A-Za-z_-])/.exec(String(version || ''))
  if (!m) return 0
  return m[1] === undefined ? 1 : Number(m[1])
}
const asyncOk = (version) => patchesOf(version) >= 2

module.exports = { patchesOf, asyncOk }

if (require.main === module) {
  const mode = process.argv[2]
  if (mode === 'selftest') {
    const rows = [
      ['0.21.8-beta commit=v0.21.8-beta', 0],
      ['0.21.8-beta commit=v0.21.8-beta-terminus', 1],
      ['0.21.8-beta commit=v0.21.8-beta-terminus-2', 2],
      ['0.21.9-beta commit=v0.21.9-beta-terminus-3', 3],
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
    console.log('lnd-build selftest: ' + rows.length + ' lines read as expected')
    process.exit(0)
  }
  if (mode === 'async') {
    let version = ''
    try { version = String(JSON.parse(fs.readFileSync(process.argv[3], 'utf8')).version || '') } catch (_) {}
    console.log(version || 'unknown')
    process.exit(asyncOk(version) ? 0 : 2)
  }
  console.error('usage: lnd-build.js async <lnd-build.json> | selftest')
  process.exit(1)
}
