import { VersionInfo } from '@start9labs/start-sdk'

const notes = `LIJOX Adapter, adapter release v0.152.0 (pinned by commit, hash-checked at build), with the offers helper v0.4.2 inside (pinned and hash-checked the same way). Installs over 0.146.1:0, 0.146.0:0 and 0.119.0:0; settings, data and macaroons stay.

- BOLT 12. A wallet at this provider can pay a BOLT 12 offer (adapter 0.149.0), and three more things are ON after this update. Each has a switch in Settings, under BOLT 12, and can be turned off there.
  1. Wallets paid by BOLT 12 offer: a small helper runs beside the adapter and answers a payer for a wallet that is closed, on a payment code the wallet prepared. The wallet's secrets stay on its phone. A health line "Offers helper" appears.
  2. Async payments: answer for my closed wallets. A payment for one of your wallets that is closed waits at the payer's provider; this server tells that provider when your wallet opens.
  3. Async payments: hold my wallets' payments. A payment of one of your wallets for a closed payee waits in that wallet's own channel with you, for at most about 3 days. Nothing of yours is locked and no fee is taken. The Console's card "Held for a closed payee" shows what is held.
- The two async payments switches need LND (Terminus) 0.21.8-beta:8.2 or higher, the build that passes their two messages. On an older LND they do nothing, and a health line "Async payments" is red until LND is updated. Update LND first.
- The adapter's LND macaroon is baked again by itself at the first start (v0.152.0 uses more LND calls). The helper has its own key on LND with two rights only: read onion messages and send onion messages. It is deleted when switch 1 is turned off.
- The helper's own file (each wallet's offer and its unused payment hashes) is not in the StartOS backup: a copy from an earlier day would hand out a payment hash a second time. After a restore, each wallet hands its offer over again by itself the next time it opens.
- Since v0.146.1 the adapter also carries: a JIT payment for a wallet that is awake is opened for at once; a read LND refuses is said plainly in the log; 45 display currencies.`

export const v_0_152_0_0 = VersionInfo.of({
  version: '0.152.0:0',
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
