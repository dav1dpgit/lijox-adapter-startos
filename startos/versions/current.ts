import { VersionInfo } from '@start9labs/start-sdk'

const notes = `LIJOX Adapter, adapter release v0.163.7 (pinned by commit, hash-checked at build), with the offers helper v0.4.2 inside (pinned and hash-checked the same way). Installs over 0.163.6:0, 0.163.5:0, 0.163.4:0, 0.163.2:0, 0.163.0:0, 0.160.0:0, 0.152.2:1, 0.152.2:0, 0.152.1:0, 0.152.0:0, 0.146.1:0, 0.146.0:0 and 0.119.0:0; settings, data and macaroons stay. It needs no new permission from LND: the adapter's macaroon is not baked again.

- INSTALL THIS VERSION NOW, OVER EVERY OLDER VERSION, 0.163.6:0 INCLUDED.
- THIS VERSION OPENS NO CHANNEL FOR A PAYMENT (adapter 0.163.7). A payment that needs a new channel is sent back to its payer. A wallet that has a channel with your server is served as it was: it sends and receives over its channel. A wallet that has no channel with your server gets none from this version, and a wallet that asks what it can receive is told what its channels can take. There is no setting for this and nothing for you to set. A later version opens channels again.
- ALSO IN ADAPTER 0.163.7: your server gives LND one answer for each payment part, on the connection on which LND offered that part; an answer for a part LND has not offered waits for that offer. A payment held for a wallet that was away ends inside the blocks it has, and is handed back to LND when the wallet is back.
- DIRECT DELIVERY STAYS OFF (since adapter 0.163.6; from 0.163.7 the adapter follows no setting for it). A payment held for a wallet that was away is handed back to LND when the wallet is back, and LND passes the payer's own payment on over the wallet's channel. A payment in several parts always went this way. Your server does not pay such a wallet directly any more. There is no setting for it in this package: it stays off until a later version turns it on. A payment held for a long time may be refused by the wallet when LND passes it on; it then goes back to the payer.
- WHAT ADAPTER 0.163.5 BROUGHT: where your server holds a payer's payment while a payment of its own to the wallet is under way — a first payment that opens a channel, a payment replayed to a wallet that was away — it asks LND for the block height at every check and looks its own payment up by its hash, on every page of LND's payment list. A held payment that states a block limit is sent back three blocks below that limit and by nothing else. Nothing to set.
- IT CARRIES THE TWO REPAIRS OF 0.163.2:0 (adapter 0.163.1 and 0.163.2). First: a Push Key could be cancelled by its sender while the same key was being paid out by your server — your server paid, and the payment it should have collected went back to the sender. This was used against another provider on 2026-12-31. With it, a Lightning address of a wallet set to Payment holding "Off" that was open was paid while the payer's payment was sent back. Second: where your server holds a payer's payment and pays the wallet itself — a first payment that opens a channel, a payment replayed to a wallet that was away — a wallet that answered very late could be paid while the payer had its sats back. Every version before 0.163.2:0 has both.
- PUSH KEY IS OFF IN THIS VERSION, AS IN 0.163.4:0 (adapter 0.163.3 and 0.163.4). Your server makes no new Push Key, pays out no claim of one and pays no Push Key out through another provider. Everything else your provider does works as before: channels, payments, Lightning addresses, holds, merges, BOLT 12. There is no setting for it in this package: it stays off until a later version turns it on.
- WHAT IS UNDER WAY RUNS TO ITS END: a Push Key that is locked on your server goes back to its sender when its time ends or when the sender cancels it. It can no longer be claimed.
- TO SEE WHETHER THE FIRST OF THE TWO WAS USED ON YOUR SERVER: read the adapter's Logs. A line with the words OUTER SETTLE FAILED is a payment your server made and could not collect.
- Nothing else changes: the settings, the fees and the other parts of the adapter are those of 0.163.6:0.
- NOT SEEN by the makers: an install of this version on a StartOS server. Adapter 0.163.7 was run against stand-ins for LND, with a counted clock.`

export const current = VersionInfo.of({
  version: '0.163.7:0',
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
