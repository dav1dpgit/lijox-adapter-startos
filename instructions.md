# LIJOX Adapter

Makes this server's LND a LIJOX Lightning service provider: wallets that speak the LIJOX standard (LiJ and others)
open channels with it, receive while offline, and keep their Black start kits with it.

## Before you install

1. **LND (Terminus)**, not Start9's stock LND. It is Start9's LND with one patch that opens the channels LIJOX wallets
   ask for (zero-conf, no anchors). It installs as an update over your LND and keeps its data, its channels and the
   apps that use it (BTCPay, RTL …). Update LND only from the LND (Terminus) download page: Start9's own LND update
   puts the stock build back — nothing is lost, and the "LND (Terminus)" check here turns red until LND (Terminus) is
   installed again.
2. **Bitcoin on-chain in LND's wallet**: more than the on-chain reserve you will set, plus public channels with room to
   send out.
3. **A way in.** LiJ is a web wallet, so this service needs a public `https://` and `wss://` address. With Cloudflare:
   make a tunnel in your Cloudflare account with two public names — one to `http://localhost:7000`, one to
   `http://localhost:7001` — and copy its token. A tunnel you already use for another app stays as it is.

## After install

1. **Settings → Start here**: the node name (filled in from LND's alias), the two public addresses, the tunnel token,
   and the **on-chain reserve** — your own number; LND's on-chain balance is shown beside it.
2. **LND → Watchtower Server**: pick the address other nodes reach it on. LIJOX providers watch for each other.
3. **Console enrolment**: add the code to an authenticator app (SHA1, 6 digits, 30 seconds).

## BOLT 12

Your wallets can pay BOLT 12 offers with nothing to set up. Three more things are on after an install or an update,
each with a switch in **Settings → BOLT 12**:

1. **Wallets paid by BOLT 12 offer.** A small helper runs beside the adapter and answers a payer for a wallet that is
   closed. The wallet's secrets stay on its phone.
2. **Async payments: answer for my closed wallets.** A payment for one of your wallets that is closed waits at the
   payer's provider until your wallet opens.
3. **Async payments: hold my wallets' payments.** A payment of one of your wallets for a closed payee waits in that
   wallet's own channel with you, for at most about 3 days. Nothing of yours is locked and no fee is taken.

The two async payments switches need **LND (Terminus) 0.21.8-beta:8.2 or higher**. On an older LND they do nothing
and the "Async payments" health line is red until LND is updated. The third switch (the hold) needs **LND (Terminus)
0.21.8-beta:10.3 or higher**: an older LND sends a held payment back to the payer when the paying wallet is closed,
so there the hold stays off and the "Held payments" health line is red until LND is updated. Each switch needs the
one above it: with one off, the ones below it do nothing.

With the hold on: once the payee is paid while the paying wallet is closed, that wallet has to be opened again within
about a day. If it stays closed longer, LND closes its channel on-chain to collect the payment. The wallet tells its
user so at the send.

## Merges and whole payments

Settings, "Merges and whole payments". Each is your own choice.

1. **Merge a wallet's channels into one** (on unless you turn it off). A wallet with two or more channels with you can
   make them into one. The wallet pays you out of the channels that will close; you pay the same amount, less the fee,
   back to it on the same payment hash through the one channel that stays; the wallet then closes the others. You
   collect only once the wallet has taken your payment. Off stops new merges; one under way runs to its end.
2. **A merge may open a new channel** (on). When none of the wallet's channels has the room, you open one new channel
   for the merge, at your listed opening fee. Off: a merge goes only into a channel the wallet already has.
3. **Merge fee** (empty = 0 sats). Your own fee for a merge. The wallet also pays the mining fee of each close of a
   channel you opened and, for a new channel, your opening fee.
4. **Pay a recipient whole for a wallet** (off unless you turn it on). Some recipients take a payment only in one
   piece. When a wallet's payment would have to go in shards, you pay the recipient in one piece and the wallet pays
   you the amount plus the route's fee and your own routing fee, on the same payment hash. You can collect only by
   paying the recipient.

## Providers check each other

Settings, "Advanced": **Check the other providers** (on unless you turn it off).

Every 10 minutes your provider asks every other provider on the registry's list two things: does its web address
answer, and does its Lightning address take a connection. It keeps a count per provider per day for 30 days and
publishes the counts, signed with your node's key, at `/v1/uptime-report` on your public address. A registry adds up
what the providers saw of each other, and a wallet shows that as each provider's uptime, with how many providers
measured. Your own word about yourself is never used.

A run counts only when something that is certainly not your own server answered in it. So when your own line is down,
the others are not marked as down. Off: you measure nobody. You are still measured by the others.

## Stay online

While this server is off, its wallets cannot pay or be paid, and after 24 hours the LIJOX registry marks it stale. Do
not reindex Bitcoin or LND while wallets are using this provider.

## The console

On this service's **Console** interface — keep it on your local network; do not add a public domain to it. It is a
report: channels, wallets served, balances, the lease, PL. Settings are changed in Settings, never in the console.

## What it reaches out to

LND on this server; the LIJOX registries you set (registration every 6 hours, and the provider list every 10 minutes
while "Check the other providers" is on); the other listed providers' public addresses, every 10 minutes while that
switch is on; the price feed while wallets ask for rates; the wallet vendors' push services when it wakes a sleeping
wallet; Cloudflare, when the tunnel is on. No telemetry, no update checks.
