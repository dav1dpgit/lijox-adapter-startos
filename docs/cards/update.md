# LIJOX on your Start9: Update

Card of 2027-01-01 · LIJOX Adapter 0.163.7:0 · LND (Terminus) 0.21.8-beta:10.3 or higher

For a server that already runs LND (Terminus) and the LIJOX Adapter. Your settings, channels and funds stay.

## Do this now

**Install LIJOX Adapter 0.163.7:0 now, over every older version. That includes `0.163.6:0`.**

1. **Stop the adapter now.** StartOS → **Services** → **LIJOX Adapter** → **Stop**.
   While it is stopped, nobody can use the faults. Your wallets cannot pay or be paid through you until you start it again. LND keeps running. Your channels and funds stay as they are.

2. **Install LIJOX Adapter 0.163.7:0.** Look at the version on the adapter's page in StartOS.
   - It shows `0.163.6:0`, `0.163.5:0`, `0.163.4:0`, `0.163.2:0` or `0.163.0:0`: do Step 4 and Step 5, and nothing else.
   - It shows an older version, or you are not sure: do every step of this card, in order. The adapter stays stopped until Step 4.

3. **Read your Logs for the first fault.** Step 5, item 5.

**0.163.7:0 opens no channel for a payment (adapter 0.163.7).** A payment that needs a new channel is sent back to its payer. A wallet that has a channel with you is served as it was: it pays and is paid over its channel. A wallet that has no channel with you gets none from this version, and a wallet that asks what it can receive is told what its channels can take. Nothing to set. A later version opens channels again. Your server also gives LND one answer for each payment part, on the connection on which LND offered that part, and a payment held for a wallet that was away ends inside the blocks it has.

**Direct delivery stays off (since 0.163.6:0, adapter 0.163.6).** A payment held for a wallet that was away is handed back to LND when the wallet is back, and LND passes the payer's own payment on over the wallet's channel. A payment in several parts always went this way. Your server does not pay such a wallet directly any more. There is no setting for it: it stays off until a later version turns it on. A payment held for a long time may be refused by the wallet when LND passes it on; it then goes back to the payer.

**What 0.163.5:0 brought (adapter 0.163.5).** Where your server holds a payer's payment and pays the wallet with a payment of its own, it asks LND for the block height at every check while that payment is under way, and looks its own payment up by its hash on every page of LND's payment list. Nothing to set.

Every adapter version before 0.163.2:0 has two faults. Through them your server pays out sats and cannot collect them. The first fault was used against a provider on 2026-12-31. What the two faults were:

- **A Push Key paid out and cancelled at the same moment (repaired in adapter 0.163.1).** A sender locks sats under a Push Key. Whoever has the key claims the sats. The sender may cancel a key that nobody claimed. A sender could cancel its key while that same key was being paid out: your server paid the claimant, and the payment your server should have collected went back to the sender. In the same way, a payment to the Lightning address of a wallet that was open and set to Payment holding "Off" could be paid to the wallet while the payer's payment was sent back.
- **A wallet that answers very late (repaired in adapter 0.163.2).** In two cases your server holds a payer's payment and pays the wallet with a payment of its own: a first payment that opens a channel, and a payment sent again to a wallet that was away. A wallet that took your server's payment very late could be paid after the payer already had its sats back. No use of this fault has been seen.

Nothing to set. It asks no new permission of LND.

**Push Key is off in 0.163.7:0, as since 0.163.4:0.** Your server makes no new Push Key, pays out no claim of one, and pays no Push Key out through another provider. A Push Key that is locked on your server goes back to its sender when its time ends or when the sender cancels it. There is no setting for it: it stays off until a later version turns it on. Everything else your provider does works as before.

## What else is in this card

**Since 2026-12-11 (0.152.2:0):** it closed another way a provider could lose a payment: a Lightning payment that waited for a wallet could be refunded to the payer while your server still paid the wallet.

**Since 2026-12-29: LIJOX Adapter 0.163.0:0.** Three things changed by themselves. First, providers check each other: every 10 minutes your server asks every other listed provider whether it answers, and publishes what it saw, signed (ON; Step 8 says what that is and how to turn it off). Wallets show the sum of what the providers saw as each provider's uptime. Second, your record on the registry now states your terms, signed with your node's key: the percent part of your opening fee, your opening fee by the number of channels you opened for a wallet, the days of silence after which you close a wallet's channel, and your smallest channel. They are read from the settings you already have. Third, the confirmations you state for a channel a wallet funds follow LND's own rule: 1 on LND 0.21 for the usual sizes (it said 3 to 6). It asks no new permission of LND.

