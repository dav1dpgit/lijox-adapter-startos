import { sdk } from './sdk'

// The adapter's data (lease state, kits held for wallets, notes, PL ledger), its baked macaroons and the settings.
// LND's own channel backup is LND's package's job.
// NOT in the backup (0.152.0:0): the offers helper's own file (/data/offers/offers.json — each wallet's offer, its
// stock of unused payment hashes, the invoices issued). A copy of it from an earlier day would show hashes as unused
// that were paid since, and the helper would hand one out again; a payment hash is never used twice. After a
// restore the helper starts with nothing, and each wallet hands its offer and a new stock over by itself the next
// time it opens. The word the helper and the adapter show each other (/data/offers/secret) is kept.
export const { createBackup, restoreInit } = sdk.setupBackups(async () =>
  sdk.Backups.ofVolumes('main', 'startos').setOptions({
    exclude: ['offers/offers.json', 'offers/offers.json.new'],
  }),
)
