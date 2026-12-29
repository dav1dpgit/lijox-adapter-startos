import { VersionInfo } from '@start9labs/start-sdk'

const notes = `LIJOX Adapter, adapter release v0.160.0 (pinned by commit, hash-checked at build), with the offers helper v0.4.2 inside (pinned and hash-checked the same way). Installs over 0.152.2:1, 0.152.2:0, 0.152.1:0, 0.152.0:0, 0.146.1:0, 0.146.0:0 and 0.119.0:0; settings, data and macaroons stay. It needs no new permission from LND: the adapter's macaroon is not baked again.

- NEW, ON UNLESS YOU TURN IT OFF — MERGES (adapter 0.159.0 and 0.160.0). A wallet with two or more channels with you can make them into one. The wallet pays you out of the channels that will close; you pay the same amount, less the fee, back to it on the same payment hash through the one channel that stays, or through one new channel when none has the room; the wallet then closes the others. You collect only once the wallet has taken your payment. The fee the wallet pays: the mining fee of each close of a channel you opened, your merge fee (0 unless you set one), and for a new channel your listed opening fee. Settings, "Merges and whole payments": the switch, whether a merge may open a new channel, and the merge fee.
- NEW, OFF UNLESS YOU TURN IT ON — A RECIPIENT PAID WHOLE (adapter 0.157.0). Some recipients take a payment only in one piece. When a wallet's payment would have to go in shards, you pay the recipient in one piece and the wallet pays you the amount plus the route's fee and your own routing fee, on the same payment hash. You can collect only by paying the recipient. Settings, "Merges and whole payments".
- THE LEASE PERIOD LEFT EMPTY IS NOW 180 DAYS (it was 60; adapter 0.154.0). A period you set yourself is kept. The lease stays off unless you turned it on.
- Register (adapter 0.156.0 and 0.158.0): the payer's own fiat figure is shown on a shop's Register when it is within the tolerance of your rate, and a changed amount replaces the first unpaid request. The sats are never changed by it. Nothing to set.
- A move between providers that stops (adapter 0.153.0): on the wallet's signed request, one named channel that carries no payment can be closed. Mix (adapter 0.154.0): a waiting seat asked for again is given up for the new one.
- Not in this package: NWC answered at once (adapter 0.155.0). NWC is off in this package.
- NOT SEEN by the makers: an install of this version on a StartOS server. A merge has been run in the field against LND once, on another kind of server; a recipient paid whole has not been run against a real point-of-sale terminal.`

export const v_0_160_0_0 = VersionInfo.of({
  version: '0.160.0:0',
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
