# LIJOX Adapter for StartOS

The [LIJOX adapter](https://github.com/dav1dpgit/lijox-lnd-adapter) as a StartOS service (`.s9pk`). A Start9 server
running LND becomes a LIJOX Lightning service provider: wallets that speak the LIJOX standard (LiJ and others) open
channels with it, receive while offline, and keep their Black start kits with it. Nothing runs on a second machine.

It runs beside **LND (Terminus)** ([lnd-startos-terminus](https://github.com/dav1dpgit/lnd-startos-terminus)):
Start9's LND package with three patches. The first opens the zero-conf channels without anchors that LIJOX wallets
ask for; the second, from `0.21.8-beta:8.2`, passes the two async payments messages of BOLT 12; the third, from
`0.21.8-beta:10.3`, sends a held payment on when it is let go while the paying wallet is closed.

**Status: running on an operator's server since 2026-11-19.** Current version: **`0.163.7:1`** (adapter
`v0.163.7`, with the [offers helper](https://github.com/dav1dpgit/lijox-lnd-offers) `v0.4.2` inside). **Update to
`0.163.7:1` now, from any older version, `0.163.6:0` included** ([Update](docs/cards/update.md)). `0.163.7:0` has the
same adapter and needs no update. Nothing to set; no new permission is asked of LND. Not seen by the makers: an
install of this version on a StartOS server.

- **No channel for a payment** (since `0.163.7:0`): a payment that needs a new channel is sent back to its payer. A wallet
  that has a channel with the provider is served as it was; a wallet that has none gets none from this version.
- **Direct delivery is off** (since `0.163.6:0`): a payment held for a wallet that was away is handed back to LND when
  the wallet is back, and LND passes the payer's own payment on over the wallet's channel. A payment held for a long
  time may be refused by the wallet when LND passes it on; it then goes back to the payer.
- **Push Key is off** (since `0.163.4:0`): the provider makes no new Push Key, pays out no claim of one and pays no Push
  Key out through another provider. A key that is locked goes back to its sender when its time ends or when the sender
  cancels it.

There is no setting for these three in this package: each stays as it is until a later version changes it.

What earlier versions brought:

- `0.163.0:0`: providers check each other, the provider's terms on its registry record, signed, and the confirmations
  stated for a channel a wallet funds follow LND's own rule (1 on LND 0.21 for the usual sizes).
- `0.160.0:0`: four settings under *Settings → Merges and whole payments*; the lease period left empty is 180 days, and
  a period the operator set is kept.
- `0.152.2:1`: the third BOLT 12 switch, the hold, needs LND (Terminus) `0.21.8-beta:10.3` or later. On an older LND it
  stays off, and the *Held payments* health line is red and says what to install.
- `0.152.0:0`: BOLT 12.

## Download

[Releases](../../releases): `lijox-adapter_x86_64.s9pk` for Intel/AMD servers, `lijox-adapter_aarch64.s9pk` for ARM,
and `SHA256SUMS` with each file's fingerprint. Check your file before installing:

- Windows (PowerShell): `Get-FileHash .\lijox-adapter_x86_64.s9pk -Algorithm SHA256`
- Mac / Linux: `shasum -a 256 lijox-adapter_x86_64.s9pk`

## Install

Two cards take you through it step by step, each complete by itself:

- [New install](docs/cards/new-install.md): a Start9 that has never run LIJOX. LND (Terminus), the Cloudflare tunnel,
  the adapter.
- [Update](docs/cards/update.md): a server that already runs LND (Terminus) and the adapter. Settings, data and
  macaroons stay.

The adapter needs StartOS 0.4.0.2 or later and LND (Terminus) installed and running. [instructions.md](instructions.md)
is the text StartOS shows on the service's page.

## What the package does

- **Image** (`Dockerfile`): Node 22 with the adapter at one pinned commit of the public adapter repository — the build
  stops if any file differs from `adapter-release.sha256` — plus `lncli` and `cloudflared` (Cloudflare's release
  binary, checked against its published SHA-256).
- **LND**: mounts LND's volume read-only and finds gRPC, REST and the peer port on StartOS's internal network at every
  start. The **LND (Terminus)** health check reads LND's version line and turns red when Start9's stock LND is
  installed instead.
- **Macaroons** (`docker/prepare.js`): bakes the adapter's own least-privilege macaroon and a CloseChannel-only one
  for `lncli`, under a root key id of its own; bakes again by itself when a release changes the permission list.
- **Settings**: *Start here* — node name (from LND's alias), the public HTTPS and WSS addresses, a Cloudflare tunnel
  token, and the on-chain reserve (the operator's own number; LND's on-chain balance is shown beside it). Then the way
  in, the LIJOX registries, fees, limits, the lease and the offline hold, Mix pools, BOLT 12.
- **BOLT 12** (from `0.152.0:0`). A wallet at the provider can pay an offer with nothing to set up. Three switches
  under *Settings → BOLT 12* are on unless the operator turns one off: *Wallets paid by BOLT 12 offer* (the offers
  helper runs as a program of its own inside the container, at one pinned commit of its public repository, checked
  against `offers-release.sha256`; its key on LND has two rights, read onion messages and send onion messages),
  *Async payments: answer for my closed wallets*, and *Async payments: hold my wallets' payments*. The two async
  ones need LND (Terminus) `0.21.8-beta:8.2` or later: on an older LND they do nothing and the *Async payments*
  health line is red. The third, the hold, needs `0.21.8-beta:10.3` or later (from `0.152.2:1`): on an older LND it
  stays off and the *Held payments* health line is red. With the hold on, once the payee is paid while the paying
  wallet is closed, that wallet has to be opened again within about a day; if it stays closed longer, LND closes its
  channel on-chain to collect the payment, and the wallet says so at the send. The helper's own file is left out of the StartOS backup, because a copy from an earlier day
  would give out a payment hash a second time; after a restore each wallet hands its offer over again by itself.
- **Merges and whole payments** (from `0.160.0:0`). Four settings under *Settings → Merges and whole payments*.
  *Merge a wallet's channels into one* (on unless turned off): a wallet with two or more channels with the
  provider can make them into one. The wallet pays the provider out of the channels that will close; the provider
  pays the same amount, less the fee, back on the same payment hash through the one channel that stays, or through
  one new channel when none has the room (*A merge may open a new channel*, on); the wallet then closes the
  others. The provider collects only once the wallet has taken its payment. The fee: the mining fee of each close
  of a channel the provider opened, the *Merge fee* (0 unless set), and for a new channel the listed opening fee.
  *Pay a recipient whole for a wallet* (off unless turned on): for a recipient that takes a payment only in one
  piece, the provider pays it in one piece and collects from the wallet on the same payment hash; it can collect
  only by paying the recipient. NWC is off in this package.
- **Providers check each other** (from `0.163.0:0`). One setting, *Settings → Advanced → Check the other providers*
  (on unless turned off). Every 10 minutes the provider asks every other provider on the registry's list two
  things: does its web address answer, and does its Lightning address take a connection. It keeps a count per
  provider per day for 30 days and publishes the counts, signed with the node's key, at `/v1/uptime-report` on its
  public address. A registry adds up what the providers saw of each other; the provider's own word about itself is
  never used. A run counts only when something that is certainly not this server answered in it, so the
  provider's own line being down does not mark the others as down. Off: the provider measures nobody; it is still
  measured by the others. The counts are kept in the adapter's data folder.
- **Made at install, never typed**: the route token, the console's TOTP secret, the wake-push key pair.
- **Interfaces**: API (7000), WebSocket (7001), Console (7004, TOTP login — keep it on the local network).
- **What it reaches out to**: LND on the same server; the LIJOX registries set; the other listed providers' public
  addresses, every 10 minutes while *Check the other providers* is on; a price feed; wallet vendors' push
  services; Cloudflare when the tunnel is on. No telemetry, no update checks.

## Build

`.github/workflows/release.yml` builds both architectures with Start9's shared build workflow and publishes them as a
release. Locally: `npm ci`, then `make` (needs Docker and `start-cli`). Each CI build is signed with a one-time key.

Security reports: dp@modulo.network. License: MIT.
