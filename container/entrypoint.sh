#!/bin/sh
# Starts the wland relay, then keeps Thunderbird running in it.
# Images built on this one can run their own checks first and then exec this script.
set -eu

if [ "$#" -ne 0 ]; then
  printf 'Start the image without arguments.\n' >&2
  exit 2
fi

export XDG_RUNTIME_DIR="/tmp/runtime-$(id -u)"
mkdir -p -m 0700 "$XDG_RUNTIME_DIR"
export WAYLAND_DISPLAY=wayland-0 GDK_BACKEND=wayland MOZ_ENABLE_WAYLAND=1 \
  XDG_SESSION_TYPE=wayland GSK_RENDERER=cairo LANG=C.UTF-8
unset DISPLAY

relay='' app=''
stop() {
  trap - TERM INT HUP
  kill -TERM $relay $app 2>/dev/null || true
  exit "${1:-0}"
}
trap 'stop 0' TERM INT HUP

# Session profile: the compositor runs in the relay, so Thunderbird keeps running and syncing
# with no browser tab open. The desktop has no login: publish 3001 only on 127.0.0.1 or to a
# proxy that asks for one (README).
wlandr --profile session --host 0.0.0.0 --port 3001 --display "$WAYLAND_DISPLAY" --xwayland off \
  --web-root /usr/local/share/thunderbird-wland/desktop &
relay=$!

i=0
until [ -S "$XDG_RUNTIME_DIR/$WAYLAND_DISPLAY" ]; do
  kill -0 "$relay" 2>/dev/null || { printf 'wland relay exited during startup.\n' >&2; stop 1; }
  i=$((i + 1))
  [ "$i" -lt 100 ] || { printf 'No Wayland socket after 10 s.\n' >&2; stop 1; }
  sleep 0.1
done

# Keep Thunderbird running: start it again when it exits or is closed.
(
  while :; do
    dbus-run-session -- thunderbird --no-remote --profile /profile || true
    sleep 2
  done
) &
app=$!

# The container stops when the relay stops.
wait $relay || true
stop 1
