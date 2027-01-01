import { VersionInfo } from '@start9labs/start-sdk'

const notes = `LIJOX Adapter, adapter release v0.163.2 (pinned by commit, hash-checked at build), with the offers helper v0.4.2 inside (pinned and hash-checked the same way). Installs over 0.163.0:0, 0.160.0:0, 0.152.2:1, 0.152.2:0, 0.152.1:0, 0.152.0:0, 0.146.1:0, 0.146.0:0 and 0.119.0:0; settings, data and macaroons stay. It needs no new permission from LND: the adapter's macaroon is not baked again.

- INSTALL THIS VERSION NOW — IT CLOSES WAYS YOUR SERVER LOSES SATS (adapter 0.163.1 and 0.163.2). First: a Push Key could be cancelled by its sender while the same key was being paid out by your server — your server paid, and the payment it should have collected went back to the sender. This was used against another provider on 2026-12-31. With it, a Lightning address of a wallet set to Payment holding "Off" that was open was paid while the payer's payment was sent back. Second (0.163.2): where your server holds a payer's payment and pays the wallet itself — a first payment that opens a channel, a payment replayed to a wallet that was away — a wallet that answered very late could be paid while the payer had its sats back. Every earlier version has all of these. Nothing to set.
- TO SEE WHETHER THE FIRST WAS USED ON YOUR SERVER: read the adapter's Logs. A line with the words OUTER SETTLE FAILED is a payment your server made and could not collect.
- One new setting, with a value that needs no change: the adapter sends no payment of its own that ends fewer than 34 blocks before the block at which LND sends the held payment back (LSPS2_OWN_PAYMENT_MIN_GAP_BLOCKS).
- Nothing else changes: the other settings, the fees and the other parts of the adapter are those of 0.163.0:0.
- NOT SEEN by the makers: an install of this version on a StartOS server. The repairs ran on the makers' two servers from 2026-12-31; before that they were run against stand-ins for LND, in every order of a payment and a cancel and of a wallet that answers late.`

export const v_0_163_2_0 = VersionInfo.of({
  version: '0.163.2:0',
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
