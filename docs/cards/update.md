# LIJOX on your Start9: Update

Card of 2026-11-30 · LIJOX Adapter 0.146.1:0 · LND (Terminus): the newest release on its page

For a server that already runs LND (Terminus) and the LIJOX Adapter. Your settings, channels and funds stay. With this update, a wallet can move its balance to or from your provider, and it takes its Lightning address along.

The file names are for an Intel / AMD server (a mini PC or a Start9 server). For an ARM server (a Raspberry Pi), the last section has the names.

## Step 1. Backup

Make a StartOS backup. It is for the worst case only: restoring LND from a backup closes its channels.

## Step 2. LND (Terminus)

Skip this step if your LND already shows the number at the top of the releases page.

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

## Step 3. One LND setting

LND → **Actions** → **Channel Settings** → **Max Pending Channels**: set it to `10`. Save. LND restarts by itself. Wait until it shows Running.

A wallet that moves its balance to you opens a channel to your node. LND takes one such channel at a time from each wallet unless this number says more. With 10, a wallet with several channels can move them all, and a move that stopped half way does not block the next one.

## Step 4. LIJOX Adapter 0.146.1:0

1. Open the release and download `lijox-adapter_x86_64.s9pk`:
   https://github.com/dav1dpgit/lijox-adapter-startos/releases/tag/v0.146.1_0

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
   c523dab9e50852e35ca64d5a70602a3917241a5d3d7f1c7d65dbd68f16a6bf74
   ```

3. StartOS → **Sideload** → choose the file → confirm.

## Step 5. Check

1. The adapter's health lines are green: API · LND link · LND (Terminus) · Cloudflare tunnel.

2. The adapter's **Logs** show this line:
   ```
   LIJOX Adapter v0.146.1
   ```

## From now on

Do not take Start9's LND update when it shows under **Updates**. It puts the unpatched LND back. Nothing is lost, but the adapter's "LND (Terminus)" line turns red and new wallet channels fail.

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

For LIJOX Adapter 0.146.1:0 it must read:

```
2a22ec23f76c7985e1e94fef96b38e415d581738f11f704ca24541f924384242
```
