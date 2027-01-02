# LIJOX Adapter for StartOS

The [LIJOX adapter](https://github.com/dav1dpgit/lijox-lnd-adapter) as a StartOS service (`.s9pk`). A Start9 server
running LND becomes a LIJOX Lightning service provider: wallets that speak the LIJOX standard (LiJ and others) open
channels with it, receive while offline, and keep their Black start kits with it. Nothing runs on a second machine.

It runs beside **LND (Terminus)** ([lnd-startos-terminus](https://github.com/dav1dpgit/lnd-startos-terminus)):
Start9's LND package with three patches. The first opens the zero-conf channels without anchors that LIJOX wallets
ask for; the second, from `0.21.8-beta:8.2`, passes the two async payments messages of BOLT 12; the third, from
`0.21.8-beta:10.3`, sends a held payment on when it is let go while the paying wallet is closed.

**Status: running on an operator's server since 2026-11-19.** Current version: **`0.163.7:0`** (adapter
`v0.163.7`, with the [offers helper](https://github.com/dav1dpgit/lijox-lnd-offers) `v0.4.2` inside). **Update to
`0.163.7:0` now, from any older version, `0.163.6:0` included.** Stop the adapter until it is installed
([Update](docs/cards/update.md)). This version opens no channel for a payment (adapter `0.163.7`): a payment that
needs a new channel is sent back to its payer; a wallet that has a channel with the provider is served as it was; a
wallet that has no channel with the provider gets none from this version. There is no setting for it in this
package: a later version opens channels again. The provider gives LND one answer for each payment part, on the
connection on which LND offered that part, and a payment held for a wallet that was away ends inside the blocks it
has. Direct delivery stays off (since adapter `0.163.6`; from `0.163.7` the adapter follows no setting for it): a payment held for a wallet that
was away is handed back to LND when the wallet is back, and LND passes the payer's own payment on over the wallet's
channel; a payment in several parts always went this way. There is no setting for it in this package: it stays off
until a later version turns it on. A payment held for a long time may be refused by the wallet when LND passes it on;
it then goes back to the payer. What adapter `0.163.5` brought: where the provider holds a payer's payment while a
payment of its own to the wallet is under way, it asks LND for the block height at every check and looks its own
payment up by its hash, on every page of LND's payment list. Nothing to set. It carries what `0.163.4:0` brought: it
closes two ways a provider loses sats, and Push Key is off in it. Push Key off means: the provider makes no new
Push Key, pays out no claim of one and pays no Push Key out through another provider; a key that is locked goes back
to its sender when its time ends or when the sender cancels it. There is no setting for it in this package: it stays
off until a later version turns it on. Everything else works as before. The two ways, repaired since `0.163.2:0`: First, a Push Key could be cancelled by its sender while the same key
was being paid out by the provider: the provider paid, and the payment it should have collected went back to the
sender. This was used against a provider on 2026-12-31. With it, a Lightning address of a wallet that was open and
set to Payment holding "Off" was paid while the payer's payment was sent back. Second, where the provider holds a
payer's payment and pays the wallet itself (a first payment that opens a channel, a payment replayed to a wallet
that was away), a wallet that answered very late could be paid while the payer had its sats back. Every earlier
version has all of these. Nothing to set; no new permission is asked of LND. To see whether the first was used on
a server, read the adapter's Logs: a line with the words `OUTER SETTLE FAILED` is a payment the server made and
could not collect. Not seen by the makers: an install of `0.163.7:0` on a StartOS server. `0.163.0:0` brought the
adapter's releases 0.161.0 to 0.163.0 in one step. First,
providers check each other: every 10 minutes the provider asks every other listed provider whether it answers,
and publishes its signed counts; a registry adds up what the providers saw of each other, and wallets show that as
each provider's uptime. One new setting, *Settings → Advanced → Check the other providers* (on unless turned off).
Second, the provider's terms are stated on its registry record, signed: the percent part of the opening fee, the
opening fee by the number of channels opened for a wallet, the days of silence before a channel is closed, and the
smallest channel. Third, the confirmations stated for a channel a wallet funds follow LND's own rule (1 on LND
0.21 for the usual sizes; it said 3 to 6). `0.160.0:0` brought the adapter's releases 0.153.0 to 0.160.0 in one step and four
settings under *Settings → Merges and whole payments*: merges (on unless turned off), whether a merge may open a
new channel (on), the merge fee (0 unless set), and paying a recipient whole (off unless turned on); the lease
period left empty became 180 days (it was 60), and a period the operator set is kept. `0.152.2:1` was `0.152.2:0` with one
change in the package, and the same adapter and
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
