#!/bin/sh
# Start the adapter with the macaroon and node identity the prepare step wrote (kept in files, not in the
# environment StartOS stores).
set -eu
K=/data/lnd-keys
if [ ! -s "$K/adapter.hex" ] || [ ! -s "$K/identity.json" ]; then
  echo "LIJOX: the prepare step did not finish (no adapter macaroon or node identity in $K)." >&2
  exit 1
fi
LIJ_ADAPTER_MACAROON_HEX="$(cat "$K/adapter.hex")"
NODE_PUBKEY="$(node -e 'process.stdout.write(String(require(process.argv[1]).pubkey || ""))' "$K/identity.json")"
NODE_HOST="$(node -e 'process.stdout.write(String(require(process.argv[1]).host || ""))' "$K/identity.json")"
if [ -z "$NODE_HOST" ]; then
  echo "LIJOX: LND advertises no public peer address. Install Tor (LND then advertises an onion address) or set" >&2
  echo "       'Public peer address' in the adapter's Settings." >&2
  exit 1
fi
export LIJ_ADAPTER_MACAROON_HEX NODE_PUBKEY NODE_HOST
# Async payments (Settings → BOLT 12) need an LND that passes their two messages: LND (Terminus) with the second
# patch. On any other LND they stay off here, whatever Settings says, and the log says why: a payment held for a
# closed payee could never be told to go on, would wait its whole time and come back.
if [ "${OFFERS_ASYNC:-}" = 1 ] || [ "${OFFER_HOLD:-}" = 1 ]; then
  if ! LND_SAYS="$(node /opt/lijox-start9/lnd-build.js async "$K/lnd-build.json")"; then
    echo "LIJOX: async payments are turned on in Settings, but this LND does not pass their two messages (LND says: ${LND_SAYS:-unknown})." >&2
    echo "       They stay OFF. Install LND (Terminus) 0.21.8-beta:8.2 or higher, then restart the LIJOX Adapter." >&2
    unset OFFERS_ASYNC OFFER_HOLD
  fi
fi
mkdir -p "$LIJ_DATA_DIR"
cd /opt/lijox-adapter
exec node lij-adapter.js