**Since 2026-12-26: LIJOX Adapter 0.160.0:0.** It brought eight releases of the adapter in one step. Two things changed by themselves: wallets can merge their channels with you into one (ON; Step 7 says what that is and how to turn it off), and the lease period, if you left it empty, is 180 days and no longer 60 (the lease is still off unless you turned it on). One thing is new and OFF until you turn it on: paying a recipient whole (Step 7). Also in it: a shop's Register shows the payer's own fiat figure, and a changed amount replaces the first unpaid request. It asks no new permission of LND.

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

## Step 4. LIJOX Adapter 0.163.7:0

1. Open the release and download `lijox-adapter_x86_64.s9pk`:
   https://github.com/dav1dpgit/lijox-adapter-startos/releases/tag/v0.163.7_0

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
   7b28e958046a8213f52978abe542842a0a279d82bcd9d9e3677b8631fc517c10
   ```

3. StartOS → **Sideload** → choose the file → confirm.

4. If the adapter shows Stopped after the install, press **Start**.

## Step 5. Check

1. The adapter's page shows version `0.163.7:0`, and its health lines are green: API · LND link · LND (Terminus) · Offers helper · Async payments · Held payments · Cloudflare tunnel.

2. The adapter's **Logs** hold three lines that contain these words. Other lines stand between them.
   ```
   LIJOX Adapter v0.163.7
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

4. Providers check each other: the **Logs** hold a line that begins with these words. If you turned it off, it reads `[Uptime] providers check each other: switched off` instead. About two minutes after the start, a line `[Uptime] asked …` follows, and one more every 10 minutes.
   ```
   [Uptime] providers check each other: on
   ```

5. Was the first fault used on your server? Look through the adapter's **Logs**, as far back as they go, for these words:
   ```
   OUTER SETTLE FAILED
   ```
   Each line with these words is one payment your server made and could not collect. Keep those lines. If there is none, the Logs you can see record no such payment.

6. Push Key is off: about ten seconds after the start, the **Logs** hold a line that begins with these words.
   ```
   [PUSH-KEY] OFF on this provider
   ```

7. Direct delivery is off: about ten seconds after the start, the **Logs** hold a line that begins with these words.
   ```
   [B-10] direct delivery OFF on this provider
   ```

8. No channel for a payment: about ten seconds after the start, the **Logs** hold a line that begins with these words.
   ```
   [JIT] this release opens no channel for a payment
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

## Step 8. Providers check each other: what is on

It is in LIJOX Adapter → **Actions** → **Settings** → **Advanced**: **Check the other providers**. ON. Nothing to do unless you want it off.

Every 10 minutes your server asks every other provider on the registry's list two things: does its web address answer, and does its Lightning address take a connection. It keeps a count per provider per day for 30 days, and publishes the counts, signed with your node's key, at `/v1/uptime-report` on your public address. A registry adds up what the providers saw of each other. A wallet shows that as each provider's uptime, with how many providers measured it. Your own word about yourself is never used.

A check counts only when something that is certainly not your own server answered in the same round. So when your own line is down, the others are not marked as down.

What it costs: one small web request to each other provider and one connection opened and closed, every 10 minutes. Off: you measure nobody. The others still measure you.

Not seen by the makers: this version installed on a StartOS server. Providers checking each other has run on two providers of another kind of server, with a registry taking both signed reports.

## From now on

Do not take Start9's LND update when it shows under **Updates**. It puts the unpatched LND back. Nothing is lost, but the adapter's "LND (Terminus)" and "Async payments" lines turn red, new wallet channels fail, and async payments stop.

After a Start9 LND release that stays on LND 0.21.8, a matching LND (Terminus) is published by itself on the releases page, normally within the hour. Install that one, with Step 2. For LND 0.22 or higher none is published yet: stay on 0.21.8.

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

For LIJOX Adapter 0.163.7:0 it must read:

```
48ad01b21cbdcdfeacac411ad276b557705478d8ba2ad798d6d57c1476222bb1
```
