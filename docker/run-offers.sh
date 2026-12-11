#!/bin/sh
# Start the offers helper (Settings → BOLT 12 → "Wallets paid by BOLT 12 offer"). It answers a payer's request for an
# invoice for a wallet's offer while that wallet is closed. It never faces the network: it talks to LND and to the
# adapter, both inside this container. It reads LND's address and certificate from the environment the package
# passes, loads the adapter's two gRPC libraries from /opt/lijox-adapter, keeps its file in /data/offers, and uses
# the key the prepare step baked for it (two rights on LND: read onion messages, send onion messages).
set -eu
K=/data/lnd-keys
if [ ! -s "$K/offers.hex" ]; then
  echo "LIJOX offers helper: the prepare step wrote no key for the helper ($K/offers.hex) — see its lines in this log." >&2
  echo "       The adapter runs without the helper. Restart the LIJOX Adapter to try again." >&2
  sleep 60
  exit 1
fi
# Async payments need LND (Terminus) with the second patch — the same rule as in run-adapter.sh.
if [ "${OFFERS_ASYNC:-}" = 1 ]; then
  if ! LND_SAYS="$(node /opt/lijox-start9/lnd-build.js async "$K/lnd-build.json")"; then
    echo "LIJOX offers helper: async payments are turned on in Settings, but this LND does not pass their two messages (LND says: ${LND_SAYS:-unknown})." >&2
    echo "       They stay OFF. Install LND (Terminus) 0.21.8-beta:8.2 or higher, then restart the LIJOX Adapter." >&2
    unset OFFERS_ASYNC
  fi
fi
OFFERS_ADAPTER_DIR=/opt/lijox-adapter
OFFERS_DATA_DIR=/data/offers
OFFERS_MACAROON_FILE="$K/offers.hex"
export OFFERS_ADAPTER_DIR OFFERS_DATA_DIR OFFERS_MACAROON_FILE
mkdir -p "$OFFERS_DATA_DIR"
cd /opt/lijox-offers
exec node helper.js
