// LIJOX Adapter for StartOS — read a few facts from LND's REST port.
//
//   node lnd-facts.js facts    prints one JSON line: { alias, version, terminus, patches, onchain_confirmed_sat,
//                              onchain_total_sat } — the Settings form shows the alias as the default name and the
//                              on-chain balance beside the on-chain reserve; `patches` (lnd-build.js) tells it
//                              whether the two async payments switches may be turned on. Exit 1 when LND does not
//                              answer.
//   node lnd-facts.js health   the "LND (Terminus)" health check: exit 0 when LND's version line carries the
//                              "-terminus" stamp of LND (Terminus), exit 2 when it does not (Start9's stock build),
//                              exit 1 when LND does not answer. Prints LND's version line.
//   node lnd-facts.js async    the "Async payments" health check (0.152.0:0): exit 0 when LND's version line
//                              carries the stamp of the build with the second patch ("-terminus-2" or higher),
//                              exit 2 when it does not, exit 1 when LND does not answer. Prints LND's version line.
//   node lnd-facts.js hold     the "Held payments" health check (0.152.2:1): exit 0 when LND's version line carries
//                              the stamp of the build with the third patch ("-terminus-3" or higher), exit 2 when it
//                              does not, exit 1 when LND does not answer. Prints LND's version line.
//
// env: LND_REST host:port · REST_CA path (empty = no certificate check) · MACAROON path (a binary .macaroon, or a
//      file holding it as hex)
'use strict'
const fs = require('fs')
const https = require('https')
const { patchesOf } = require('./lnd-build.js')

const env = process.env
const mode = process.argv[2] || 'facts'

function splitHostPort(s) {
  const i = s.lastIndexOf(':')
  return i > 0 ? [s.slice(0, i).replace(/^\[|\]$/g, ''), Number(s.slice(i + 1))] : ['', 0]
}
const [host, port] = splitHostPort(env.LND_REST || '')
const ca = env.REST_CA ? fs.readFileSync(env.REST_CA) : null

function macaroonHex() {
  const raw = fs.readFileSync(env.MACAROON)
  const text = raw.toString('utf8').trim()
  return /^[0-9a-f]+$/i.test(text) ? text : raw.toString('hex')
}

function get(path, mac) {
  return new Promise((resolve, reject) => {
    const req = https.request(
      Object.assign(
        { host, port, path, method: 'GET', headers: { 'Grpc-Metadata-macaroon': mac }, timeout: 10000 },
        ca ? { ca, rejectUnauthorized: true } : { rejectUnauthorized: false },
      ),
      (res) => {
        let data = ''
        res.on('data', (c) => (data += c))
        res.on('end', () => {
          if (res.statusCode !== 200) return reject(new Error(`HTTP ${res.statusCode} on ${path}`))
          try { resolve(JSON.parse(data)) } catch (e) { reject(e) }
        })
      },
    )
    req.on('timeout', () => req.destroy(new Error('LND REST did not answer within 10 s')))
    req.on('error', reject)
    req.end()
  })
}

async function main() {
  if (!host || !port) throw new Error('LND_REST is not set')
  const mac = macaroonHex()
  const info = await get('/v1/getinfo', mac)
  const version = String(info.version || '')
  const patches = patchesOf(version)
  const terminus = patches >= 1
  if (mode === 'health') {
    console.log(version)
    process.exit(terminus ? 0 : 2)
  }
  if (mode === 'async') {
    console.log(version)
    process.exit(patches >= 2 ? 0 : 2)
  }
  if (mode === 'hold') {
    console.log(version)
    process.exit(patches >= 3 ? 0 : 2)
  }
  let bal = {}
  try { bal = await get('/v1/balance/blockchain', mac) } catch (_) {}
  console.log(JSON.stringify({
    alias: String(info.alias || ''),
    version,
    terminus,
    patches,
    onchain_confirmed_sat: bal.confirmed_balance === undefined ? null : Number(bal.confirmed_balance),
    onchain_total_sat: bal.total_balance === undefined ? null : Number(bal.total_balance),
  }))
}

main().catch((e) => {
  console.error('[lnd-facts] ' + e.message)
  process.exit(1)
})
