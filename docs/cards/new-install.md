# LIJOX on your Start9: New install

Card of 2026-12-31 · LIJOX Adapter 0.163.0:0 · LND (Terminus): the newest release on its page, 0.21.8-beta:10.3 or higher

For a Start9 server that has never run LIJOX. You do this once.

## Why

Your Start9 already runs a Lightning node. With these two packages it also serves Lightning wallets. A LiJ wallet user picks your node as their provider. Your node then opens a channel to their wallet, carries their payments, and holds a payment for them while their phone is asleep.

- **You earn the fees you set:** a fee when a channel opens, and a routing fee on the wallet's payments.
- **You stay in control:** your own fees, limits and coins. Nothing runs on a second machine. LND, BTCPay and RTL keep working as they are.
- **No wallet is locked in:** LIJOX is one standard that several providers follow. A wallet keeps its recovery kit with its provider and can move its balance to another one.
- **What it asks of you:** a node that stays online, and on-chain coins to open the channels with.

## What you need first

- StartOS 0.4.2 or later, with Bitcoin synced.
- LND installed, its wallet unlocked.
- Coins on-chain in LND's wallet: more than the reserve you will set in Step 3.
- Public channels with room to send out.
- A domain at Cloudflare, for two public names.
- An authenticator app on your phone.

The file names are for an Intel / AMD server (a mini PC or a Start9 server). For an ARM server (a Raspberry Pi), the last section has the names.

## Step 1. LND (Terminus)

This replaces LND's program with a patched one. Your channels, your funds and the apps that use LND (BTCPay, RTL) stay as they are.

1. Check LND is running. BTCPay and RTL too, if you run them.

2. Make a StartOS backup. It is for the worst case only: restoring LND from a backup closes its channels.

3. Open the releases page and download `lnd_x86_64.s9pk`:
   https://github.com/dav1dpgit/lnd-startos-terminus/releases/latest

   It installs over Start9's LND of the same number or a lower one. If your LND shows a higher 0.21.8 number than this page, wait an hour and look again. If your LND is 0.22 or higher, stop here: no LND (Terminus) is published for it yet.

4. Check the file. Run one of these in the folder with the file.

   Windows (PowerShell):
   ```
   Get-FileHash .\lnd_x86_64.s9pk -Algorithm SHA256
   ```
   Mac or Linux:
   ```
   shasum -a 256 lnd_x86_64.s9pk
   ```
   The answer must match the line for `lnd_x86_64.s9pk` in `SHA256SUMS`, on that same page.

5. StartOS → **Sideload** → choose the file → confirm.

6. Wait until LND shows Running. Its title now reads **LND (Terminus)**.

7. LND → **Actions** → **Channel Settings** → **Max Pending Channels**: set it to `10`. Save. LND restarts by itself. Wait until it shows Running.

   A wallet that moves its balance to you opens a channel to your node. LND takes one such channel at a time from each wallet unless this number says more. With 10, a wallet with several channels can move them all, and a move that stopped half way does not block the next one.

8. Check your channels are active. If you run BTCPay, make a small Lightning invoice and pay it.

**From now on.** Do not take Start9's LND update when it shows under **Updates**. It puts the unpatched LND back. Nothing is lost, but the adapter's "LND (Terminus)" and "Async payments" lines turn red, new wallet channels fail, and async payments stop. After a Start9 LND release that stays on LND 0.21.8, a matching LND (Terminus) is published by itself on the releases page, normally within the hour. Install that one. For LND 0.22 or higher none is published yet: stay on 0.21.8.

**Way back, Step 1.** If LND does not start, or an app that uses it stops working:

- StartOS → Marketplace → Start9 Registry → **LND**.
- Press the button it offers (Downgrade or Switch) to install Start9's LND of the same number, without the last ".3" (for `0.21.8-beta:10.3` that is `0.21.8-beta:10`).
- Your channels and funds are the same data. Nothing is lost.
- Start9's registry can be a few days behind its newest release. Until it offers that number, there is no unpatched LND to go back to.

## Step 2. Cloudflare

LiJ is a web wallet, so your provider needs two public names. Make a completely **new tunnel** for them, on Cloudflare's website, **not** in the Cloudflare Tunnel app on your Start9.

- Do not add a route to a tunnel you already run, for BTCPay or anything else. It cannot reach the adapter.
- Change nothing in the Cloudflare Tunnel app on your Start9.
- The LIJOX adapter runs the new tunnel itself. Two tunnels are fine.

On Cloudflare's website: Zero Trust → Networks → Tunnels → **Create a tunnel**. Then, in that new tunnel:

