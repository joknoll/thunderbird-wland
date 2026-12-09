# thunderbird-wland

Thunderbird in the browser as a container image.
The image uses [wland](https://www.npmjs.com/package/wland), which serves the desktop and Thunderbird windows on port `3001`.

## Run

```sh
podman run -d --name thunderbird --init --shm-size=1g \
  --publish 127.0.0.1:3001:3001 \
  --volume thunderbird-profile:/profile \
  ghcr.io/joknoll/thunderbird-wland:latest
```

Open [http://127.0.0.1:3001](http://127.0.0.1:3001) to set up Thunderbird. The named volume preserves your profile across runs and Thunderbird keeps syncing when the tab is closed. The desktop has no login, so keep it bound to localhost or protect it with an authenticated proxy; do not expose it publicly.

## Images

The published image is `ghcr.io/joknoll/thunderbird-wland`. The workflow at [`.github/workflows/image.yml`](.github/workflows/image.yml) publishes `latest` from `main` and rebuilds it weekly with Alpine security updates. A release tagged `v0.1.0` publishes `0.1.0` and `0.1`; versioned tags are not rebuilt. Use `latest` for ongoing security updates.

## Extend

Derived images can add policies or run checks before starting Thunderbird:

- Add `policies.json` at `/usr/lib/thunderbird/distribution/`. The image's default preferences are in `/usr/lib/thunderbird/defaults/pref/thunderbird-wland.js`.
- Replace the entrypoint for startup checks, then finish with `exec /usr/local/bin/thunderbird-wland`.

## Develop

```sh
vp install
vp run check        # lint and type checks, including svelte-check
vp run build        # build the desktop page into dist/
vp run build:image  # build localhost/thunderbird-wland:dev
```

The desktop is a Svelte app in `src/`. The container entrypoint, preferences, GTK settings, and `bwrap` wrapper live in `container/`. The desktop page and `wlandr` are built from the same locked `wland` package version.
