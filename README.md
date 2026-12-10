# thunderbird-wland

Thunderbird in the browser as a container image.
The image uses [wland](https://www.npmjs.com/package/wland), which serves the desktop and Thunderbird windows on port `3001`.

## Run

```sh
podman run -d --name thunderbird \
  -p 127.0.0.1:3001:3001 \
  -v thunderbird-profile:/profile \
  ghcr.io/joknoll/thunderbird-wland:latest
```

Open [http://127.0.0.1:3001](http://127.0.0.1:3001) to set up Thunderbird. It keeps syncing when the tab is closed. The desktop has no login, so keep it bound to localhost or protect it with an authenticated proxy; do not expose it publicly.

## Look

The image keeps Thunderbird's own look. Versions up to 0.4 brought a theme; at start the image removes the copies they left in the profile's `chrome` folder, unless their first line was deleted.

## Images

The published image is `ghcr.io/joknoll/thunderbird-wland:latest`, rebuilt weekly with Alpine security updates.

## Extend

Derived images can add policies or run checks before starting Thunderbird:

- Add `policies.json` at `/usr/lib/thunderbird/distribution/`. The image's default preferences are in `/usr/lib/thunderbird/defaults/pref/thunderbird-wland.js`.
- Replace the entrypoint for startup checks, then finish with `exec /usr/local/bin/thunderbird-wland`.
- For a theme, copy stylesheets into `/profile/chrome` in that entrypoint and set `toolkit.legacyUserProfileCustomizations.stylesheets` to `true` in a default preferences file.

## Develop

Install [Vite+](https://viteplus.dev/), then install dependencies and start the desktop dev server:

```sh
vp install
vp dev
```

Open the local URL printed by Vite+. Changes reload automatically. Run `vp run check` to lint and type-check. To build the container image, install Podman and run `vp run build:image`.
