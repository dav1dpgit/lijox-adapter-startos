import { VersionInfo } from '@start9labs/start-sdk'

const notes = `LIJOX Adapter, adapter release v0.163.2 (pinned by commit, hash-checked at build), with the offers helper v0.4.2 inside (pinned and hash-checked the same way). Installs over 0.163.0:0, 0.160.0:0, 0.152.2:1, 0.152.2:0, 0.152.1:0, 0.152.0:0, 0.146.1:0, 0.146.0:0 and 0.119.0:0; settings, data and macaroons stay. It needs no new permission from LND: the adapter's macaroon is not baked again.

- INSTALL THIS VERSION OVER EVERY OLDER VERSION, 0.163.0:0 INCLUDED. It carries adapter 0.163.1 and 0.163.2. Nothing to set.
- One new setting, with a value that needs no change: the adapter sends no payment of its own that ends fewer than 34 blocks before the block at which LND sends the held payment back (LSPS2_OWN_PAYMENT_MIN_GAP_BLOCKS).
- Nothing else changes: the other settings, the fees and the other parts of the adapter are those of 0.163.0:0.
- NOT SEEN by the makers: an install of this version on a StartOS server. Adapter 0.163.2 ran on the makers' two servers from 2026-12-31.`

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
