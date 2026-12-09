# Build the desktop page and take wlandr from the same wland package, into the image's file tree in container/.
FROM ghcr.io/voidzero-dev/vite-plus:1.9.0 AS build
WORKDIR /app

COPY --chown=vp:vp . .
RUN vp install --frozen-lockfile && vp build \
 && cp "$(node -p 'require("wland").serverBinary()')" container/usr/local/bin/wlandr

# Edge: stable Alpine lags several Thunderbird releases behind.
FROM docker.io/library/alpine:edge
RUN apk add --no-cache thunderbird dbus font-cantarell font-noto

RUN adduser -D -u 1000 tb \
 && install -d -m 0700 -o 1000 -g 1000 /profile

COPY --from=build --chown=0:0 /app/container/ /

USER 1000
WORKDIR /home/tb
EXPOSE 3001
ENTRYPOINT ["/usr/local/bin/thunderbird-wland"]
