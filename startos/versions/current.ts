import { VersionInfo } from '@start9labs/start-sdk'

const notes = `LIJOX Adapter, adapter release v0.163.7 (pinned by commit, hash-checked at build), with the offers helper v0.4.2 inside (pinned and hash-checked the same way). Installs over 0.163.7:0, 0.163.6:0, 0.163.5:0, 0.163.4:0, 0.163.2:0, 0.163.0:0, 0.160.0:0, 0.152.2:1, 0.152.2:0, 0.152.1:0, 0.152.0:0, 0.146.1:0, 0.146.0:0 and 0.119.0:0; settings, data and macaroons stay. It needs no new permission from LND: the adapter's macaroon is not baked again.

- INSTALL THIS VERSION NOW, OVER EVERY OLDER VERSION, 0.163.6:0 INCLUDED. If your server runs 0.163.7:0 you have the same adapter already: 0.163.7:1 changes the release notes and nothing your server does.
- THIS VERSION OPENS NO CHANNEL FOR A PAYMENT (adapter 0.163.7). A payment that needs a new channel is sent back to its payer. A wallet that has a channel with your server is served as it was: it sends and receives over its channel. A wallet that has no channel with your server gets none from this version, and a wallet that asks what it can receive is told what its channels can take. There is no setting for this and nothing for you to set. A later version opens channels again.
- DIRECT DELIVERY STAYS OFF (since adapter 0.163.6). A payment held for a wallet that was away is handed back to LND when the wallet is back, and LND passes the payer's own payment on over the wallet's channel. There is no setting for it in this package: it stays off until a later version turns it on. A payment held for a long time may be refused by the wallet when LND passes it on; it then goes back to the payer.
- PUSH KEY IS OFF IN THIS VERSION, AS SINCE 0.163.4:0. Your server makes no new Push Key, pays out no claim of one and pays no Push Key out through another provider. A Push Key that is locked on your server goes back to its sender when its time ends or when the sender cancels it. There is no setting for it in this package: it stays off until a later version turns it on.
- NOT SEEN by the makers: an install of this version on a StartOS server. Adapter 0.163.7 was run against stand-ins for LND, with a counted clock.`

export const current = VersionInfo.of({
  version: '0.163.7:1',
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
