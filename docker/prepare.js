// LIJOX Adapter for StartOS — the prepare step (a oneshot before the adapter starts, every start).
//
// 1. Waits for LND's REST port.
// 2. Keeps the adapter's own least-privilege macaroon: baked once from LND's admin macaroon with the adapter's
//    recipe (bake-permissions-nodelegate.json) under a root key id of its own, plus a close-only macaroon for lncli
//    under the same id. It bakes again when the recipe changes (a new adapter release that needs a new permission)
//    or when the stored macaroon stops working (LND restored, key revoked), then deletes the old root key id so the
//    old macaroons stop working. Nothing to do by hand on any operator's box.
// 3. Writes the node identity (public key, public peer address) the adapter registers with.
// 4. (0.152.0:0) Writes which LND build this is, from LND's own version line (lnd-build.json; lnd-build.js reads
//    it): the adapter's and the helper's start scripts keep async payments off on an LND without the second patch,
//    and (0.152.2:1) the adapter's start script keeps the hold off on an LND without the third.
// 5. (0.152.0:0) Keeps the offers helper's key, only while the operator has turned the helper on (OFFERS=1): two
//    rights and no other — read onion messages, send onion messages — under a root key id of its own. Turned off:
//    that root key id is deleted at LND and the key's file removed. A failure here is said in the log and never
//    stops the adapter.
// Secrets go to files under KEYS_DIR (mode 0600), never to the log.
//
// env: LND_REST host:port · REST_CA path (empty = no certificate check) · ADMIN_MACAROON path · RECIPE path ·
//      KEYS_DIR path · PEER_ADDRESS_OVERRIDE host:port (optional) · OFFERS 1 = the offers helper is turned on
'use strict'
const fs = require('fs')
const path = require('path')
const https = require('https')
const crypto = require('crypto')
const { patchesOf } = require('./lnd-build.js')

const env = process.env
const [restHost, restPort] = splitHostPort(env.LND_REST || '')
const KEYS = env.KEYS_DIR || '/data/lnd-keys'
const CLOSE_PERMISSIONS = [{ entity: 'uri', action: '/lnrpc.Lightning/CloseChannel' }]
// the offers helper's two rights on LND (DP, 2026-12-08: "Approved" — read onion messages and send onion messages only)
const OFFERS_PERMISSIONS = [
  { entity: 'uri', action: '/lnrpc.Lightning/SubscribeOnionMessages' },
  { entity: 'uri', action: '/lnrpc.Lightning/SendOnionMessage' },
]
const ca = env.REST_CA ? fs.readFileSync(env.REST_CA) : null

function splitHostPort(s) {
  const i = s.lastIndexOf(':')
  return i > 0 ? [s.slice(0, i).replace(/^\[|\]$/g, ''), Number(s.slice(i + 1))] : ['', 0]
}
const log = (m) => console.log('[prepare] ' + m)

function rest(method, p, macaroonHex, body) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null
    const req = https.request(
      Object.assign(
        {
          host: restHost,
          port: restPort,
          path: p,
          method,
          headers: Object.assign(
            { 'Grpc-Metadata-macaroon': macaroonHex, 'Content-Type': 'application/json' },
            payload ? { 'Content-Length': Buffer.byteLength(payload) } : {},
          ),
          timeout: 15000,
        },
        ca ? { ca, rejectUnauthorized: true } : { rejectUnauthorized: false },
      ),
      (res) => {
        let data = ''
        res.on('data', (c) => (data += c))
        res.on('end', () => {
          let json = null
          try { json = JSON.parse(data) } catch (_) {}
          resolve({ status: res.statusCode, json, text: data })
        })
        res.on('error', reject)
      },
    )
    req.on('timeout', () => req.destroy(new Error('LND REST did not answer within 15 s')))
    req.on('error', reject)
    if (payload) req.write(payload)
    req.end()
  })
}

