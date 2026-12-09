# Build: check and build the desktop page with Vite+, and take the wlandr relay from the wland package.
FROM ghcr.io/voidzero-dev/vite-plus:1.9.0@sha256:38d54c0a5edf4bf717d912b0e3695ccccbb94c9663f6b0e42af6a6ab9d1c06ef AS build
WORKDIR /app

COPY --chown=vp:vp package.json pnpm-lock.yaml pnpm-workspace.yaml .node-version ./
RUN vp install --frozen-lockfile

COPY --chown=vp:vp tsconfig.json vite.config.ts ./
COPY --chown=vp:vp src/ src/
RUN vp run check && vp run build

# The relay must match the desktop's wland client, so it comes from the same locked package.
RUN relay=$(node --input-type=module -e 'import { serverBinary } from "wland"; console.log(serverBinary("linux", "x64"))') \
 && install -m 0755 "$relay" /app/wlandr

# Runtime: Thunderbird, shown in the browser by wlandr on port 3001.
# Alpine edge, because stable Alpine lags several Thunderbird releases behind.
FROM docker.io/library/alpine:edge
RUN apk add --no-cache thunderbird dbus font-cantarell font-noto

RUN adduser -D -u 1000 tb \
 && install -d -m 0700 -o 1000 -g 1000 /profile

COPY --chmod=0755 container/entrypoint.sh /usr/local/bin/thunderbird-wland
COPY --chmod=0755 container/bwrap.sh /usr/local/bin/bwrap
COPY --chmod=0644 container/thunderbird-wland.js /usr/lib/thunderbird/defaults/pref/thunderbird-wland.js
COPY --chmod=0644 container/gtk-settings.ini /etc/xdg/gtk-3.0/settings.ini
COPY --from=build --chown=0:0 /app/wlandr /usr/local/bin/wlandr
COPY --from=build --chown=0:0 /app/dist/ /usr/local/share/thunderbird-wland/desktop/

USER 1000
WORKDIR /home/tb
EXPOSE 3001
ENTRYPOINT ["/usr/local/bin/thunderbird-wland"]
