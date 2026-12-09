# Build the desktop page and take wlandr from the same wland package.
FROM ghcr.io/voidzero-dev/vite-plus:1.9.0 AS build
WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN vp install --frozen-lockfile

COPY tsconfig.json vite.config.ts ./
COPY src/ src/
RUN vp run check && vp run build
RUN cp "$(node -p 'require("wland").serverBinary()')" wlandr

# Edge: stable Alpine lags several Thunderbird releases behind.
FROM docker.io/library/alpine:edge
RUN apk add --no-cache thunderbird dbus font-cantarell font-noto

RUN adduser -D -u 1000 tb \
 && install -d -m 0700 -o 1000 -g 1000 /profile

COPY container/entrypoint.sh /usr/local/bin/thunderbird-wland
COPY container/bwrap.sh /usr/local/bin/bwrap
COPY container/thunderbird-wland.js /usr/lib/thunderbird/defaults/pref/thunderbird-wland.js
COPY container/gtk-settings.ini /etc/xdg/gtk-3.0/settings.ini
COPY --from=build --chown=0:0 /app/wlandr /usr/local/bin/wlandr
COPY --from=build --chown=0:0 /app/dist/ /usr/local/share/thunderbird-wland/desktop/

USER 1000
WORKDIR /home/tb
EXPOSE 3001
ENTRYPOINT ["/usr/local/bin/thunderbird-wland"]
