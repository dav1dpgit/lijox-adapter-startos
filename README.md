# LIJOX Adapter for StartOS

The [LIJOX adapter](https://github.com/dav1dpgit/lijox-lnd-adapter) as a StartOS service (`.s9pk`). A Start9 server
running LND becomes a LIJOX Lightning service provider: wallets that speak the LIJOX standard (LiJ and others) open
channels with it, receive while offline, and keep their Black start kits with it. Nothing runs on a second machine.

It runs beside **LND (Terminus)** ([lnd-startos-terminus](https://github.com/dav1dpgit/lnd-startos-terminus)):
Start9's LND package with three patches. The first opens the zero-conf channels without anchors that LIJOX wallets
ask for; the second, from `0.21.8-beta:8.2`, passes the two async payments messages of BOLT 12; the third, from
`0.21.8-beta:10.3`, sends a held payment on when it is let go while the paying wallet is closed.

**Status: running on an operator's server since 2026-11-19.** Current version: **`0.152.2:1`** (adapter
`v0.152.2`, with the [offers helper](https://github.com/dav1dpgit/lijox-lnd-offers) `v0.4.2` inside). **Update to
`0.152.2:1` from any older version.** It is `0.152.2:0` with one change in the package, and the same adapter and
helper: the third BOLT 12 switch, the hold, now needs LND (Terminus) `0.21.8-beta:10.3` or later. An older LND sends
a held payment back to the payer when the payee's wallet opens while the paying wallet is closed: the payee is woken
and gets nothing. On an older LND the hold now stays off, the *Held payments* health line is red and says what to
install, and such a payment waits at the payee's provider, as it did before the hold. `0.152.2:0` was `0.152.1:0`
with two repairs in the adapter. First: a payment that waits
for a wallet has a refund timer; that timer ran on while the adapter opened the channel for the payment or paid the
wallet itself, so the payer could be refunded while the adapter's own payment to the wallet still went through. Now
the timer waits for the adapter's own part. Second: a wallet set to Payment holding "Off" is served while it is open,
and nothing is held for it while it is away. `0.152.1:0` was `0.152.0:0` with one repair: after it opens a new
channel for a payment, the adapter pays over that channel only once LND lists it active. The BOLT 12 parts came with
`0.152.0:0`; they are new and had not run on a StartOS server before that release.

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
- **Made at install, never typed**: the route token, the console's TOTP secret, the wake-push key pair.
- **Interfaces**: API (7000), WebSocket (7001), Console (7004, TOTP login — keep it on the local network).
- **What it reaches out to**: LND on the same server; the LIJOX registries set; a price feed; wallet vendors' push
  services; Cloudflare when the tunnel is on. No telemetry, no update checks.

## Build

`.github/workflows/release.yml` builds both architectures with Start9's shared build workflow and publishes them as a
release. Locally: `npm ci`, then `make` (needs Docker and `start-cli`). Each CI build is signed with a one-time key.

Security reports: dp@modulo.network. License: MIT.
