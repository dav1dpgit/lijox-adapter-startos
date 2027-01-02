import { VersionInfo } from '@start9labs/start-sdk'

const notes = `LIJOX Adapter, adapter release v0.163.6 (pinned by commit, hash-checked at build), with the offers helper v0.4.2 inside (pinned and hash-checked the same way). Installs over 0.163.5:0, 0.163.4:0, 0.163.2:0, 0.163.0:0, 0.160.0:0, 0.152.2:1, 0.152.2:0, 0.152.1:0, 0.152.0:0, 0.146.1:0, 0.146.0:0 and 0.119.0:0; settings, data and macaroons stay. It needs no new permission from LND: the adapter's macaroon is not baked again.

- INSTALL THIS VERSION OVER EVERY OLDER VERSION, 0.163.5:0 INCLUDED.
- DIRECT DELIVERY IS OFF IN THIS VERSION (adapter 0.163.6). A payment held for a wallet that was away is handed back to LND when the wallet is back, and LND passes the payer's own payment on over the wallet's channel. A payment in several parts always went this way. Your server does not pay such a wallet directly any more. There is no setting for it in this package: it stays off until a later version turns it on. A payment held for a long time may be refused by the wallet when LND passes it on; it then goes back to the payer.
- PUSH KEY IS OFF IN THIS VERSION, AS IN 0.163.4:0 (adapter 0.163.3 and 0.163.4). Your server makes no new Push Key, pays out no claim of one and pays no Push Key out through another provider. Everything else your provider does works as before: channels, payments, Lightning addresses, holds, merges, BOLT 12. There is no setting for it in this package: it stays off until a later version turns it on.
- WHAT IS UNDER WAY RUNS TO ITS END: a Push Key that is locked on your server goes back to its sender when its time ends or when the sender cancels it. It can no longer be claimed.
- Nothing else changes: the settings, the fees and the other parts of the adapter are those of 0.163.5:0.
- NOT SEEN by the makers: an install of this version on a StartOS server. Adapter 0.163.6 was run against stand-ins for LND, with a counted clock.`

export const v_0_163_6_0 = VersionInfo.of({
  version: '0.163.6:0',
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
