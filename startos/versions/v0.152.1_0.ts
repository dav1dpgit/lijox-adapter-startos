import { VersionInfo } from '@start9labs/start-sdk'

const notes = `LIJOX Adapter, adapter release v0.152.1 (pinned by commit, hash-checked at build), with the offers helper v0.4.2 inside (pinned and hash-checked the same way). Installs over 0.152.0:0, 0.146.1:0, 0.146.0:0 and 0.119.0:0; settings, data and macaroons stay.

- One repair since v0.152.0, in the adapter: after it opens a new channel for a payment, the adapter pays over that channel only once LND lists it active (the wallet's "channel ready" has arrived). Before, its own payment could leave too early; LND then refused it, the channel was abandoned with nothing published, and that invoice could not be paid again. The adapter reads LND's channel list every 100 ms for this, for 10 seconds at the most. Nothing to set.
- Everything else is 0.152.0:0. Coming from an older version, the notes of 0.152.0:0 apply: BOLT 12 with its three switches, ON unless turned off (Settings, under BOLT 12); the two async payments switches need LND (Terminus) 0.21.8-beta:8.2 or higher, so update LND first; the adapter's LND macaroon is baked again by itself at the first start; the offers helper's own file is not in the StartOS backup.`

export const v_0_152_1_0 = VersionInfo.of({
  version: '0.152.1:0',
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
