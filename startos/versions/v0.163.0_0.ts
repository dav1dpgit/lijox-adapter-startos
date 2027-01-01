import { VersionInfo } from '@start9labs/start-sdk'

const notes = `LIJOX Adapter, adapter release v0.163.0 (pinned by commit, hash-checked at build), with the offers helper v0.4.2 inside (pinned and hash-checked the same way). Installs over 0.160.0:0, 0.152.2:1, 0.152.2:0, 0.152.1:0, 0.152.0:0, 0.146.1:0, 0.146.0:0 and 0.119.0:0; settings, data and macaroons stay. It needs no new permission from LND: the adapter's macaroon is not baked again.

- NEW, ON UNLESS YOU TURN IT OFF — PROVIDERS CHECK EACH OTHER (adapter 0.163.0). No single place measures every provider any more. Every 10 minutes your provider asks every other provider on the registry's list whether its web address answers and its Lightning address takes a connection, keeps a count per provider per day for 30 days, and publishes its counts, signed with your node's key, at /v1/uptime-report on your public address. A registry adds up what the providers saw of each other; a wallet shows that as each provider's uptime, with how many providers measured. Your own word about yourself is never used. A run counts only when something that is certainly not your own server answered in it, so your own line being down does not mark the others as down. It costs each other provider one small web request and one connection opened and closed every 10 minutes. Settings, "Advanced": "Check the other providers". Off: you measure nobody; you are still measured by the others.
- YOUR TERMS ON YOUR REGISTRY RECORD (adapter 0.161.0). Your record now also states, signed with your node's key: the percent part of your fee to open a channel, your opening fee by the number of channels you have opened for a wallet, the days of silence after which you close a wallet's channel (0: you close none), and your smallest channel. They are read from the settings you already have. Wallets show them on your provider card. Nothing to set.
- THE CONFIRMATIONS YOU STATE FOR A CHANNEL A WALLET FUNDS (adapter 0.162.0) follow LND's own rule for the LND version that runs: 1 on LND 0.21 for the channel sizes most providers list (it said 3 to 6). Nothing to set.
- NOT SEEN by the makers: an install of this version on a StartOS server. Providers checking each other has been seen running in the field on two providers of another kind of server, with a registry taking both signed reports.`

export const v_0_163_0_0 = VersionInfo.of({
  version: '0.163.0:0',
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
