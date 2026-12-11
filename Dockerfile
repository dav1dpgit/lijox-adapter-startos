# LIJOX Adapter for StartOS — the adapter at one commit of the PUBLIC adapter repo (an externally deployed package
# builds from the public mirror — DP, 2026-10-27), the offers helper at one commit of ITS public repo, LND's lncli,
# and cloudflared.
#
# ADAPTER_VERSION and ADAPTER_COMMIT must match the first line of adapter-release.sha256 (scripts/pin-adapter.sh writes
# the list and the line); the build stops when any file at the commit differs from the list. The commit is fetched, not
# a tag: a tag can be moved. OFFERS_VERSION, OFFERS_COMMIT and offers-release.sha256 (scripts/pin-offers.sh) are the
# same for the offers helper.
ARG ADAPTER_VERSION=v0.152.0
ARG ADAPTER_COMMIT=f768345d495f8ffa0ab7599f99ddbabbf376e19b
ARG OFFERS_VERSION=v0.4.2
ARG OFFERS_COMMIT=b90b9f4688ea9ee96e3af633713a0ccac868e59e
ARG CLOUDFLARED_VERSION=2026.10.0

# lncli for the lease's and recover-close's channel close (the stock binary of the LND release LND (Terminus) is
# built from; the patch changes nothing lncli does)
FROM lightninglabs/lnd:v0.21.5-beta AS lnd

# cloudflared, the tunnel — Cloudflare's release binary, checked against its published SHA-256
FROM alpine:3.22 AS cloudflared
ARG CLOUDFLARED_VERSION
ARG TARGETARCH
RUN apk add --no-cache curl
RUN case "${TARGETARCH}" in \
      amd64) SUM=d33ff2d14475178d2012c2c56beba87389ac5ded27649519f198a7d3134a99db ;; \
      arm64) SUM=e6422b9d4f72d3194bc5a38676f13667c06666523217b842a877d72a80b5ac08 ;; \
      *) echo "no cloudflared for ${TARGETARCH}" >&2; exit 1 ;; \
    esac \
 && curl -fsSL -o /cloudflared "https://github.com/cloudflare/cloudflared/releases/download/${CLOUDFLARED_VERSION}/cloudflared-linux-${TARGETARCH}" \
 && echo "${SUM}  /cloudflared" | sha256sum -c - \
 && chmod 0755 /cloudflared

# the adapter at the pinned commit, hash-checked, with its packages installed
FROM node:22-alpine AS adapter
ARG ADAPTER_VERSION
ARG ADAPTER_COMMIT
RUN apk add --no-cache git python3 make g++
RUN git init -q /opt/lijox-adapter \
 && git -C /opt/lijox-adapter fetch -q --depth 1 https://github.com/dav1dpgit/lijox-lnd-adapter "${ADAPTER_COMMIT}" \
 && git -C /opt/lijox-adapter -c advice.detachedHead=false checkout -q FETCH_HEAD
COPY adapter-release.sha256 /opt/adapter-release.sha256
RUN head -1 /opt/adapter-release.sha256 | grep -qx "# ${ADAPTER_VERSION} ${ADAPTER_COMMIT}" \
 && cd /opt/lijox-adapter \
 && grep -v '^#' /opt/adapter-release.sha256 | sha256sum -c - \
 && npm ci --omit=dev \
 && rm -rf .git

# the offers helper at the pinned commit, hash-checked: its four files, its package.json and its built core (one wasm
# file, the same for both architectures). It installs no packages: it loads the adapter's two gRPC libraries from
# /opt/lijox-adapter. It runs while "Wallets paid by BOLT 12 offer" is on in Settings (on unless the operator
# turns it off — DP, 2026-12-10 20:46).
FROM node:22-alpine AS offers
ARG OFFERS_VERSION
ARG OFFERS_COMMIT
RUN apk add --no-cache git
RUN git init -q /src \
 && git -C /src fetch -q --depth 1 https://github.com/dav1dpgit/lijox-lnd-offers "${OFFERS_COMMIT}" \
 && git -C /src -c advice.detachedHead=false checkout -q FETCH_HEAD
COPY offers-release.sha256 /opt/offers-release.sha256
RUN head -1 /opt/offers-release.sha256 | grep -qx "# ${OFFERS_VERSION} ${OFFERS_COMMIT}" \
 && cd /src \
 && grep -v '^#' /opt/offers-release.sha256 | sha256sum -c - \
 && (cd core && sha256sum -c SHA256SUMS) \
 && mkdir -p /opt/lijox-offers/core \
 && cp answerer.js helper.js lnd.js package.json store.js /opt/lijox-offers/ \
 && cp core/* /opt/lijox-offers/core/

FROM node:22-alpine
COPY --from=adapter /opt/lijox-adapter /opt/lijox-adapter
COPY --from=offers /opt/lijox-offers /opt/lijox-offers
COPY --from=lnd /bin/lncli /usr/local/bin/lncli
COPY --from=cloudflared /cloudflared /usr/local/bin/cloudflared
COPY docker/ /opt/lijox-start9/
RUN chmod 0755 /opt/lijox-start9/run-adapter.sh /opt/lijox-start9/run-offers.sh \
 && lncli --version \
 && cloudflared --version \
 && node -e "require('/opt/lijox-adapter/node_modules/secp256k1'); require('/opt/lijox-adapter/node_modules/better-sqlite3')" \
 && node -e "const f = ['/opt/lijox-adapter']; require(require.resolve('@grpc/grpc-js', { paths: f })); require(require.resolve('@grpc/proto-loader', { paths: f })); const c = require('/opt/lijox-offers/core/lijox_offers_core.js'); const h = require('/opt/lijox-offers/helper.js'); console.log('offers helper ' + h.VERSION + ', core ' + c.version())" \
 && node /opt/lijox-start9/lnd-build.js selftest
WORKDIR /opt/lijox-adapter
