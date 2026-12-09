# thunderbird-wland

Thunderbird in a browser tab. The image runs Thunderbird on Alpine Linux and shows its windows in the browser with [wland](https://www.npmjs.com/package/wland): the relay `wlandr` serves the desktop page and Thunderbird’s windows on port `3001`.

## Run it

```sh
podman volume create thunderbird-profile
podman run -d --name thunderbird --init --shm-size=1g \
  --publish 127.0.0.1:3001:3001 \
  --volume thunderbird-profile:/profile \
  ghcr.io/joknoll/thunderbird-wland:latest
```

Open http://127.0.0.1:3001 and set up your accounts; sign-in pages open inside Thunderbird. The desktop has no login: publish it only on `127.0.0.1`, or behind a proxy that asks for one. Thunderbird keeps running and syncing with no tab open.

## Images

`ghcr.io/joknoll/thunderbird-wland` is published by `.github/workflows/image.yml`:

- `latest` from `main`, and rebuilt every week with Alpine’s security updates.
- `0.1.0` and `0.1` from a release tagged `v0.1.0`. These are not rebuilt: build on `latest`, or move to the next release.

## Build on it

Images built on this one add to Thunderbird without changing the desktop:

- `policies.json` is free: put it in `/usr/lib/thunderbird/distribution/`, for example to install an add-on. This image sets its prefs in `/usr/lib/thunderbird/defaults/pref/thunderbird-wland.js` instead.
- To check something before start, use your own entrypoint and end it with `exec /usr/local/bin/thunderbird-wland`.

## Develop

```sh
vp install
vp run check        # vp check, and svelte-check for the components
vp run build        # the desktop page, into dist/
vp run build:image  # the image, as localhost/thunderbird-wland:dev
```

- `src`: the desktop page, a Svelte app. `desktop.svelte.ts` makes wland’s windows reactive; `App.svelte` and `WindowMenu.svelte` draw the pull-down handle to switch windows.
- `.github/workflows/image.yml`: builds and publishes the image.
- `container`: the entrypoint, Thunderbird’s default prefs, GTK settings and a `bwrap` wrapper.

The desktop page and `wlandr` come from the same locked `wland` package, so they always match.
