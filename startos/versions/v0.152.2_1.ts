import { VersionInfo } from '@start9labs/start-sdk'

const notes = `LIJOX Adapter, adapter release v0.152.2 (pinned by commit, hash-checked at build), with the offers helper v0.4.2 inside (pinned and hash-checked the same way). Installs over 0.152.2:0, 0.152.1:0, 0.152.0:0, 0.146.1:0, 0.146.0:0 and 0.119.0:0; settings, data and macaroons stay.

- One change since 0.152.2:0, in the package. The adapter and the helper are the same. The third BOLT 12 switch, "Async payments: hold my wallets' payments", now needs LND (Terminus) 0.21.8-beta:10.3 or higher. An older LND sends a held payment back to the payer when the payee's wallet opens while the paying wallet is closed: the payee is woken and gets nothing. On an older LND the hold now stays off, the new health line "Held payments" is red and says so, and such a payment waits at the payee's provider, as it did before the hold. Install LND (Terminus) 0.21.8-beta:10.3 first and nothing changes for you: the hold stays on and "Held payments" is green.
- With the hold on and LND (Terminus) 0.21.8-beta:10.3: once the payee is paid while the paying wallet is closed, that wallet has to be opened again within about a day. If it stays closed longer, LND closes its channel on-chain to collect the payment. The wallet tells its user so at the send.
- Everything else is 0.152.2:0. Coming from an older version, its notes apply. UPDATE FROM ANY OLDER ONE: a provider could lose a payment (the refund timer of a payment that waits for a wallet; repaired in adapter v0.152.2). And the notes of 0.152.0:0: BOLT 12 with its three switches, ON unless turned off (Settings, under BOLT 12); the two async payments switches need LND (Terminus) 0.21.8-beta:8.2 or higher, so update LND first; the adapter's LND macaroon is baked again by itself at the first start; the offers helper's own file is not in the StartOS backup.`

export const v_0_152_2_1 = VersionInfo.of({
  version: '0.152.2:1',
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
