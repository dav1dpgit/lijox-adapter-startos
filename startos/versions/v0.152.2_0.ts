import { VersionInfo } from '@start9labs/start-sdk'

const notes = `LIJOX Adapter, adapter release v0.152.2 (pinned by commit, hash-checked at build), with the offers helper v0.4.2 inside (pinned and hash-checked the same way). Installs over 0.152.1:0, 0.152.0:0, 0.146.1:0, 0.146.0:0 and 0.119.0:0; settings, data and macaroons stay.

- UPDATE TO THIS VERSION FROM ANY OLDER ONE. Two changes since v0.152.1, both in the adapter. Nothing to set.
- A payment that waits for a wallet has a timer, as long as that wallet's own Payment holding choice. The timer waits for the adapter's own part.
- Payment holding "Off" in a wallet: the wallet is served while it is open, and nothing is held for it while it is away.
- Everything else is 0.152.1:0. Coming from an older version, the notes of 0.152.0:0 apply: BOLT 12 with its three switches, ON unless turned off (Settings, under BOLT 12); the two async payments switches need LND (Terminus) 0.21.8-beta:8.2 or higher, so update LND first; the adapter's LND macaroon is baked again by itself at the first start; the offers helper's own file is not in the StartOS backup.`

export const v_0_152_2_0 = VersionInfo.of({
  version: '0.152.2:0',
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
