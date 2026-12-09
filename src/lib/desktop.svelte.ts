import { createSubscriber } from "svelte/reactivity";
import { createWland, type Event as WlandEvent, type WindowEntry, type Wland } from "wland/client";
import wasm from "wland/wland.wasm?url";
import { SoftKeyboard } from "./soft-keyboard.ts";

/** wland reconnects a dropped link by itself; "elsewhere" means another tab took the session. */
export type Connection = "connecting" | "open" | "reconnecting" | "elsewhere" | "failed";

/** Phone-sized screens, where every window fills the screen; matches Thunderbird's own layout. */
const phone = matchMedia("(max-width: 700px)");

/** Thunderbird's windows, drawn by wland, as reactive state. */
export class Desktop {
  connection = $state<Connection>("connecting");
  failure = $state("");

  #wl: Wland | undefined;
  #keyboard = new SoftKeyboard();
  #detachKeyboard = () => {};
  /** Windows already maximized for a phone, so one the user restores stays restored. */
  #fitted = new Set<string>();
  #changed = () => {};
  #subscribe = createSubscriber((update) => {
    this.#changed = update;
    return () => (this.#changed = () => {});
  });

  /** All windows, minimized ones included. */
  get windows(): WindowEntry[] {
    this.#subscribe();
    return this.#wl?.windows() ?? [];
  }

  /** Attachment for the element wland draws into. */
  attach = (container: HTMLElement) => {
    let removed = false;
    createWland({
      container,
      wasm,
      onWindowsChange: () => {
        this.#fitToPhone();
        this.#changed();
      },
      onEvent: (event) => this.#onEvent(event),
    }).then(
      (wl) => {
        if (removed) return wl.dispose();
        this.#wl = wl;
        this.#detachKeyboard = this.#keyboard.attach(wl, container);
        this.#fitToPhone();
        this.#changed();
      },
      (error: unknown) => {
        this.failure = `Could not start: ${String(error)}`;
        this.connection = "failed";
      },
    );
    const onPhoneChange = () => {
      this.#fitted.clear();
      this.#fitToPhone();
    };
    phone.addEventListener("change", onPhoneChange);
    return () => {
      removed = true;
      phone.removeEventListener("change", onPhoneChange);
      this.#detachKeyboard();
      this.#wl?.dispose();
      this.#wl = undefined;
    };
  };

  /** On a phone, Thunderbird's windows open at desktop sizes: each new one is maximized. */
  #fitToPhone() {
    if (!this.#wl || !phone.matches) return;
    const windows = this.#wl.windows();
    const open = new Set(windows.map((win) => win.key));
    for (const key of this.#fitted) if (!open.has(key)) this.#fitted.delete(key);
    for (const win of windows) {
      if (this.#fitted.has(win.key)) continue;
      this.#fitted.add(win.key);
      if (!win.maximized && !win.fullscreen) win.setMaximized(true);
    }
  }

  #onEvent(event: WlandEvent) {
    this.#keyboard.handle(event);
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

/** The window with keyboard focus. */
export function isFront(win: WindowEntry): boolean {
  return win.focused && !win.minimized;
}

/** Drops the " — Mozilla Thunderbird" every window title ends with. */
export function shortTitle(title: string): string {
  return title.replace(/ [-–—] (Mozilla )?Thunderbird$/, "") || "Untitled";
}