1. Add a public name (example: lsp.yourdomain.com) that points to:
   ```
   http://localhost:7000
   ```

2. Add a second public name (example: lsp-ws.yourdomain.com) that points to:
   ```
   http://localhost:7001
   ```

3. Copy the tunnel's token. Do not install the connector Cloudflare offers. You paste the token in Step 3.

**If Cloudflare will not let you add the names yet.** It may ask for the tunnel to be connected first. Then use this order instead:

1. Copy the token from the connector install command Cloudflare shows. It is the long string starting with `eyJ`. Do not run the command.
2. Decide your two names now.
3. Do Step 3, items 1 to 6, with those names and the token.
4. Wait for the adapter's health lines to go green, Cloudflare tunnel included.
5. Back on Cloudflare, the tunnel now shows as connected. Add the two names: the first to http://localhost:7000, the second to http://localhost:7001.
6. Test: open `https://your-first-name/health` in a browser. It shows a short answer, not an error.
7. Carry on with Step 3 from item 7.

## Step 3. The LIJOX Adapter

1. Open the release and download `lijox-adapter_x86_64.s9pk`:
   https://github.com/dav1dpgit/lijox-adapter-startos/releases/tag/v0.163.0_0

2. Check the file.

   Windows (PowerShell):
   ```
   Get-FileHash .\lijox-adapter_x86_64.s9pk -Algorithm SHA256
   ```
   Mac or Linux:
   ```
   shasum -a 256 lijox-adapter_x86_64.s9pk
   ```
   The answer must read:
   ```
   987855d7b6fc1f816ebcfc2565ea4f937a5b783875cc547191b4abcb95786e6e
   ```

3. StartOS → **Sideload** → choose the file → confirm.

4. Open **LIJOX Adapter** → **Settings** → **Start here**. Fill in:
   - Node name: already filled from LND.
   - Public HTTPS address: `https://` and your first name.
   - Public WSS address: `wss://` and your second name.
   - Cloudflare tunnel token: paste it.
   - On-chain reserve: your own number, in sats. LND keeps at least this much on-chain. Your balance is shown beside it.

5. Leave **LIJOX registries** as it is. Do not empty it. With it empty, no wallet finds you.

6. Save. Start the adapter if it is not running.

7. Check its health lines are green: API · LND link · LND (Terminus) · Offers helper · Async payments · Held payments · Cloudflare tunnel.

8. LND → the **Watchtower Server** task → pick an address → save.

9. LIJOX Adapter → **Console enrolment** → add the code to your authenticator app (SHA1, 6 digits, 30 seconds).

10. Check you are listed. The adapter's **Logs** show this line:
    ```
    [Registry] Registered at https://lij-worker.dp-a95.workers.dev
    ```

**If the adapter will not start.**

- "No public peer address": Settings → Way in → Public peer address → your node's address and port.
- Anything else: stop at that step and open an issue that names the step:
  https://github.com/dav1dpgit/lijox-adapter-startos/issues
  An issue is public. Do not paste your tunnel token or any other secret into it.

**If a health line stays red.**

- "Async payments" is red: your LND is older than `0.21.8-beta:8.2`. Install the newest LND (Terminus) with Step 1, then restart the LIJOX Adapter.
- "Held payments" is red: your LND is older than `0.21.8-beta:10.3`. Install the newest LND (Terminus) with Step 1, then restart the LIJOX Adapter. Until then the hold stays off: a payment from one of your wallets to a closed payee waits at the payee's provider. Nothing is lost.
- "Offers helper" is red: your provider still runs. Turn off the first switch under Settings → BOLT 12 (next section), and open an issue as above.

**Way back, Step 3.** Stop the LIJOX Adapter, or uninstall it. LND is not touched.

## BOLT 12: what is on

Your wallets can pay BOLT 12 offers with nothing to set up. Three more things are on after the install. They are in LIJOX Adapter → **Actions** → **Settings** → **BOLT 12**.

1. **Wallets paid by BOLT 12 offer.** A small helper runs beside the adapter. It answers a payer for a wallet that is closed, on a payment code the wallet prepared. The wallet's secrets stay on its phone.
2. **Async payments: answer for my closed wallets.** When someone pays one of your wallets that is closed, the payment waits at the PAYER's provider. Your server tells that provider when your wallet opens.
3. **Async payments: hold my wallets' payments.** When one of YOUR wallets pays a wallet that is closed, the payment waits in your wallet's own channel with you, for at most about 3 days. Nothing of yours is locked, you take no fee for it, and you hold no secret of the payment. The Console's card "Held for a closed payee" shows what is held. It needs LND (Terminus) `0.21.8-beta:10.3` or higher: on an older LND it stays off and "Held payments" is red. Once the payee is paid, the paying wallet has to be opened again within about a day: if it stays closed longer, your LND closes that wallet's channel on-chain to collect the payment. The wallet tells its user so at the send.

