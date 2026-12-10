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

The image brings a calm theme and a phone layout. On the mail tab there is no top bar: the search and the menus sit above the folders, and the message list and the reading pane are rounded cards. Add-on buttons are hidden; add-ons stay under ☰ → Add-ons and Themes, and ☰ → Quit closes Thunderbird. On a narrow screen, folders become a row of chips above the message list, a selected message opens below the list, and every window fills the screen. The theme's stylesheets are copied into the profile's `chrome` folder at every start. To keep your own changes, delete the first line of `userChrome.css` or `userContent.css`. The image's default preferences, such as `yyyy-mm-dd` dates, can be changed in Thunderbird's settings.

## Images

The published image is `ghcr.io/joknoll/thunderbird-wland:latest`, rebuilt weekly with Alpine security updates.

## Extend

Derived images can add policies or run checks before starting Thunderbird:

- Add `policies.json` at `/usr/lib/thunderbird/distribution/`. The image's default preferences are in `/usr/lib/thunderbird/defaults/pref/thunderbird-wland.js`.
- Replace the entrypoint for startup checks, then finish with `exec /usr/local/bin/thunderbird-wland`.

## Develop

Install [Vite+](https://viteplus.dev/), then install dependencies and start the desktop dev server:

```sh
vp install
vp dev
```

Open the local URL printed by Vite+. Changes reload automatically. Run `vp run check` to lint and type-check. To build the container image, install Podman and run `vp run build:image`.
