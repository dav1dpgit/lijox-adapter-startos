# LIJOX on your Start9: Update

Card of 2026-12-26 · LIJOX Adapter 0.160.0:0 · LND (Terminus) 0.21.8-beta:10.3 or higher

For a server that already runs LND (Terminus) and the LIJOX Adapter. Your settings, channels and funds stay.

**Install this update soon.** It closes a way a provider could lose a payment: a Lightning payment that waited for a wallet could be refunded to the payer while your server still paid the wallet. Every adapter version before 0.152.2:0 has it. Nothing to set.

**New on 2026-12-26: LIJOX Adapter 0.160.0:0.** If you did this card before, do Step 4 and Step 5 again, and nothing else. It brings eight releases of the adapter in one step. Two things change by themselves: wallets can merge their channels with you into one (ON; Step 7 says what that is and how to turn it off), and the lease period, if you left it empty, is 180 days and no longer 60 (the lease is still off unless you turned it on). One thing is new and OFF until you turn it on: paying a recipient whole (Step 7). Also in it: a shop's Register shows the payer's own fiat figure, and a changed amount replaces the first unpaid request. It asks no new permission of LND.

**Since 2026-12-12: LND (Terminus) 0.21.8-beta:10.3.** If your LND is older than 10.3, do Step 2 as well, before Step 4. On an older LND, a payment that waits at your server for a closed payee came back to the payer when the paying wallet was closed at the moment the payee opened. With 10.3 it goes through. On an LND older than 10.3 the adapter keeps the hold off, and the health line "Held payments" is red and says so.

This update brings BOLT 12 to your provider. After it:

- A wallet at your provider can pay a BOLT 12 offer.
- A wallet at your provider can be paid by its own offer while it is closed.
- A payment for a closed wallet can wait at the payer's provider instead of along the route (async payments).

All of it is on after the update. The last step says what each part is and how to turn it off.

The file names are for an Intel / AMD server (a mini PC or a Start9 server). For an ARM server (a Raspberry Pi), the last section has the names.

## Step 1. Backup

Make a StartOS backup. It is for the worst case only: restoring LND from a backup closes its channels.

## Step 2. LND (Terminus)

Your LND must show `0.21.8-beta:10.3` or higher. Do this step before the adapter. Skip it if your LND already shows the number at the top of the releases page.

1. Open the releases page and download `lnd_x86_64.s9pk`:
   https://github.com/dav1dpgit/lnd-startos-terminus/releases/latest

2. Check the file. Run one of these in the folder with the file.

   Windows (PowerShell):
   ```
   Get-FileHash .\lnd_x86_64.s9pk -Algorithm SHA256
   ```
   Mac or Linux:
   ```
   shasum -a 256 lnd_x86_64.s9pk
   ```
   The answer must match the line for `lnd_x86_64.s9pk` in `SHA256SUMS`, on that same page.

3. StartOS → **Sideload** → choose the file → confirm. Wait until LND shows Running.

What is new in this LND, beside Start9's own changes:

- From 8.2: it hands two more kinds of message to the adapter ("a payment is waiting" and "send it now"). It changes no channel, no payment and nothing LND has stored.
- From 10.3: it sends on a payment that the adapter held for a closed payee also when the paying wallet is closed at that moment. Stock LND sends such a payment back to the payer. A payment that was never held is handled as before.

## Step 3. One LND setting

Skip this step if it already reads `10`.

LND → **Actions** → **Channel Settings** → **Max Pending Channels**: set it to `10`. Save. LND restarts by itself. Wait until it shows Running.

## Step 4. LIJOX Adapter 0.160.0:0

1. Open the release and download `lijox-adapter_x86_64.s9pk`:
   https://github.com/dav1dpgit/lijox-adapter-startos/releases/tag/v0.160.0_0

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
   16564e2486fc9e4cabf0b1730db1927360fba8a8bb0b1c25838e881e2f6e94c6
   ```

3. StartOS → **Sideload** → choose the file → confirm.

## Step 5. Check

1. The adapter's health lines are green: API · LND link · LND (Terminus) · Offers helper · Async payments · Held payments · Cloudflare tunnel.

2. The adapter's **Logs** hold three lines that contain these words. Other lines stand between them.
   ```
   LIJOX Adapter v0.160.0
   ```
   ```
   lijox-offers 0.4.2
   ```
   ```
   async payments are ON here
   ```

3. Merges: the **Logs** hold a line that begins with these words. If you turned merges off, it begins `[MERGE] new merges OFF` instead.
   ```
   [MERGE] offered
   ```

**If "Async payments" is red.** Your LND is older than `0.21.8-beta:8.2`. Do Step 2, then restart the LIJOX Adapter. Until then async payments do nothing. Nothing is lost.

**If "Held payments" is red.** Your LND is older than `0.21.8-beta:10.3`. Do Step 2, then restart the LIJOX Adapter. Until then the hold stays off: a payment from one of your wallets to a closed payee waits at the payee's provider, as it did before the hold. Nothing is lost.

**If "Offers helper" is red.** Your provider still runs: wallets pay and are paid as before. Turn off the first switch of Step 6, and open an issue:
https://github.com/dav1dpgit/lijox-adapter-startos/issues
An issue is public. Do not paste your tunnel token or any other secret into it.

## Step 6. What is now on

Nothing to do in this step unless you want one of these off. They are in LIJOX Adapter → **Actions** → **Settings** → **BOLT 12**.

1. **Wallets paid by BOLT 12 offer.**
   A small helper runs beside the adapter. It answers a payer for a wallet that is closed, on a payment code the wallet prepared. The wallet's secrets stay on its phone.

2. **Async payments: answer for my closed wallets.**
   When someone pays one of your wallets that is closed, the payment waits at the PAYER's provider. Your server tells that provider when your wallet opens.

3. **Async payments: hold my wallets' payments.**
   When one of YOUR wallets pays a wallet that is closed, the payment waits in your wallet's own channel with you, for at most about 3 days, until the payee's provider says the payee is open. Nothing of yours is locked, you take no fee for it, and you hold no secret of the payment. The Console's card "Held for a closed payee" shows what is held.
   Two things to know. It needs LND (Terminus) `0.21.8-beta:10.3` or higher: on an older LND it stays off and "Held payments" is red. And once the payee is paid, the paying wallet has to be opened again within about a day: if it stays closed longer, your LND closes that wallet's channel on-chain to collect the payment. The wallet tells its user so at the send.

To turn one off: set its switch to Off and Save. The adapter restarts by itself. Each switch needs the one above it: with one off, the ones below it do nothing. Nothing that was paid is affected.

One thing to know about backups: the helper's own file is not in the StartOS backup. After a restore, each wallet hands its offer over again by itself the next time it opens.

## Step 7. Merges and whole payments: what is on, what is off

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

## From now on

Do not take Start9's LND update when it shows under **Updates**. It puts the unpatched LND back. Nothing is lost, but the adapter's "LND (Terminus)" and "Async payments" lines turn red, new wallet channels fail, and async payments stop.

After each Start9 LND release, a matching LND (Terminus) is published by itself on the releases page, normally within the hour. Install that one, with Step 2.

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

For LIJOX Adapter 0.160.0:0 it must read:

```
7a14ca2b8db0a7db9ed4e56600790321543ab325dee68b2097913385f449089f
```
