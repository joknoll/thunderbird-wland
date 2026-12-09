import { createSubscriber } from "svelte/reactivity";
import { createWland, type Event as WlandEvent, type WindowEntry, type Wland } from "wland/client";
import wasm from "wland/wland.wasm?url";

/** The link to wlandr. wland reconnects a dropped session link by itself, with back-off. */
export type Connection = "connecting" | "open" | "reconnecting" | "elsewhere" | "failed";

/** Thunderbird's windows, drawn by wland, as reactive state for the page. */
export class Desktop {
  connection = $state<Connection>("connecting");
  /** Why wland could not start, when `connection` is "failed". */
  failure = $state("");

  #wl: Wland | undefined;
  #changed = () => {};
  // wland announces every change to its window list; pass that on while the page reads it.
  #subscribe = createSubscriber((update) => {
    this.#changed = update;
    return () => (this.#changed = () => {});
  });

  /** Every window, minimized ones too. Reading it in a template or $derived follows changes. */
  get windows(): WindowEntry[] {
    this.#subscribe();
    return this.#wl?.windows() ?? [];
  }

  /** An attachment: wland takes the element as its screen until the element leaves the page. */
  attach = (container: HTMLElement) => {
    let removed = false;
    createWland({
      container,
      wasm,
      onWindowsChange: () => this.#changed(),
      onEvent: (event) => this.#onEvent(event),
    }).then(
      (wl) => {
        if (removed) return wl.dispose();
        this.#wl = wl;
        this.#changed();
      },
      (error: unknown) => {
        this.failure = `Could not start: ${String(error)}`;
        this.connection = "failed";
      },
    );
    return () => {
      removed = true;
      this.#wl?.dispose();
      this.#wl = undefined;
    };
  };

  #onEvent(event: WlandEvent) {
    switch (event.type) {
      case "open":
        this.connection = "open";
        break;
      case "close":
        this.connection = event.takenOver ? "elsewhere" : "reconnecting";
        break;
      case "error":
        console.warn("wland:", event.detail);
        break;
    }
  }
}

/** The window the keyboard is in: the one the menu ticks and the tab title names. */
export function isFront(win: WindowEntry): boolean {
  return win.focused && !win.minimized;
}

/** Thunderbird appends its name to every window title; the handle has no room for it. */
export function shortTitle(title: string): string {
  return title.replace(/ [-–—] (Mozilla )?Thunderbird$/, "") || "Untitled";
}
