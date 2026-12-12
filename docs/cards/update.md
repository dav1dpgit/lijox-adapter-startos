# LIJOX on your Start9: Update

Card of 2026-12-12 · LIJOX Adapter 0.152.2:1 · LND (Terminus) 0.21.8-beta:10.3 or higher

For a server that already runs LND (Terminus) and the LIJOX Adapter. Your settings, channels and funds stay.

**Install this update soon.** It closes a way a provider could lose a payment: a Lightning payment that waited for a wallet could be refunded to the payer while your server still paid the wallet. Every adapter version before 0.152.2:0 has it. Nothing to set.

**New on 2026-12-12: LND (Terminus) 0.21.8-beta:10.3 and LIJOX Adapter 0.152.2:1.** If you did this card before, do Step 2 and Step 4 again, Step 2 first, and nothing else. On an older LND, a payment that waits at your server for a closed payee came back to the payer when the paying wallet was closed at the moment the payee opened. With 10.3 it goes through. Adapter 0.152.2:1 runs the same adapter program as 0.152.2:0. What it adds: on an LND older than 10.3 it keeps the hold off, and a new health line, "Held payments", is red and says so.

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

## Step 4. LIJOX Adapter 0.152.2:1

1. Open the release and download `lijox-adapter_x86_64.s9pk`:
   https://github.com/dav1dpgit/lijox-adapter-startos/releases/tag/v0.152.2_1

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
   35267187d3f54f199984c2d3aecc86dfc694ab9cc1c5a450164386edd680fc5c
   ```

3. StartOS → **Sideload** → choose the file → confirm.

## Step 5. Check

1. The adapter's health lines are green: API · LND link · LND (Terminus) · Offers helper · Async payments · Held payments · Cloudflare tunnel.

2. The adapter's **Logs** hold three lines that contain these words. Other lines stand between them.
   ```
   LIJOX Adapter v0.152.2
   ```
   ```
   lijox-offers 0.4.2
   ```
   ```
   async payments are ON here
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

For LIJOX Adapter 0.152.2:1 it must read:

```
eb20bdf5e4fc40d41c86fde2a9026fcf0ee791b489656262ba3b8a70fa9231b7
```