function writeSecret(name, data) {
  const file = path.join(KEYS, name)
  const tmp = file + '.tmp'
  fs.writeFileSync(tmp, data, { mode: 0o600 })
  fs.renameSync(tmp, file)
}
function readJson(name) {
  try { return JSON.parse(fs.readFileSync(path.join(KEYS, name), 'utf8')) } catch (_) { return null }
}
function removeFile(name) {
  try { fs.unlinkSync(path.join(KEYS, name)) } catch (_) {}
}

// 5. The offers helper's key. Baked at every start while the helper is on: a new macaroon under the SAME root key id
// (one id per install, kept in offers-state.json), so nothing piles up at LND and an LND that was restored gets the
// key again by itself. The id is never the adapter's own: deleting one must not end the other.
async function offersKey(admin) {
  const on = env.OFFERS === '1'
  const st = readJson('offers-state.json')
  if (!on) {
    if (st && st.root_key_id) {
      removeFile('offers.hex')
      const d = await rest('DELETE', '/v1/macaroon/' + encodeURIComponent(st.root_key_id), admin)
      if (d.status === 200) {
        removeFile('offers-state.json')
        log(`the offers helper is turned off — its key on LND is deleted (root key id ${st.root_key_id})`)
      } else {
        log(`the offers helper is turned off — its key could not be deleted at LND (HTTP ${d.status}); tried again at the next start`)
      }
    }
    return
  }
  const adapterId = String((readJson('state.json') || {}).root_key_id || '')
  let id = st && st.root_key_id ? String(st.root_key_id) : ''
  while (!id || id === adapterId) id = String(crypto.randomInt(1000000, 2000000000))
  const r = await rest('POST', '/v1/macaroon', admin, { permissions: OFFERS_PERMISSIONS, root_key_id: id })
  if (r.status !== 200 || !r.json || !/^[0-9a-f]{100,}$/.test(String(r.json.macaroon || ''))) {
    throw new Error(`baking it failed: HTTP ${r.status} ${r.text.slice(0, 200)}`)
  }
  writeSecret('offers.hex', r.json.macaroon)
  writeSecret('offers-state.json', JSON.stringify({ root_key_id: id, permissions: OFFERS_PERMISSIONS.length, baked_at: new Date().toISOString() }))
  log(`the offers helper's key is baked: 2 permissions (read onion messages, send onion messages), root key id ${id}`)
}