To turn one off: set its switch to Off and Save. Each switch needs the one above it: with one off, the ones below it do nothing.

The helper's own file is not in the StartOS backup. After a restore, each wallet hands its offer over again by itself the next time it opens.

## Merges and whole payments: what is on, what is off

They are in LIJOX Adapter → **Actions** → **Settings** → **Merges and whole payments**. Nothing to do unless you want one changed.

1. **Merge a wallet's channels into one.** ON.
   A wallet with two or more channels with you can make them into one. The wallet pays you out of the channels that will close. You pay the same amount, less the fee, back to it on the same payment hash, through the one channel that stays. The wallet then closes the others. You collect only once the wallet has taken your payment: neither side can end with both.
   The fee the wallet pays you: the mining fee of each close of a channel you opened, your merge fee, and, for a new channel, your listed opening fee.

2. **A merge may open a new channel.** ON.
   When none of the wallet's channels has the room, you open one new channel for the merge. Off: a merge goes only into a channel the wallet already has.

3. **Merge fee.** Empty, which is 0 sats.
   Your own fee for a merge, in sats.

4. **Pay a recipient whole for a wallet.** OFF.
   Some recipients take a Lightning payment only in one piece. When a wallet's payment would have to go in shards, you pay the recipient in one piece, and the wallet pays you the amount plus the route's fee and your own routing fee, on the same payment hash. You can collect only by paying the recipient. Turn it on if you want to offer it.

To change one: set it and Save. The adapter restarts by itself. Off stops new ones only: a merge or a whole payment under way runs to its end.

Not seen by the makers: this version installed on a StartOS server. A merge has been run once against LND on another kind of server. A recipient paid whole has not been run against a real point-of-sale terminal.

## Providers check each other: what is on

It is in LIJOX Adapter → **Actions** → **Settings** → **Advanced**: **Check the other providers**. ON. Nothing to do unless you want it off.

Every 10 minutes your server asks every other provider on the registry's list two things: does its web address answer, and does its Lightning address take a connection. It keeps a count per provider per day for 30 days, and publishes the counts, signed with your node's key, at `/v1/uptime-report` on your public address. A registry adds up what the providers saw of each other. A wallet shows that as each provider's uptime, with how many providers measured it. Your own word about yourself is never used.

A check counts only when something that is certainly not your own server answered in the same round. So when your own line is down, the others are not marked as down.

What it costs: one small web request to each other provider and one connection opened and closed, every 10 minutes. Off: you measure nobody. The others still measure you.

Not seen by the makers: this version installed on a StartOS server. Providers checking each other has run on two providers of another kind of server, with a registry taking both signed reports.

## Your terms

LIJOX Adapter → Settings → **Fees**, **Limits**, **Lease and holds**. An empty number is the adapter's own default. Set your own when you are ready.

Your record on the registry states your terms, signed with your node's key: the percent part of your opening fee, your opening fee by the number of channels you opened for a wallet, the days of silence after which you close a wallet's channel (0: you close none), and your smallest channel. Wallets show them on your provider card.

## While you serve wallets

- Keep the node online. While it is off, your wallets cannot pay or be paid.
- Do not reindex Bitcoin or LND.
- LND: update only from the LND (Terminus) releases page. Never take Start9's LND update.
- The adapter: a new release is sideloaded over the old one. Your settings stay.

---

## ARM servers (a Raspberry Pi)

The steps are the same. Only the file names and the adapter's fingerprint differ.

The LND file is `lnd_aarch64.s9pk`. Check it with one of these:

```
Get-FileHash .\lnd_aarch64.s9pk -Algorithm SHA256
```
```
shasum -a 256 lnd_aarch64.s9pk
```

It must match the line for `lnd_aarch64.s9pk` in `SHA256SUMS`, on the release page.

The adapter file is `lijox-adapter_aarch64.s9pk`. Check it with one of these:

```
Get-FileHash .\lijox-adapter_aarch64.s9pk -Algorithm SHA256
```
```
shasum -a 256 lijox-adapter_aarch64.s9pk
```

For LIJOX Adapter 0.163.0:0 it must read:

```
e9b30acbf692df9b48a4f2134f2c8f9407cf33a7916c884b4f9b5a77ceaf8098
```
