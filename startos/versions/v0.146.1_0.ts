import { VersionInfo } from '@start9labs/start-sdk'

const notes = `LIJOX Adapter, adapter release v0.146.1 (pinned by commit, hash-checked at build). Installs over 0.146.0:0 and 0.119.0:0; settings, data and macaroons stay.

- One repair since v0.146.0: a wallet's name requests (register, display name, release) that come inside its Lightning connection are taken on the connection's key. Before, the adapter asked them for a signature and refused them, so a wallet that changed provider kept its name at the provider it left.
- Coming from 0.119.0:0: the adapter's LND macaroon is baked again by itself at the first start (v0.146 uses ten more LND calls), wallets that announce it get the held open (a JIT channel's funding transaction is published only once the wallet has claimed the payment), and a wallet's requests can come inside its Lightning connection to this node.
- No new settings; every new adapter setting keeps its default.`

export const v_0_146_1_0 = VersionInfo.of({
  version: '0.146.1:0',
  releaseNotes: {
    en_US: notes,
    es_ES: notes,
    de_DE: notes,
    pl_PL: notes,
    fr_FR: notes,
  },
  migrations: {
    up: async () => {},
    down: async () => {},
  },
})