async function main() {
  if (!restHost || !restPort) throw new Error('LND_REST is not set (LND is not reachable on the internal network yet)')
  fs.mkdirSync(KEYS, { recursive: true, mode: 0o700 })
  const admin = fs.readFileSync(env.ADMIN_MACAROON).toString('hex')
  const recipe = JSON.parse(fs.readFileSync(env.RECIPE, 'utf8'))
  const permissions = recipe.permissions
  if (!Array.isArray(permissions) || !permissions.length) throw new Error('the adapter recipe has no permissions: ' + env.RECIPE)
  const recipeSha = crypto.createHash('sha256').update(JSON.stringify({ permissions, close: CLOSE_PERMISSIONS })).digest('hex')

  // 1. LND's REST port, with patience (LND starting, wallet being unlocked)
  let info = null
  for (let i = 1; i <= 60; i++) {
    try {
      const r = await rest('GET', '/v1/getinfo', admin)
      if (r.status === 200 && r.json && r.json.identity_pubkey) { info = r.json; break }
      log(`LND REST answered ${r.status} — waiting (${i}/60)`)
    } catch (e) {
      if (/certificate|self[- ]signed|unable to verify/i.test(e.message) && ca) {
        throw new Error(`LND REST's certificate did not pass the check against ${env.REST_CA}: ${e.message}. ` +
          `Turn off "Check LND REST certificate" in Settings → Advanced if StartOS's certificate cannot pass (see the README).`)
      }
      log(`LND REST not reachable yet (${e.message}) — waiting (${i}/60)`)
    }
    await new Promise((r) => setTimeout(r, 5000))
  }
  if (!info) throw new Error('LND REST did not answer in 5 minutes')

  // 2. the adapter's macaroons
  const state = readJson('state.json')
  let keep = false
  if (state && state.recipe_sha256 === recipeSha && fs.existsSync(path.join(KEYS, 'adapter.hex')) && fs.existsSync(path.join(KEYS, 'close.macaroon'))) {
    const mine = fs.readFileSync(path.join(KEYS, 'adapter.hex'), 'utf8').trim()
    const r = await rest('GET', '/v1/getinfo', mine)
    keep = r.status === 200
    if (!keep) log(`the stored adapter macaroon is refused by LND (${r.status}) — baking a new one`)
  } else if (state) {
    log('the adapter recipe changed — baking a new macaroon')
  } else {
    log('first start — baking the adapter macaroon')
  }
  if (!keep) {
    const rootKeyId = String(crypto.randomInt(1000000, 2000000000))
    const a = await rest('POST', '/v1/macaroon', admin, { permissions, root_key_id: rootKeyId })
    if (a.status !== 200 || !a.json || !a.json.macaroon) throw new Error(`baking the adapter macaroon failed: HTTP ${a.status} ${a.text.slice(0, 200)}`)
    const c = await rest('POST', '/v1/macaroon', admin, { permissions: CLOSE_PERMISSIONS, root_key_id: rootKeyId })
    if (c.status !== 200 || !c.json || !c.json.macaroon) throw new Error(`baking the close macaroon failed: HTTP ${c.status} ${c.text.slice(0, 200)}`)
    writeSecret('adapter.hex', a.json.macaroon)
    writeSecret('close.macaroon', Buffer.from(c.json.macaroon, 'hex'))
    writeSecret('state.json', JSON.stringify({ root_key_id: rootKeyId, recipe_sha256: recipeSha, permissions: permissions.length, baked_at: new Date().toISOString() }))
    log(`baked: ${permissions.length} permissions for the adapter, CloseChannel for lncli (root key id ${rootKeyId})`)
    if (state && state.root_key_id && state.root_key_id !== rootKeyId) {
      const d = await rest('DELETE', '/v1/macaroon/' + encodeURIComponent(state.root_key_id), admin)
      log(d.status === 200 ? `the old root key id ${state.root_key_id} is deleted — its macaroons no longer work`
        : `could not delete the old root key id ${state.root_key_id} (HTTP ${d.status}); its macaroons still work until it is deleted`)
    }
  } else {
    log(`the adapter macaroon is current (root key id ${state.root_key_id})`)
  }

  // 3. the node identity
  const override = String(env.PEER_ADDRESS_OVERRIDE || '').trim()
  const uri = (Array.isArray(info.uris) && info.uris[0]) || ''
  const host = override || (uri.includes('@') ? uri.split('@')[1] : '')
  writeSecret('identity.json', JSON.stringify({ pubkey: info.identity_pubkey, host }))
  log(`node ${String(info.identity_pubkey).slice(0, 16)}… · public peer address ${host || '(none advertised)'}` +
    (override ? ' (from Settings)' : ''))

  // 4. which LND build this is
  const version = String(info.version || '')
  const patches = patchesOf(version)
  writeSecret('lnd-build.json', JSON.stringify({ version, patches, read_at: new Date().toISOString() }))
  log(`LND says: ${version || '(no version line)'} — ` +
    (patches === 0 ? 'Start9’s stock build, not LND (Terminus)'
      : patches === 1 ? 'LND (Terminus) with the first patch alone: async payments stay off on it'
        : patches === 2 ? 'LND (Terminus) with 2 patches: the hold for a closed payee stays off on it'
          : `LND (Terminus) with ${patches} patches`))

  // 5. the offers helper's key
  try {
    await offersKey(admin)
  } catch (e) {
    removeFile('offers.hex')
    log(`the offers helper's key: ${e.message} — the adapter starts; the helper does not`)
  }
}

main().catch((e) => {
  console.error('[prepare] ' + e.message)
  process.exit(1)
})
