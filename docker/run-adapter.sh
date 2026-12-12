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
# The hold (Settings → BOLT 12, the third switch) needs one thing more of LND: LND (Terminus) with the third patch,
# which sends a held payment on when it is let go while the paying wallet is closed. An LND without it fails such a
# payment back to the payer: the payee's wallet is woken and gets nothing. On such an LND the hold stays off here,
# whatever Settings says, and the log says why. A wallet's payment to a closed payee then waits at the payee's
# provider, as it did before the hold; the other async switch is not touched.
if [ "${OFFER_HOLD:-}" = 1 ]; then
  if ! LND_SAYS="$(node /opt/lijox-start9/lnd-build.js hold "$K/lnd-build.json")"; then
    echo "LIJOX: holding payments for a closed payee is turned on in Settings, but this LND fails a held payment that is let go while the paying wallet is closed (LND says: ${LND_SAYS:-unknown})." >&2
    echo "       The hold stays OFF: such a payment waits at the payee's provider, as before. Install LND (Terminus) 0.21.8-beta:10.3 or higher, then restart the LIJOX Adapter." >&2
    unset OFFER_HOLD OFFER_HOLD_MAX_PER_WALLET
  fi
fi
mkdir -p "$LIJ_DATA_DIR"
cd /opt/lijox-adapter
exec node lij-adapter.js
